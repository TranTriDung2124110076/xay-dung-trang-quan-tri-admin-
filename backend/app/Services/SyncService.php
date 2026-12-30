<?php

namespace App\Services;

use App\Models\Budget;
use App\Models\Category;
use App\Models\RecurringTransaction;
use App\Models\SavingsContribution;
use App\Models\SavingsGoal;
use App\Models\SyncLog;
use App\Models\Transaction;
use App\Models\User;
use App\Models\Wallet;
use App\Models\WalletTransfer;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

/**
 * Dịch vụ Đồng bộ Ngoại tuyến (Offline Sync Engine - Server Side).
 *
 * Bảo đảm:
 *  1. Chống tạo giao dịch trùng lặp bằng UUID và Idempotency Key.
 *  2. Phát hiện xung đột phiên bản (client_version < server_version) khi update/delete
 *     và trả về trạng thái "conflict" kèm bản chụp Server (conflict_server_snapshot),
 *     tuyệt đối không âm thầm ghi đè dữ liệu.
 *  3. Cho phép người dùng giải quyết xung đột (giữ bản trên máy hoặc giữ bản trên Server).
 */
class SyncService
{
    public function __construct(
        private readonly WalletService $walletService,
        private readonly TransactionService $transactionService,
        private readonly TransferService $transferService,
    ) {
    }

    /**
     * Xử lý danh sách thao tác trong hàng đợi đồng bộ (sync_queue) từ Mobile đẩy lên.
     */
    public function pushBatch(User $user, string $deviceUuid, array $items): array
    {
        $results = [];

        foreach ($items as $item) {
            $idempotencyKey = $item['idempotency_key'];

            // 1. Kiểm tra Idempotency Key: nếu đã xử lý thành công trước đó thì trả về ngay kết quả cũ
            $existingLog = SyncLog::where('idempotency_key', $idempotencyKey)
                ->where('user_id', $user->id)
                ->first();

            if ($existingLog && $existingLog->status === 'success') {
                $results[] = [
                    'idempotency_key' => $idempotencyKey,
                    'entity_type' => $existingLog->entity_type,
                    'entity_uuid' => $existingLog->entity_uuid,
                    'operation' => $existingLog->operation,
                    'status' => 'success',
                    'idempotent_replay' => true,
                    'server_version' => $existingLog->server_version,
                ];
                continue;
            }

            $results[] = $this->processSingleItem($user, $deviceUuid, $item);
        }

        // Cập nhật thời điểm đồng bộ gần nhất của thiết bị
        $user->devices()
            ->where('device_uuid', $deviceUuid)
            ->update(['last_sync_at' => now(), 'last_active_at' => now()]);

        return $results;
    }

