@extends('admin.layouts.app')
@section('title', 'Quản lý tỷ giá')
@section('page_header', 'Quản lý Bảng Tỷ giá Quy đổi')

@section('content')
<div class="row g-4">
    <div class="col-lg-4">
        <div class="card stat-card p-4">
            <h6 class="fw-bold mb-2">Cập nhật tỷ giá mới</h6>
            <p class="text-muted small">Khi cập nhật tỷ giá mới, hệ thống giữ nguyên tỷ giá lịch sử của các giao dịch cũ đã phát sinh.</p>
            <form action="{{ route('admin.exchange-rates.store') }}" method="POST">
                @csrf
                <div class="mb-3">
                    <label class="form-label small fw-semibold">Từ loại tiền tệ (1 đơn vị) *</label>
                    <select name="from_currency_id" class="form-select" required>
                        @foreach($currencies as $c)
                            <option value="{{ $c->id }}" {{ $c->code === 'USD' ? 'selected' : '' }}>{{ $c->code }} - {{ $c->name }}</option>
                        @endforeach
                    </select>
                </div>
                <div class="mb-3">
                    <label class="form-label small fw-semibold">Sang loại tiền tệ *</label>
                    <select name="to_currency_id" class="form-select" required>
                        @foreach($currencies as $c)
                            <option value="{{ $c->id }}" {{ $c->code === 'VND' ? 'selected' : '' }}>{{ $c->code }} - {{ $c->name }}</option>
                        @endforeach
                    </select>
                </div>
                <div class="mb-3">
                    <label class="form-label small fw-semibold">Tỷ giá quy đổi (DECIMAL 19,8) *</label>
                    <input type="number" step="0.00000001" name="rate" class="form-control" value="25400" required>
                </div>
                <button type="submit" class="btn btn-primary w-100">Cập nhật tỷ giá</button>
            </form>
        </div>
    </div>

    <div class="col-lg-8">
        <div class="card stat-card p-3">
            <div class="table-responsive">
                <table class="table table-hover align-middle small">
                    <thead class="table-light">
                        <tr>
                            <th>Cặp tiền tệ</th>
                            <th class="text-end">Tỷ giá (DECIMAL 19,8)</th>
                            <th>Ngày hiệu lực</th>
                            <th>Nguồn</th>
                            <th>Trạng thái</th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach($rates as $r)
                        <tr>
                            <td class="fw-bold">1 {{ $r->fromCurrency?->code }} → {{ $r->toCurrency?->code }}</td>
                            <td class="text-end fw-bold text-primary">{{ $r->rate }} {{ $r->toCurrency?->symbol }}</td>
                            <td>{{ $r->effective_date?->format('d/m/Y H:i') }}</td>
                            <td><code>{{ $r->source }}</code></td>
                            <td>
                                <span class="badge {{ $r->is_active ? 'bg-success' : 'bg-secondary' }}">
                                    {{ $r->is_active ? 'Đang áp dụng' : 'Lịch sử cũ' }}
                                </span>
                            </td>
                        </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
            <div class="mt-3">{{ $rates->links('pagination::bootstrap-5') }}</div>
        </div>
    </div>
</div>
@endsection