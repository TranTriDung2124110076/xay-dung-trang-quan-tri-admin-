@extends('admin.layouts.app')
@section('title', 'Nhật ký hoạt động Admin')
@section('page_header', 'Nhật ký Kiểm toán Hoạt động Admin (admin_logs)')

@section('content')
<div class="card stat-card p-4 mb-4">
    <form method="GET" action="{{ route('admin.logs.index') }}" class="row g-2 align-items-end">
        <div class="col-md-4">
            <label class="form-label small fw-semibold">Mã hành động</label>
            <select name="action" class="form-select">
                <option value="">-- Tất cả hành động --</option>
                @foreach($actions as $act)
                    <option value="{{ $act }}" {{ request('action') === $act ? 'selected' : '' }}>{{ $act }}</option>
                @endforeach
            </select>
        </div>
        <div class="col-md-5">
            <label class="form-label small fw-semibold">Từ khóa mô tả</label>
            <input type="text" name="search" class="form-control" value="{{ request('search') }}" placeholder="Tìm mô tả, bảng dữ liệu...">
        </div>
        <div class="col-md-3 d-flex gap-2">
            <button type="submit" class="btn btn-primary">Tìm kiếm</button>
            <a href="{{ route('admin.logs.index') }}" class="btn btn-outline-secondary">Đặt lại</a>
        </div>
    </form>
</div>

<div class="card stat-card p-3">
    <div class="table-responsive">
        <table class="table table-hover align-middle small">
            <thead class="table-light">
                <tr>
                    <th>ID</th>
                    <th>Thời gian</th>
                    <th>Admin thực hiện</th>
                    <th>Hành động</th>
                    <th>Người dùng liên quan</th>
                    <th>Bảng / Bản ghi</th>
                    <th>Mô tả chi tiết</th>
                    <th>IP</th>
                </tr>
            </thead>
            <tbody>
                @foreach($logs as $log)
                <tr>
                    <td>#{{ $log->id }}</td>
                    <td>{{ $log->created_at?->format('d/m/Y H:i:s') }}</td>
                    <td class="fw-bold">{{ $log->admin?->username }}</td>
                    <td><span class="badge bg-info-subtle text-info">{{ $log->action }}</span></td>
                    <td>{{ $log->targetUser?->username ?: '-' }}</td>
                    <td><code>{{ $log->target_table }}#{{ $log->target_record_id }}</code></td>
                    <td>{{ $log->description }}</td>
                    <td><small class="text-muted">{{ $log->ip_address }}</small></td>
                </tr>
                @endforeach
            </tbody>
        </table>
    </div>
    <div class="mt-3">{{ $logs->links('pagination::bootstrap-5') }}</div>
</div>
@endsection