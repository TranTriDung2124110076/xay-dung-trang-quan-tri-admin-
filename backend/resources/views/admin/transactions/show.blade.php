@extends('admin.layouts.app')
@section('title', 'Chi tiết giao dịch #' . $transaction->id)
@section('page_header', 'Chi tiết Giao dịch #' . $transaction->id . ' (Chế độ Kiểm toán)')

@section('content')
<div class="card stat-card p-4">
    <div class="d-flex justify-content-between align-items-center border-bottom pb-3 mb-3">
        <div>
            <h5 class="fw-bold mb-1">{{ $transaction->title ?: $transaction->category?->name }}</h5>
            <small class="text-muted">UUID đồng bộ: <code>{{ $transaction->uuid }}</code> • Phiên bản: v{{ $transaction->version }}</small>
        </div>
        <h4 class="fw-bold mb-0 {{ $transaction->type === 'income' ? 'text-success' : 'text-danger' }}">
            {{ $transaction->type === 'income' ? '+' : '-' }}{{ number_format((float)$transaction->amount, $transaction->currency?->decimal_places ?? 0, ',', '.') }} {{ $transaction->currency?->symbol }}
        </h4>
    </div>

    <div class="row g-3">
        <div class="col-md-6">
            <p class="mb-2"><strong>Chủ tài khoản:</strong>
                <a href="{{ route('admin.users.show', $transaction->user_id) }}">{{ $transaction->user?->full_name }} ({{ $transaction->user?->username }})</a>
            </p>
            <p class="mb-2"><strong>Ví thực hiện:</strong> {{ $transaction->wallet?->name }} ({{ $transaction->currency?->code }})</p>
            <p class="mb-2"><strong>Danh mục:</strong> {{ $transaction->category?->name }} ({{ $transaction->type === 'income' ? 'Thu nhập' : 'Chi tiêu' }})</p>
            <p class="mb-2"><strong>Thời gian phát sinh:</strong> {{ $transaction->transaction_date?->format('d/m/Y H:i:s') }}</p>
        </div>
        <div class="col-md-6">
            <p class="mb-2"><strong>Tỷ giá lịch sử tại lúc giao dịch:</strong> {{ number_format((float)$transaction->exchange_rate, 6, ',', '.') }}</p>
            <p class="mb-2"><strong>Số tiền quy đổi sang tiền tệ chính:</strong> {{ number_format((float)$transaction->converted_amount, $transaction->primaryCurrency?->decimal_places ?? 0, ',', '.') }} {{ $transaction->primaryCurrency?->symbol }}</p>
            <p class="mb-2"><strong>Tạo khi ngoại tuyến (SQLite):</strong> {{ $transaction->created_offline ? 'Có' : 'Không' }}</p>
            <p class="mb-2"><strong>Ghi chú:</strong> {{ $transaction->note ?: 'Không có ghi chú' }}</p>
        </div>
    </div>

    @if($transaction->images->count() > 0)
        <hr>
        <h6 class="fw-bold">Ảnh hóa đơn đính kèm ({{ $transaction->images->count() }})</h6>
        <div class="row g-3 mt-1">
            @foreach($transaction->images as $img)
                <div class="col-md-4">
                    <img src="{{ asset('storage/' . $img->image_path) }}" class="img-fluid rounded border" alt="Receipt">
                </div>
            @endforeach
        </div>
    @endif

    <div class="mt-4">
        <a href="{{ route('admin.transactions.index') }}" class="btn btn-secondary">
            <i class="bi bi-arrow-left me-1"></i> Quay lại danh sách
        </a>
    </div>
</div>
@endsection