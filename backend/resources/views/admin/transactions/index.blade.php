@extends('admin.layouts.app')
@section('title', 'Danh sách giao dịch')
@section('page_header', 'Tra cứu Giao dịch Người dùng (Chế độ Kiểm toán)')

@section('content')
<div class="alert alert-warning small">
    <i class="bi bi-lock-fill me-2"></i>
    <strong>Quy tắc Quyền riêng tư (Phần 3):</strong> Admin được phép tra cứu giao dịch để hỗ trợ người dùng nhưng không được quyền sửa hoặc xóa giao dịch cá nhân. Mọi thao tác xem đều được lưu vào <code>admin_logs</code>.
</div>

<div class="card stat-card p-4 mb-4">
    <form method="GET" action="{{ route('admin.transactions.index') }}" class="row g-2 align-items-end">
        <div class="col-md-3">
            <label class="form-label small fw-semibold">Người dùng</label>
            <select name="user_id" class="form-select">
                <option value="">-- Tất cả người dùng --</option>
                @foreach($users as $u)
                    <option value="{{ $u->id }}" {{ request('user_id') == $u->id ? 'selected' : '' }}>
                        {{ $u->full_name }} ({{ $u->username }})
                    </option>
                @endforeach
            </select>
        </div>
        <div class="col-md-2">
            <label class="form-label small fw-semibold">Loại giao dịch</label>
            <select name="type" class="form-select">
                <option value="">-- Tất cả --</option>
                <option value="income" {{ request('type') === 'income' ? 'selected' : '' }}>Thu nhập</option>
                <option value="expense" {{ request('type') === 'expense' ? 'selected' : '' }}>Chi tiêu</option>
            </select>
        </div>
        <div class="col-md-3">
            <label class="form-label small fw-semibold">Danh mục</label>
            <select name="category_id" class="form-select">
                <option value="">-- Tất cả danh mục --</option>
                @foreach($categories as $cat)
                    <option value="{{ $cat->id }}" {{ request('category_id') == $cat->id ? 'selected' : '' }}>
                        {{ $cat->name }} ({{ $cat->type === 'income' ? 'Thu' : 'Chi' }})
                    </option>
                @endforeach
            </select>
        </div>
        <div class="col-md-2">
            <label class="form-label small fw-semibold">Từ khóa / UUID</label>
            <input type="text" name="search" class="form-control" value="{{ request('search') }}" placeholder="Tiêu đề, UUID...">
        </div>
        <div class="col-md-2 d-flex gap-1">
            <button type="submit" class="btn btn-primary w-100"><i class="bi bi-funnel"></i> Lọc</button>
            <a href="{{ route('admin.transactions.index') }}" class="btn btn-outline-secondary">Xóa</a>
        </div>
    </form>
</div>

<div class="card stat-card p-3">
    <div class="table-responsive">
        <table class="table table-hover align-middle small">
            <thead class="table-light">
                <tr>
                    <th>ID</th>
                    <th>Ngày giao dịch</th>
                    <th>Người dùng</th>
                    <th>Ví</th>
                    <th>Danh mục</th>
                    <th>Tiêu đề</th>
                    <th class="text-end">Số tiền gốc</th>
                    <th class="text-end">Tỷ giá lịch sử</th>
                    <th class="text-end">Chi tiết</th>
                </tr>
            </thead>
            <tbody>
                @foreach($transactions as $tx)
                <tr>
                    <td>#{{ $tx->id }}</td>
                    <td>{{ $tx->transaction_date?->format('d/m/Y H:i') }}</td>
                    <td>
                        <a href="{{ route('admin.users.show', $tx->user_id) }}" class="text-decoration-none fw-semibold">
                            {{ $tx->user?->username }}
                        </a>
                    </td>
                    <td>{{ $tx->wallet?->name }}</td>
                    <td><span class="badge bg-secondary">{{ $tx->category?->name }}</span></td>
                    <td>{{ $tx->title ?: $tx->category?->name }}</td>
                    <td class="text-end fw-bold {{ $tx->type === 'income' ? 'text-success' : 'text-danger' }}">
                        {{ $tx->type === 'income' ? '+' : '-' }}{{ number_format((float)$tx->amount, $tx->currency?->decimal_places ?? 0, ',', '.') }} {{ $tx->currency?->symbol }}
                    </td>
                    <td class="text-end">{{ number_format((float)$tx->exchange_rate, 4, ',', '.') }}</td>
                    <td class="text-end">
                        <a href="{{ route('admin.transactions.show', $tx->id) }}" class="btn btn-sm btn-outline-primary">
                            <i class="bi bi-eye"></i> Xem
                        </a>
                    </td>
                </tr>
                @endforeach
            </tbody>
        </table>
    </div>
    <div class="mt-3">{{ $transactions->links('pagination::bootstrap-5') }}</div>
</div>
@endsection