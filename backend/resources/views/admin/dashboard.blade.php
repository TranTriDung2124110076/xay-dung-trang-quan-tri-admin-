@extends('admin.layouts.app')
@section('title', 'Dashboard Tổng quan')
@section('page_header', 'Dashboard Tổng quan Hệ thống')

@section('content')
@if(isset($aiInsights))
<div class="ai-aurora-shell mb-4">
    <div class="ai-aurora-inner">
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
            <div class="d-flex align-items-center gap-2">
                <span class="d-inline-flex align-items-center justify-content-center rounded-3 text-white" style="width:36px;height:36px;background:linear-gradient(135deg,#0ea5e9,#6366f1);">
                    <i class="bi bi-stars fs-5"></i>
                </span>
                <div>
                    <div class="fw-bold d-flex align-items-center gap-2">
                        SmartExpense AI System Intelligence
                        <span class="live-sync-pill" style="padding:2px 9px;font-size:.68rem;">
                            <span class="live-pulse-dot" style="width:6px;height:6px;"></span>
                            REAL-TIME MYSQL
                        </span>
                    </div>
                    <div class="text-muted small">Phân tích tự động toàn hệ thống từ dữ liệu giao dịch & tài khoản thật</div>
                </div>
            </div>
            <span class="badge rounded-pill bg-primary-subtle text-primary px-3 py-2">
                Hôm nay: +{{ $aiInsights['tx_today'] }} giao dịch mới
            </span>
        </div>

        <div class="row g-3">
            @foreach($aiInsights['signals'] as $sig)
            <div class="col-md-4">
                <div class="ai-signal-box">
                    <span class="badge bg-{{ $sig['tone'] }}-subtle text-{{ $sig['tone'] }} mb-2">{{ $sig['badge'] }}</span>
                    <div class="small lh-base">{{ $sig['text'] }}</div>
                </div>
            </div>
            @endforeach
        </div>
    </div>
</div>
@endif

<div class="row g-3 mb-4">
    <div class="col-md-3">
        <div class="card stat-card p-3 border-start border-primary border-4">
            <div class="text-muted small">Tổng người dùng</div>
            <h3 class="fw-bold mb-1">{{ number_format($totalUsers) }}</h3>
            <small class="text-success"><i class="bi bi-check-circle"></i> {{ $activeUsers }} đang hoạt động</small>
        </div>
    </div>
    <div class="col-md-3">
        <div class="card stat-card p-3 border-start border-info border-4">
            <div class="text-muted small">Tổng số ví & giao dịch</div>
            <h3 class="fw-bold mb-1">{{ number_format($totalTransactions) }} GD</h3>
            <small class="text-primary">{{ number_format($totalWallets) }} ví đa tiền tệ</small>
        </div>
    </div>
    <div class="col-md-3">
        <div class="card stat-card p-3 border-start border-success border-4">
            <div class="text-muted small">Tổng thu nhập quy đổi</div>
            <h4 class="fw-bold text-success mb-1">+{{ number_format($totalIncomeVnd, 0, ',', '.') }} ₫</h4>
            <small class="text-muted">Dữ liệu thực từ MySQL</small>
        </div>
    </div>
    <div class="col-md-3">
        <div class="card stat-card p-3 border-start border-danger border-4">
            <div class="text-muted small">Tổng chi tiêu quy đổi</div>
            <h4 class="fw-bold text-danger mb-1">-{{ number_format($totalExpenseVnd, 0, ',', '.') }} ₫</h4>
            <small class="text-muted">{{ $totalCategories }} danh mục hệ thống</small>
        </div>
    </div>
</div>

<div class="row g-4 mb-4">
    <div class="col-lg-8">
        <div class="card stat-card p-4 h-100">
            <h6 class="fw-bold mb-3"><i class="bi bi-bar-chart-line me-2 text-primary"></i>Biểu đồ Thu nhập & Chi tiêu 6 tháng gần nhất (VND)</h6>
            <canvas id="monthlyCashflowChart" height="120"></canvas>
        </div>
    </div>
    <div class="col-lg-4">
        <div class="card stat-card p-4 h-100">
            <h6 class="fw-bold mb-3"><i class="bi bi-pie-chart me-2 text-primary"></i>Cơ cấu Chi tiêu theo Danh mục</h6>
            <canvas id="categoryPieChart" height="220"></canvas>
        </div>
    </div>
