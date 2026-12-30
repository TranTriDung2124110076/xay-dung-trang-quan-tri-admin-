@extends('admin.layouts.app')
@section('title', 'Quản lý người dùng')
@section('page_header', 'Quản lý Tài khoản Người dùng')

@section('content')
<div class="card stat-card p-4 mb-4">
    <form method="GET" action="{{ route('admin.users.index') }}" class="row g-2 align-items-end">
        <div class="col-md-5">
            <label class="form-label small fw-semibold">Tìm kiếm người dùng</label>
            <input type="text" name="search" class="form-control" placeholder="Tên đăng nhập, họ tên, email, SĐT..." value="{{ request('search') }}">
        </div>
        <div class="col-md-3">
            <label class="form-label small fw-semibold">Trạng thái tài khoản</label>
            <select name="status" class="form-select">
                <option value="">-- Tất cả trạng thái --</option>
                <option value="active" {{ request('status') === 'active' ? 'selected' : '' }}>Đang hoạt động</option>
                <option value="locked" {{ request('status') === 'locked' ? 'selected' : '' }}>Đã bị khóa</option>
            </select>
        </div>
        <div class="col-md-4 d-flex gap-2">
            <button type="submit" class="btn btn-primary"><i class="bi bi-search me-1"></i> Lọc dữ liệu</button>
            <a href="{{ route('admin.users.index') }}" class="btn btn-outline-secondary">Đặt lại</a>
        </div>
    </form>
</div>

<div class="card stat-card p-3">
    <div class="table-responsive">
        <table class="table table-hover align-middle">
            <thead class="table-light">
                <tr>
                    <th>ID</th>
                    <th>Tên đăng nhập</th>
                    <th>Họ và tên</th>
                    <th>Email</th>
                    <th>Vai trò</th>
                    <th>Tiền tệ chính</th>
                    <th class="text-center">Số ví / GD</th>
                    <th>Trạng thái</th>
                    <th class="text-end">Thao tác</th>
                </tr>
            </thead>
            <tbody>
                @foreach($users as $u)
                <tr>
                    <td>#{{ $u->id }}</td>
                    <td class="fw-semibold">{{ $u->username }}</td>
                    <td>{{ $u->full_name }}</td>
                    <td>{{ $u->email }}</td>
                    <td>
                        @foreach($u->roles as $r)
                            <span class="badge {{ $r->slug === 'admin' ? 'bg-danger' : 'bg-primary' }}">{{ $r->name }}</span>
                        @endforeach
                    </td>
                    <td><span class="badge bg-secondary">{{ $u->primaryCurrency?->code ?? 'VND' }}</span></td>
                    <td class="text-center">{{ $u->wallets_count }} ví / {{ $u->transactions_count }} GD</td>
                    <td>
                        @if($u->is_active)
                            <span class="badge bg-success">Hoạt động</span>
                        @else
                            <span class="badge bg-danger">Đã khóa</span>
                        @endif
                    </td>
                    <td class="text-end">
                        <a href="{{ route('admin.users.show', $u->id) }}" class="btn btn-sm btn-outline-primary">
                            <i class="bi bi-eye"></i> Chi tiết
                        </a>
                        @if($u->id !== auth()->id())
                        <button type="button" class="btn btn-sm {{ $u->is_active ? 'btn-outline-danger' : 'btn-outline-success' }}"
                                data-bs-toggle="modal" data-bs-target="#lockModal{{ $u->id }}">
                            <i class="bi {{ $u->is_active ? 'bi-lock' : 'bi-unlock' }}"></i>
                            {{ $u->is_active ? 'Khóa' : 'Mở khóa' }}
                        </button>

                        <!-- Modal xác nhận Khóa / Mở khóa -->
                        <div class="modal fade text-start" id="lockModal{{ $u->id }}" tabindex="-1">
                            <div class="modal-dialog">
                                <form action="{{ route('admin.users.toggle-status', $u->id) }}" method="POST" class="modal-content">
                                    @csrf
                                    @method('PATCH')
                                    <div class="modal-header">
                                        <h5 class="modal-title fw-bold">
                                            Xác nhận {{ $u->is_active ? 'Khóa tài khoản' : 'Mở khóa tài khoản' }}
                                        </h5>
                                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                                    </div>
                                    <div class="modal-body">
                                        <p>Bạn có chắc chắn muốn <strong>{{ $u->is_active ? 'KHÓA' : 'MỞ KHÓA' }}</strong> tài khoản <strong>{{ $u->full_name }} ({{ $u->username }})</strong>?</p>
                                        @if($u->is_active)
                                        <div class="mb-2">
                                            <label class="form-label small fw-semibold">Lý do khóa tài khoản:</label>
                                            <input type="text" name="locked_reason" class="form-control" value="Tạm khóa để kiểm tra bảo mật tài khoản">
                                        </div>
                                        @endif
                                        <small class="text-muted">Hành động này sẽ được ghi nhận vào bảng <code>admin_logs</code>.</small>
                                    </div>
                                    <div class="modal-footer">
                                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Hủy</button>
                                        <button type="submit" class="btn {{ $u->is_active ? 'btn-danger' : 'btn-success' }}">
                                            Xác nhận
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                        @endif
                    </td>
                </tr>
                @endforeach
            </tbody>
        </table>
    </div>
    <div class="mt-3">{{ $users->links('pagination::bootstrap-5') }}</div>
</div>
@endsection