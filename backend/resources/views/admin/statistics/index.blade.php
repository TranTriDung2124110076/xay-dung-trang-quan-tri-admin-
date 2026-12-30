@extends('admin.layouts.app')
@section('title', 'Thống kê hệ thống')
@section('page_header', 'Thống kê Tổng hợp Toàn Hệ thống Năm ' . $year)

@section('content')
<div class="row g-4 mb-4">
    <div class="col-lg-7">
        <div class="card stat-card p-4 h-100">
            <h6 class="fw-bold mb-3">Biểu đồ Lưu lượng Thu - Chi toàn hệ thống theo tháng (Năm {{ $year }})</h6>
            <canvas id="yearlySystemChart" height="140"></canvas>
        </div>
    </div>

    <div class="col-lg-5">
        <div class="card stat-card p-4 h-100">
            <h6 class="fw-bold mb-3">Thống kê Ví tiền theo Loại tiền tệ</h6>
            <table class="table table-sm align-middle">
                <thead class="table-light">
                    <tr>
                        <th>Tiền tệ</th>
                        <th class="text-center">Số lượng ví</th>
                        <th class="text-end">Tổng số dư hiện tại</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($walletsByCurrency as $wc)
                    <tr>
                        <td class="fw-bold">{{ $wc->code }} ({{ $wc->name }})</td>
                        <td class="text-center">{{ $wc->wallet_count }}</td>
                        <td class="text-end fw-bold text-primary">{{ number_format((float)$wc->total_balance, 2, ',', '.') }} {{ $wc->symbol }}</td>
                    </tr>
                    @endforeach
                </tbody>
            </table>
        </div>
    </div>
</div>

<div class="card stat-card p-4">
    <h6 class="fw-bold mb-3">Top Danh mục có khối lượng giao dịch lớn nhất</h6>
    <div class="table-responsive">
        <table class="table table-hover align-middle small">
            <thead class="table-light">
                <tr>
                    <th>Danh mục</th>
                    <th>Loại</th>
                    <th class="text-center">Số lượng giao dịch</th>
                    <th class="text-end">Tổng giá trị quy đổi (VND)</th>
                </tr>
            </thead>
            <tbody>
                @foreach($topCategories as $tc)
                <tr>
                    <td class="fw-bold">{{ $tc->name }}</td>
                    <td>
                        <span class="badge {{ $tc->type === 'income' ? 'bg-success' : 'bg-danger' }}">
                            {{ $tc->type === 'income' ? 'Thu nhập' : 'Chi tiêu' }}
                        </span>
                    </td>
                    <td class="text-center">{{ $tc->tx_count }}</td>
                    <td class="text-end fw-bold">{{ number_format((float)$tc->total_amount, 0, ',', '.') }} ₫</td>
                </tr>
                @endforeach
            </tbody>
        </table>
    </div>
</div>
@endsection

@push('scripts')
<script>
    const monthsData = @json(array_values($months));
    new Chart(document.getElementById('yearlySystemChart'), {
        type: 'line',
        data: {
            labels: monthsData.map(m => 'Tháng ' + m.month),
            datasets: [
                {
                    label: 'Tổng Thu nhập (VND)',
                    data: monthsData.map(m => m.income),
                    borderColor: '#2e7d32',
                    backgroundColor: 'rgba(46,125,50,0.1)',
                    fill: true,
                    tension: 0.3
                },
                {
                    label: 'Tổng Chi tiêu (VND)',
                    data: monthsData.map(m => m.expense),
                    borderColor: '#c62828',
                    backgroundColor: 'rgba(198,40,40,0.1)',
                    fill: true,
                    tension: 0.3
                }
            ]
        }
    });
</script>
@endpush