    private function processSingleItem(User $user, string $deviceUuid, array $item): array
    {
        $idempotencyKey = $item['idempotency_key'];
        $entityType = $item['entity_type'];
        $entityUuid = $item['entity_uuid'];
        $operation = $item['operation']; // create, update, delete
        $clientVersion = (int) ($item['client_version'] ?? 1);
        $payload = $item['payload'] ?? [];

        try {
            return DB::transaction(function () use (
                $user,
                $deviceUuid,
                $idempotencyKey,
                $entityType,
                $entityUuid,
                $operation,
                $clientVersion,
                $payload
            ) {
                $record = $this->findEntityByUuid($user->id, $entityType, $entityUuid);

                // A. Thao tác CREATE
                if ($operation === 'create') {
                    if ($record) {
                        // Chống tạo trùng UUID: bản ghi đã tồn tại => coi như đồng bộ thành công
                        $this->recordSyncLog($user->id, $deviceUuid, $idempotencyKey, $entityType, $entityUuid, $operation, $clientVersion, (int) $record->version, 'success', $payload);

                        return [
                            'idempotency_key' => $idempotencyKey,
                            'entity_type' => $entityType,
                            'entity_uuid' => $entityUuid,
                            'operation' => $operation,
                            'status' => 'success',
                            'duplicate_uuid_prevented' => true,
                            'server_id' => $record->id,
                            'server_version' => (int) $record->version,
                        ];
                    }

                    $created = $this->createEntityFromSync($user, $entityType, $entityUuid, $payload);
                    $this->recordSyncLog($user->id, $deviceUuid, $idempotencyKey, $entityType, $entityUuid, $operation, $clientVersion, (int) $created->version, 'success', $payload);

                    return [
                        'idempotency_key' => $idempotencyKey,
                        'entity_type' => $entityType,
                        'entity_uuid' => $entityUuid,
                        'operation' => $operation,
                        'status' => 'success',
                        'server_id' => $created->id,
                        'server_version' => (int) $created->version,
                    ];
                }

                // B. Thao tác UPDATE hoặc DELETE
                if (!$record) {
                    $this->recordSyncLog($user->id, $deviceUuid, $idempotencyKey, $entityType, $entityUuid, $operation, $clientVersion, null, 'failed', $payload, null, 'Record not found on server');

                    return [
                        'idempotency_key' => $idempotencyKey,
                        'entity_type' => $entityType,
                        'entity_uuid' => $entityUuid,
                        'operation' => $operation,
                        'status' => 'failed',
                        'error_message' => __('messages.not_found'),
                    ];
                }

                $serverVersion = (int) ($record->version ?? 1);

                // Kiểm tra xung đột: nếu phiên bản trên Server lớn hơn phiên bản gốc mà Client sửa
                if ($serverVersion > $clientVersion) {
                    $snapshot = $record->toArray();
                    $log = $this->recordSyncLog(
                        $user->id,
                        $deviceUuid,
                        $idempotencyKey,
                        $entityType,
                        $entityUuid,
                        $operation,
                        $clientVersion,
                        $serverVersion,
                        'conflict',
                        $payload,
                        $snapshot,
                        'Version conflict detected'
                    );

                    return [
                        'idempotency_key' => $idempotencyKey,
                        'sync_log_id' => $log->id,
                        'entity_type' => $entityType,
                        'entity_uuid' => $entityUuid,
                        'operation' => $operation,
                        'status' => 'conflict',
                        'client_version' => $clientVersion,
                        'server_version' => $serverVersion,
                        'server_snapshot' => $snapshot,
                    ];
                }

                if ($operation === 'update') {
                    $updated = $this->updateEntityFromSync($user, $entityType, $record, $payload);
                    $this->recordSyncLog($user->id, $deviceUuid, $idempotencyKey, $entityType, $entityUuid, $operation, $clientVersion, (int) $updated->version, 'success', $payload);

                    return [
                        'idempotency_key' => $idempotencyKey,
                        'entity_type' => $entityType,
                        'entity_uuid' => $entityUuid,
                        'operation' => $operation,
                        'status' => 'success',
                        'server_id' => $updated->id,
                        'server_version' => (int) $updated->version,
                    ];
                }

                // operation === 'delete'
                $this->deleteEntityFromSync($user, $entityType, $record);
                $this->recordSyncLog($user->id, $deviceUuid, $idempotencyKey, $entityType, $entityUuid, $operation, $clientVersion, $serverVersion + 1, 'success', $payload);

                return [
                    'idempotency_key' => $idempotencyKey,
                    'entity_type' => $entityType,
                    'entity_uuid' => $entityUuid,
                    'operation' => $operation,
                    'status' => 'success',
                    'server_version' => $serverVersion + 1,
                ];
            });
        } catch (\Throwable $e) {
            $this->recordSyncLog($user->id, $deviceUuid, $idempotencyKey, $entityType, $entityUuid, $operation, $clientVersion, null, 'failed', $payload, null, $e->getMessage());

            return [
                'idempotency_key' => $idempotencyKey,
                'entity_type' => $entityType,
                'entity_uuid' => $entityUuid,
                'operation' => $operation,
                'status' => 'failed',
                'error_message' => $e->getMessage(),
            ];
        }
    }

    /**
     * Giải quyết xung đột dữ liệu theo quyết định của người dùng:
     * - resolution = "keep_server": Giữ nguyên dữ liệu trên Server, đóng trạng thái conflict.
     * - resolution = "keep_client": Áp dụng bản chỉnh sửa của Client lên Server và tăng version.
     */
    public function resolveConflict(User $user, SyncLog $syncLog, string $resolution): array
    {
        return DB::transaction(function () use ($user, $syncLog, $resolution) {
            $record = $this->findEntityByUuid($user->id, $syncLog->entity_type, $syncLog->entity_uuid);

            if ($resolution === 'keep_client' && $record) {
                if ($syncLog->operation === 'update') {
                    $record = $this->updateEntityFromSync($user, $syncLog->entity_type, $record, $syncLog->client_payload ?? []);
                } elseif ($syncLog->operation === 'delete') {
                    $this->deleteEntityFromSync($user, $syncLog->entity_type, $record);
                }
            }

            $syncLog->status = 'success';
            $syncLog->server_version = $record ? (int) $record->version : $syncLog->server_version;
            $syncLog->error_message = "Resolved by user: {$resolution}";
            $syncLog->processed_at = now();
            $syncLog->save();

            return [
                'sync_log_id' => $syncLog->id,
                'entity_type' => $syncLog->entity_type,
                'entity_uuid' => $syncLog->entity_uuid,
                'resolution' => $resolution,
                'status' => 'success',
                'record' => $record?->fresh(),
            ];
        });
    }