</div>

<div class="row g-4">
    <div class="col-lg-7">
        <div class="card stat-card p-3">
            <div class="d-flex justify-content-between align-items-center mb-3">
                <h6 class="fw-bold mb-0">Giao dịch phát sinh mới nhất</h6>
                <a href="{{ route('admin.transactions.index') }}" class="btn btn-sm btn-outline-primary">Xem tất cả</a>
            </div>
            <div class="table-responsive">
                <table class="table table-hover align-middle small mb-0">
                    <thead class="table-light">
                        <tr>
                            <th>Người dùng</th>
                            <th>Nội dung</th>
                            <th>Danh mục</th>
                            <th class="text-end">Số tiền</th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach($recentTransactions as $tx)
                        <tr>
                            <td>
                                <a href="{{ route('admin.users.show', $tx->user_id) }}" class="text-decoration-none fw-semibold">
                                    {{ $tx->user?->full_name }}
                                </a>
                            </td>
                            <td>
                                <a href="{{ route('admin.transactions.show', $tx->id) }}" class="text-decoration-none">
                                    {{ $tx->title ?: $tx->category?->name }}
                                </a>
                            </td>
                            <td><span class="badge bg-secondary">{{ $tx->category?->name }}</span></td>
                            <td class="text-end fw-bold {{ $tx->type === 'income' ? 'text-success' : 'text-danger' }}">
                                {{ $tx->type === 'income' ? '+' : '-' }}{{ number_format((float)$tx->amount, $tx->wallet?->currency?->decimal_places ?? 0, ',', '.') }} {{ $tx->wallet?->currency?->symbol ?? '₫' }}
                            </td>
                        </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        </div>
    </div>

    <div class="col-lg-5">
        <div class="card stat-card p-3">
            <div class="d-flex justify-content-between align-items-center mb-3">
                <h6 class="fw-bold mb-0">Nhật ký hoạt động Admin gần đây</h6>
                <a href="{{ route('admin.logs.index') }}" class="btn btn-sm btn-outline-secondary">Chi tiết</a>
            </div>
            <ul class="list-group list-group-flush small">
                @forelse($recentAdminLogs as $log)
                <li class="list-group-item px-0">
                    <div class="d-flex justify-content-between">
                        <span class="badge bg-info-subtle text-info">{{ $log->action }}</span>
                        <small class="text-muted">{{ $log->created_at?->format('d/m/Y H:i') }}</small>
                    </div>
                    <div class="mt-1">{{ $log->description }}</div>
                </li>
                @empty
                <li class="list-group-item text-muted">Chưa có nhật ký nào.</li>
                @endforelse
            </ul>
        </div>
    </div>
</div>
@endsection

@push('scripts')
<script>
    new Chart(document.getElementById('monthlyCashflowChart'), {
        type: 'bar',
        data: {
            labels: @json($labels),
            datasets: [
                {
                    label: 'Thu nhập (VND)',
                    data: @json($incomeData),
                    backgroundColor: '#2e7d32',
                    borderRadius: 6
                },
                {
                    label: 'Chi tiêu (VND)',
                    data: @json($expenseData),
                    backgroundColor: '#c62828',
                    borderRadius: 6
                }
            ]
        },
        options: { responsive: true, plugins: { legend: { position: 'top' } } }
    });

    new Chart(document.getElementById('categoryPieChart'), {
        type: 'doughnut',
        data: {
            labels: @json($categoryChart->pluck('name')),
            datasets: [{
                data: @json($categoryChart->pluck('total')),
                backgroundColor: @json($categoryChart->pluck('color'))
            }]
        },
        options: { responsive: true, plugins: { legend: { position: 'bottom' } } }
    });
</script>
@endpush