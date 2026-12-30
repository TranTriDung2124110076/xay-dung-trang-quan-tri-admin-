@extends('admin.layouts.app')
@section('title', 'Quản lý tiền tệ')
@section('page_header', 'Quản lý Đa Tiền tệ Hệ thống')

@section('content')
<div class="row g-4">
    <div class="col-lg-4">
        <div class="card stat-card p-4">
            <h6 class="fw-bold mb-3">Mở rộng thêm loại tiền tệ mới</h6>
            <form action="{{ route('admin.currencies.store') }}" method="POST">
                @csrf
                <div class="mb-3">
                    <label class="form-label small fw-semibold">Mã tiền tệ ISO (VD: SGD, GBP) *</label>
                    <input type="text" name="code" class="form-control" maxlength="10" required>
                </div>
                <div class="mb-3">
                    <label class="form-label small fw-semibold">Tên tiền tệ Tiếng Việt *</label>
                    <input type="text" name="name" class="form-control" required placeholder="VD: Đô la Singapore">
                </div>
                <div class="mb-3">
                    <label class="form-label small fw-semibold">Tên tiền tệ Tiếng Anh</label>
                    <input type="text" name="name_en" class="form-control" placeholder="VD: Singapore Dollar">
                </div>
                <div class="mb-3">
                    <label class="form-label small fw-semibold">Ký hiệu (Symbol) *</label>
                    <input type="text" name="symbol" class="form-control" required placeholder="VD: S$">
                </div>
                <div class="mb-3">
                    <label class="form-label small fw-semibold">Vị trí ký hiệu</label>
                    <select name="symbol_position" class="form-select">
                        <option value="before">Trước số tiền ($100)</option>
                        <option value="after">Sau số tiền (100 ₫)</option>
                    </select>
                </div>
                <div class="mb-3">
                    <label class="form-label small fw-semibold">Số chữ số thập phân (0 - 4)</label>
                    <input type="number" name="decimal_places" class="form-control" value="2" min="0" max="4" required>
                </div>
                <button type="submit" class="btn btn-primary w-100">Thêm tiền tệ</button>
            </form>
        </div>
    </div>

    <div class="col-lg-8">
        <div class="card stat-card p-3">
            <div class="table-responsive">
                <table class="table table-hover align-middle">
                    <thead class="table-light">
                        <tr>
                            <th>Mã</th>
                            <th>Tên Tiếng Việt</th>
                            <th>Tên Tiếng Anh</th>
                            <th>Ký hiệu</th>
                            <th>Số lẻ thập phân</th>
                            <th>Số ví đang dùng</th>
                            <th>Trạng thái</th>
                            <th class="text-end">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach($currencies as $c)
                        <tr>
                            <td class="fw-bold text-primary">{{ $c->code }}</td>
                            <td>{{ $c->name }}</td>
                            <td>{{ $c->name_en }}</td>
                            <td><span class="badge bg-dark">{{ $c->symbol }}</span></td>
                            <td>{{ $c->decimal_places }} số lẻ</td>
                            <td>{{ $c->wallets_count }} ví</td>
                            <td>
                                @if($c->is_default)
                                    <span class="badge bg-primary">Mặc định</span>
                                @endif
                                <span class="badge {{ $c->is_active ? 'bg-success' : 'bg-secondary' }}">
                                    {{ $c->is_active ? 'Hoạt động' : 'Ẩn' }}
                                </span>
                            </td>
                            <td class="text-end text-nowrap">
                                <button class="btn btn-sm btn-outline-primary" data-bs-toggle="modal" data-bs-target="#editCur{{ $c->id }}">
                                    <i class="bi bi-pencil"></i> Sửa
                                </button>

                                <div class="modal fade text-start" id="editCur{{ $c->id }}" tabindex="-1">
                                    <div class="modal-dialog">
                                        <form action="{{ route('admin.currencies.update', $c->id) }}" method="POST" class="modal-content">
                                            @csrf
                                            @method('PUT')
                                            <div class="modal-header">
                                                <h5 class="modal-title fw-bold">Chỉnh sửa tiền tệ {{ $c->code }}</h5>
                                                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                                            </div>
                                            <div class="modal-body">
                                                <div class="mb-3">
                                                    <label class="form-label small fw-semibold">Tên Tiếng Việt *</label>
                                                    <input type="text" name="name" class="form-control" value="{{ $c->name }}" required>
                                                </div>
                                                <div class="mb-3">
                                                    <label class="form-label small fw-semibold">Tên Tiếng Anh</label>
                                                    <input type="text" name="name_en" class="form-control" value="{{ $c->name_en }}">
                                                </div>
                                                <div class="mb-3">
                                                    <label class="form-label small fw-semibold">Ký hiệu (Symbol) *</label>
                                                    <input type="text" name="symbol" class="form-control" value="{{ $c->symbol }}" required>
                                                </div>
                                                <div class="mb-3">
                                                    <label class="form-label small fw-semibold">Vị trí ký hiệu</label>
                                                    <select name="symbol_position" class="form-select">
                                                        <option value="before" {{ $c->symbol_position === 'before' ? 'selected' : '' }}>Trước số tiền ($100)</option>
                                                        <option value="after" {{ $c->symbol_position === 'after' ? 'selected' : '' }}>Sau số tiền (100 ₫)</option>
                                                    </select>
                                                </div>
                                                <div class="mb-3">
                                                    <label class="form-label small fw-semibold">Số chữ số thập phân (0 - 4)</label>
                                                    <input type="number" name="decimal_places" class="form-control" value="{{ $c->decimal_places }}" min="0" max="4" required>
                                                </div>
                                                <div class="form-check form-switch">
                                                    <input class="form-check-input" type="checkbox" name="is_active" value="1" id="activeCur{{ $c->id }}" {{ $c->is_active ? 'checked' : '' }}>
                                                    <label class="form-check-label small" for="activeCur{{ $c->id }}">Đang kích hoạt cho người dùng</label>
                                                </div>
                                            </div>
                                            <div class="modal-footer">
                                                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Hủy</button>
                                                <button type="submit" class="btn btn-primary">Lưu thay đổi</button>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            </td>
                        </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>
@endsection