    /**
     * Tải dữ liệu thay đổi từ Server xuống Mobile (Pull Sync).
     */
    public function pullChanges(User $user, ?string $since = null): array
    {
        $sinceTime = $since ? Carbon::parse($since) : null;

        $applySince = function ($query) use ($sinceTime) {
            if ($sinceTime) {
                $query->withTrashed()->where('updated_at', '>=', $sinceTime);
            }
            return $query;
        };

        return [
            'server_time' => now()->toIso8601String(),
            'wallets' => $applySince(Wallet::with('currency')->where('user_id', $user->id))->get(),
            'categories' => $applySince(Category::where(fn ($q) => $q->where('is_system', true)->orWhere('user_id', $user->id)))->get(),
            'transactions' => $applySince(Transaction::with('images')->where('user_id', $user->id))->orderByDesc('transaction_date')->limit(500)->get(),
            'wallet_transfers' => $applySince(WalletTransfer::where('user_id', $user->id))->orderByDesc('transfer_date')->limit(200)->get(),
            'budgets' => $applySince(Budget::with('budgetCategories')->where('user_id', $user->id))->get(),
            'savings_goals' => $applySince(SavingsGoal::with('contributions')->where('user_id', $user->id))->get(),
            'recurring_transactions' => $applySince(RecurringTransaction::where('user_id', $user->id))->get(),
        ];
    }

    private function findEntityByUuid(int $userId, string $entityType, string $uuid): ?Model
    {
        return match ($entityType) {
            'wallet' => Wallet::where('user_id', $userId)->where('uuid', $uuid)->first(),
            'category' => Category::where('user_id', $userId)->where('uuid', $uuid)->first(),
            'transaction' => Transaction::where('user_id', $userId)->where('uuid', $uuid)->first(),
            'wallet_transfer' => WalletTransfer::where('user_id', $userId)->where('uuid', $uuid)->first(),
            'budget' => Budget::where('user_id', $userId)->where('uuid', $uuid)->first(),
            'savings_goal' => SavingsGoal::where('user_id', $userId)->where('uuid', $uuid)->first(),
            'savings_contribution' => SavingsContribution::where('user_id', $userId)->where('uuid', $uuid)->first(),
            'recurring_transaction' => RecurringTransaction::where('user_id', $userId)->where('uuid', $uuid)->first(),
            default => null,
        };
    }

    private function createEntityFromSync(User $user, string $entityType, string $uuid, array $payload): Model
    {
        $payload['uuid'] = $uuid;
        $payload['created_offline'] = true;

        return match ($entityType) {
            'wallet' => $this->walletService->createWallet($user, $payload),
            'transaction' => $this->transactionService->createTransaction($user, $payload),
            'wallet_transfer' => $this->transferService->createTransfer($user, $payload),
            'category' => Category::create([
                'uuid' => $uuid,
                'user_id' => $user->id,
                'name' => $payload['name'],
                'name_en' => $payload['name_en'] ?? $payload['name'],
                'type' => $payload['type'],
                'icon' => $payload['icon'] ?? 'tag-outline',
                'color' => $payload['color'] ?? '#1976D2',
                'is_system' => false,
                'is_active' => true,
                'version' => 1,
                'synced_at' => now(),
            ]),
            default => throw new \InvalidArgumentException("Unsupported sync entity create: {$entityType}"),
        };
    }

    private function updateEntityFromSync(User $user, string $entityType, Model $record, array $payload): Model
    {
        return match ($entityType) {
            'wallet' => $this->walletService->updateWallet($record, $payload),
            'transaction' => $this->transactionService->updateTransaction($user, $record, $payload),
            'category' => tap($record, function (Category $cat) use ($payload) {
                $cat->fill($payload);
                $cat->version = (int) $cat->version + 1;
                $cat->synced_at = now();
                $cat->save();
            }),
            default => tap($record, function (Model $m) use ($payload) {
                $m->fill($payload);
                $m->version = (int) $m->version + 1;
                $m->synced_at = now();
                $m->save();
            }),
        };
    }

    private function deleteEntityFromSync(User $user, string $entityType, Model $record): void
    {
        match ($entityType) {
            'transaction' => $this->transactionService->deleteTransaction($user, $record),
            'wallet_transfer' => $this->transferService->deleteTransfer($record),
            default => $record->delete(),
        };
    }

    private function recordSyncLog(
        int $userId,
        string $deviceUuid,
        string $idempotencyKey,
        string $entityType,
        string $entityUuid,
        string $operation,
        int $clientVersion,
        ?int $serverVersion,
        string $status,
        ?array $clientPayload = null,
        ?array $serverSnapshot = null,
        ?string $errorMessage = null
    ): SyncLog {
        return SyncLog::updateOrCreate(
            ['idempotency_key' => $idempotencyKey],
            [
                'user_id' => $userId,
                'device_uuid' => $deviceUuid,
                'entity_type' => $entityType,
                'entity_uuid' => $entityUuid,
                'operation' => $operation,
                'client_version' => $clientVersion,
                'server_version' => $serverVersion,
                'status' => $status,
                'client_payload' => $clientPayload,
                'conflict_server_snapshot' => $serverSnapshot,
                'error_message' => $errorMessage,
                'processed_at' => now(),
            ]
        );
    }
}