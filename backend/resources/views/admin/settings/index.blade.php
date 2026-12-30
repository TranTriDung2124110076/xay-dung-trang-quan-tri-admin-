@extends('admin.layouts.app')
@section('title', 'Cài đặt hệ thống')
@section('page_header', 'Cấu hình & Cài đặt Hệ thống')

@section('content')
<div class="card stat-card p-4">
    <form action="{{ route('admin.settings.update') }}" method="POST">
        @csrf
        @method('PUT')
        <h6 class="fw-bold mb-3">Thông số vận hành hệ thống</h6>
        <div class="table-responsive">
            <table class="table align-middle">
                <thead class="table-light">
                    <tr>
                        <th>Mã cấu hình</th>
                        <th>Nhóm</th>
                        <th>Mô tả</th>
                        <th>Giá trị cấu hình</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($settings as $st)
                    <tr>
                        <td><code>{{ $st->setting_key }}</code></td>
                        <td><span class="badge bg-secondary">{{ $st->setting_group }}</span></td>
                        <td>{{ $st->description }}</td>
                        <td>
                            <input type="text" name="settings[{{ $st->setting_key }}]" class="form-control" value="{{ $st->setting_value }}">
                        </td>
                    </tr>
                    @endforeach
                </tbody>
            </table>
        </div>
        <button type="submit" class="btn btn-primary mt-2">
            <i class="bi bi-save me-1"></i> Lưu cài đặt hệ thống
        </button>
    </form>
</div>
@endsection