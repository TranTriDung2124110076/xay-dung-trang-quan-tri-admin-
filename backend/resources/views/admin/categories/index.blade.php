@extends('admin.layouts.app')
@section('title', 'Quản lý danh mục hệ thống')
@section('page_header', 'Quản lý Danh mục Mặc định Hệ thống')

@section('content')
<div class="row g-4">
    <div class="col-lg-4">
        <div class="card stat-card p-4">
            <h6 class="fw-bold mb-3">Thêm danh mục hệ thống mới</h6>
            <form action="{{ route('admin.categories.store') }}" method="POST">
                @csrf
                <div class="mb-3">
                    <label class="form-label small fw-semibold">Tên danh mục (Tiếng Việt) *</label>
                    <input type="text" name="name" class="form-control" required placeholder="VD: Bảo hiểm">
                </div>
                <div class="mb-3">
                    <label class="form-label small fw-semibold">Tên danh mục (Tiếng Anh)</label>
                    <input type="text" name="name_en" class="form-control" placeholder="VD: Insurance">
                </div>
                <div class="mb-3">
                    <label class="form-label small fw-semibold">Loại danh mục *</label>
                    <select name="type" class="form-select" required>
                        <option value="expense">Chi tiêu (Expense)</option>
                        <option value="income">Thu nhập (Income)</option>
                    </select>
                </div>
                <div class="mb-3">
                    <label class="form-label small fw-semibold">Biểu tượng (Material Icon) *</label>
                    <input type="text" name="icon" class="form-control" value="shield-check-outline" required>
                </div>
                <div class="mb-3">
                    <label class="form-label small fw-semibold">Mã màu HEX *</label>
                    <input type="color" name="color" class="form-control form-control-color w-100" value="#1976D2" required>
                </div>
                <button type="submit" class="btn btn-primary w-100">
                    <i class="bi bi-plus-circle me-1"></i> Thêm danh mục
                </button>
            </form>
        </div>
    </div>

    <div class="col-lg-8">
        <div class="card stat-card p-3">
            <div class="table-responsive">
                <table class="table table-hover align-middle small">
                    <thead class="table-light">
                        <tr>
                            <th>ID</th>
                            <th>Màu</th>
                            <th>Tên Tiếng Việt</th>
                            <th>Tên Tiếng Anh</th>
                            <th>Loại</th>
                            <th>Icon</th>
                            <th class="text-end">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach($categories as $cat)
                        <tr>
                            <td>#{{ $cat->id }}</td>
                            <td><span class="d-inline-block rounded-circle" style="width:20px;height:20px;background:{{ $cat->color }}"></span></td>
                            <td class="fw-bold">{{ $cat->name }}</td>
                            <td>{{ $cat->name_en }}</td>
                            <td>
                                <span class="badge {{ $cat->type === 'income' ? 'bg-success' : 'bg-danger' }}">
                                    {{ $cat->type === 'income' ? 'Thu nhập' : 'Chi tiêu' }}
                                </span>
                            </td>
                            <td><code>{{ $cat->icon }}</code></td>
                            <td class="text-end text-nowrap">
                                <button class="btn btn-sm btn-outline-primary me-1" data-bs-toggle="modal" data-bs-target="#editCat{{ $cat->id }}">
                                    <i class="bi bi-pencil"></i> Sửa
                                </button>
                                <button class="btn btn-sm btn-outline-danger" data-bs-toggle="modal" data-bs-target="#delCat{{ $cat->id }}">
                                    <i class="bi bi-trash"></i> Xóa mềm
                                </button>

                                <div class="modal fade text-start" id="editCat{{ $cat->id }}" tabindex="-1">
                                    <div class="modal-dialog">
                                        <form action="{{ route('admin.categories.update', $cat->id) }}" method="POST" class="modal-content">
                                            @csrf
                                            @method('PUT')
                                            <div class="modal-header">
                                                <h5 class="modal-title fw-bold">Chỉnh sửa danh mục hệ thống</h5>
                                                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                                            </div>
                                            <div class="modal-body">
                                                <div class="mb-3">
                                                    <label class="form-label small fw-semibold">Tên danh mục (Tiếng Việt) *</label>
                                                    <input type="text" name="name" class="form-control" value="{{ $cat->name }}" required>
                                                </div>
                                                <div class="mb-3">
                                                    <label class="form-label small fw-semibold">Tên danh mục (Tiếng Anh)</label>
                                                    <input type="text" name="name_en" class="form-control" value="{{ $cat->name_en }}">
                                                </div>
                                                <div class="mb-3">
                                                    <label class="form-label small fw-semibold">Loại danh mục *</label>
                                                    <select name="type" class="form-select" required>
                                                        <option value="expense" {{ $cat->type === 'expense' ? 'selected' : '' }}>Chi tiêu (Expense)</option>
                                                        <option value="income" {{ $cat->type === 'income' ? 'selected' : '' }}>Thu nhập (Income)</option>
                                                    </select>
                                                </div>
                                                <div class="mb-3">
                                                    <label class="form-label small fw-semibold">Biểu tượng (Material Icon) *</label>
                                                    <input type="text" name="icon" class="form-control" value="{{ $cat->icon }}" required>
                                                </div>
                                                <div class="mb-3">
                                                    <label class="form-label small fw-semibold">Mã màu HEX *</label>
                                                    <input type="color" name="color" class="form-control form-control-color w-100" value="{{ $cat->color }}" required>
                                                </div>
                                            </div>
                                            <div class="modal-footer">
                                                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Hủy</button>
                                                <button type="submit" class="btn btn-primary">Lưu thay đổi</button>
                                            </div>
                                        </form>
                                    </div>
                                </div>

                                <div class="modal fade text-start" id="delCat{{ $cat->id }}" tabindex="-1">
                                    <div class="modal-dialog">
                                        <form action="{{ route('admin.categories.destroy', $cat->id) }}" method="POST" class="modal-content">
                                            @csrf
                                            @method('DELETE')
                                            <div class="modal-header">
                                                <h5 class="modal-title fw-bold">Xác nhận xóa mềm danh mục</h5>
                                                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                                            </div>
                                            <div class="modal-body">
                                                Bạn có chắc chắn muốn xóa mềm danh mục hệ thống <strong>{{ $cat->name }}</strong>?
                                            </div>
                                            <div class="modal-footer">
                                                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Hủy</button>
                                                <button type="submit" class="btn btn-danger">Xác nhận xóa</button>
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