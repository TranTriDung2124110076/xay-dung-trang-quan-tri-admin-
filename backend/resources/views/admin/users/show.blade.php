@extends('admin.layouts.app')
@section('title', 'Chi tiết người dùng')
@section('page_header', 'Chi tiết Tài khoản Người dùng: ' . $user->full_name)

@section('content')
<div class="alert alert-info small">
    <i class="bi bi-shield-check me-2"></i>
    <strong>Chế độ Kiểm toán Minh bạch:</strong> Lượt xem hồ sơ tài chính này đã được hệ thống tự động ghi nhận vào bảng <code>admin_logs</code>.
</div>

<div class="row g-4 mb-4">
    <div class="col-md-4">
        <div class="card stat-card p-4 h-100">
            <h6 class="fw-bold border-bottom pb-2">Thông tin cá nhân</h6>
            <p class="mb-1"><strong>ID / UUID:</strong> #{{ $user->id }} / <small class="text-muted">{{ $user->uuid }}</small></p>
            <p class="mb-1"><strong>Tên đăng nhập:</strong> {{ $user->username }}</p>
            <p class="mb-1"><strong>Họ và tên:</strong> {{ $user->full_name }}</p>
            <p class="mb-1"><strong>Email:</strong> {{ $user->email }}</p>
            <p class="mb-1"><strong>Số điện thoại:</strong> {{ $user->phone ?: 'Chưa cập nhật' }}</p>
            <p class="mb-1"><strong>Tiền tệ chính:</strong> {{ $user->primaryCurrency?->code }} ({{ $user->primaryCurrency?->symbol }})</p>
            <p class="mb-1"><strong>Ngôn ngữ & Giao diện:</strong> {{ strtoupper($user->setting?->language ?? 'vi') }} / {{ $user->setting?->theme_mode ?? 'system' }}</p>
            <p class="mb-0"><strong>Trạng thái:</strong>
                @if($user->is_active)
                    <span class="badge bg-success">Đang hoạt động</span>
                @else
                    <span class="badge bg-danger">Đã khóa ({{ $user->locked_reason }})</span>
                @endif
            </p>
        </div>
    </div>

    <div class="col-md-8">
        <div class="card stat-card p-4 h-100">
            <h6 class="fw-bold border-bottom pb-2">Danh sách Ví tiền của người dùng ({{ $user->wallets->count() }})</h6>
            <div class="table-responsive">
                <table class="table table-sm align-middle">
                    <thead class="table-light">
                        <tr>
                            <th>Tên ví</th>
                            <th>Loại ví</th>
                            <th>Tiền tệ</th>
                            <th class="text-end">Số dư ban đầu</th>
                            <th class="text-end">Số dư hiện tại</th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach($user->wallets as $w)
                        <tr>
                            <td class="fw-semibold">{{ $w->name }}</td>
                            <td>{{ $w->type }}</td>
                            <td><span class="badge bg-secondary">{{ $w->currency?->code }}</span></td>
                            <td class="text-end">{{ number_format((float)$w->initial_balance, $w->currency?->decimal_places ?? 0, ',', '.') }} {{ $w->currency?->symbol }}</td>
                            <td class="text-end fw-bold text-primary">{{ number_format((float)$w->current_balance, $w->currency?->decimal_places ?? 0, ',', '.') }} {{ $w->currency?->symbol }}</td>
                        </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<div class="card stat-card p-4">
    <h6 class="fw-bold mb-3">Giao dịch gần đây của {{ $user->full_name }} (Chế độ Chỉ xem - Read Only)</h6>
    <div class="table-responsive">
        <table class="table table-hover align-middle small">
            <thead class="table-light">
                <tr>
                    <th>ID</th>
                    <th>Ngày giờ</th>
                    <th>Tiêu đề</th>
                    <th>Ví</th>
                    <th>Danh mục</th>
                    <th class="text-end">Số tiền</th>
                    <th class="text-end">Chi tiết</th>
                </tr>
            </thead>
            <tbody>
                @foreach($recentTransactions as $tx)
                <tr>
                    <td>#{{ $tx->id }}</td>
                    <td>{{ $tx->transaction_date?->format('d/m/Y H:i') }}</td>
                    <td>{{ $tx->title ?: $tx->category?->name }}</td>
                    <td>{{ $tx->wallet?->name }}</td>
                    <td>{{ $tx->category?->name }}</td>
                    <td class="text-end fw-bold {{ $tx->type === 'income' ? 'text-success' : 'text-danger' }}">
                        {{ $tx->type === 'income' ? '+' : '-' }}{{ number_format((float)$tx->amount, $tx->currency?->decimal_places ?? 0, ',', '.') }} {{ $tx->currency?->symbol }}
                    </td>
                    <td class="text-end">
                        <a href="{{ route('admin.transactions.show', $tx->id) }}" class="btn btn-sm btn-outline-primary">Xem</a>
                    </td>
                </tr>
                @endforeach
            </tbody>
        </table>
    </div>
</div>
@endsection