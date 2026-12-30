<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CurrencyResource;
use App\Http\Resources\ExchangeRateResource;
use App\Models\Currency;
use App\Models\ExchangeRate;
use App\Services\CurrencyService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CurrencyController extends Controller
{
    use ApiResponse;

    public function __construct(private readonly CurrencyService $currencyService)
    {
    }

    /**
     * GET /api/v1/currencies - Danh sách tiền tệ hỗ trợ (VND, USD, EUR, JPY, KRW...)
     */
    public function index(): JsonResponse
    {
        $currencies = Currency::where('is_active', true)->orderByDesc('is_default')->orderBy('code')->get();

        return $this->success(CurrencyResource::collection($currencies));
    }

    /**
     * GET /api/v1/exchange-rates - Bảng tỷ giá hiện hành giữa các loại tiền tệ
     */
    public function rates(Request $request): JsonResponse
    {
        $query = ExchangeRate::with(['fromCurrency', 'toCurrency'])->where('is_active', true);

        if ($request->filled('from_currency_id')) {
            $query->where('from_currency_id', $request->integer('from_currency_id'));
        }
        if ($request->filled('to_currency_id')) {
            $query->where('to_currency_id', $request->integer('to_currency_id'));
        }

        $rates = $query->orderBy('from_currency_id')->orderBy('to_currency_id')->get();

        return $this->success(ExchangeRateResource::collection($rates));
    }

    /**
     * POST /api/v1/exchange-rates - Cập nhật tỷ giá mới cho một cặp tiền tệ.
     * Quy tắc: Lưu bản ghi tỷ giá mới với effective_date hiện tại, đánh dấu bản ghi cũ is_active = false.
     * Tuyệt đối KHÔNG sửa đổi exchange_rate hay converted_amount của các giao dịch lịch sử đã lưu!
     */
    public function upsertRate(Request $request): JsonResponse
    {
        $data = $request->validate([
            'from_currency_id' => ['required', 'integer', 'exists:currencies,id'],
            'to_currency_id' => ['required', 'integer', 'exists:currencies,id', 'different:from_currency_id'],
            'rate' => ['required', 'numeric', 'gt:0'],
            'effective_date' => ['nullable', 'date'],
        ]);

        ExchangeRate::where('from_currency_id', $data['from_currency_id'])
            ->where('to_currency_id', $data['to_currency_id'])
            ->where('is_active', true)
            ->update(['is_active' => false]);

        $newRate = ExchangeRate::create([
            'from_currency_id' => $data['from_currency_id'],
            'to_currency_id' => $data['to_currency_id'],
            'rate' => number_format((float) $data['rate'], 8, '.', ''),
            'effective_date' => $data['effective_date'] ?? now(),
            'source' => $request->user()->isAdmin() ? 'admin' : 'user_custom',
            'updated_by' => $request->user()->id,
            'is_active' => true,
        ]);

        return $this->success(
            new ExchangeRateResource($newRate->load(['fromCurrency', 'toCurrency'])),
            __('messages.currency.rate_updated'),
            201
        );
    }

    /**
     * GET /api/v1/currencies/convert - Công cụ quy đổi nhanh số tiền giữa 2 loại tiền tệ
     */
    public function convert(Request $request): JsonResponse
    {
        $data = $request->validate([
            'from_code' => ['required', 'string', 'exists:currencies,code'],
            'to_code' => ['required', 'string', 'exists:currencies,code'],
            'amount' => ['required', 'numeric', 'min:0'],
        ]);

        $from = Currency::where('code', strtoupper($data['from_code']))->firstOrFail();
        $to = Currency::where('code', strtoupper($data['to_code']))->firstOrFail();

        $rate = $this->currencyService->getRateAt($from->id, $to->id);
        $converted = $this->currencyService->convertAmount($data['amount'], $rate, $to);

        return $this->success([
            'from_code' => $from->code,
            'to_code' => $to->code,
            'amount' => number_format((float) $data['amount'], 4, '.', ''),
            'exchange_rate' => $rate,
            'converted_amount' => $converted,
        ]);
    }
}