<!DOCTYPE html>
<html lang="{{ app()->getLocale() }}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>@yield('title', 'Quản trị hệ thống') - SmartExpense Admin</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet">
    <style>
        :root {
            --admin-ink: #152038;
            --admin-muted: #748099;
            --admin-primary: #6259e8;
            --admin-primary-deep: #4a46c6;
            --admin-mint: #34c6a2;
            --admin-canvas: #f4f6fb;
            --admin-border: #e8ebf3;
            --admin-shadow: 0 16px 42px rgba(28, 38, 68, .07);
            --admin-radius: 20px;
        }

        * { box-sizing: border-box; }

        body {
            min-height: 100vh;
            background:
                radial-gradient(ellipse at 82% 4%, rgba(108, 102, 237, .09), transparent 32rem),
                var(--admin-canvas);
            color: var(--admin-ink);
            font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
            -webkit-font-smoothing: antialiased;
        }

        .sidebar {
            width: 272px;
            min-height: 100vh;
            background: linear-gradient(165deg, #121b31 0%, #0c1425 66%, #111a31 100%);
            color: #fff;
            position: fixed;
            inset: 0 auto 0 0;
            z-index: 1035;
            overflow: hidden;
            box-shadow: 18px 0 54px rgba(16, 24, 45, .12);
        }

        .sidebar::before,
        .sidebar::after {
            content: "";
            position: absolute;
            pointer-events: none;
            border-radius: 50%;
            filter: blur(1px);
        }

        .sidebar::before {
            width: 290px;
            height: 290px;
            top: 12%;
            left: -190px;
            background: radial-gradient(circle, rgba(91, 91, 230, .27), transparent 70%);
            animation: adminGlow 12s ease-in-out infinite alternate;
        }

        .sidebar::after {
            width: 240px;
            height: 240px;
            right: -170px;
            bottom: 3%;
            background: radial-gradient(circle, rgba(52, 198, 162, .15), transparent 70%);
        }

        .sidebar > * { position: relative; z-index: 1; }
        .sidebar > div:first-child { min-height: 0; overflow-y: auto; }

        .brand-lockup {
            min-height: 86px;
            padding: 17px 18px;
            border-bottom: 1px solid rgba(255, 255, 255, .09);
        }

        .brand-mark {
            width: 43px;
            height: 43px;
            flex: 0 0 43px;
            display: grid;
            place-items: center;
            color: #fff;
            border: 1px solid rgba(255,255,255,.2);
            border-radius: 15px;
            background: linear-gradient(145deg, #817af5, #524ed1);
            box-shadow: 0 8px 22px rgba(98, 89, 232, .36);
            font-size: 1.25rem;
        }

        .brand-name { font-size: 1rem; letter-spacing: -.025em; }
        .brand-caption { color: #98a4bd; font-size: .68rem; }

        .sidebar .nav {
            gap: 5px;
            padding: 17px 12px 24px;
        }

        .nav-section-label {
            padding: 3px 13px 8px;
            color: #7986a0;
            font-size: .64rem;
            font-weight: 800;
            letter-spacing: .14em;
            text-transform: uppercase;
        }

        .sidebar .nav-link {
            display: flex;
            align-items: center;
            min-height: 44px;
            padding: 10px 13px;
            border: 1px solid transparent;
            border-radius: 13px;
            color: #b7c1d3;
            font-size: .86rem;
            font-weight: 550;
            transition: color .18s ease, background .18s ease, transform .18s ease, border-color .18s ease;
        }

        .sidebar .nav-link i {
            width: 22px;
            margin-right: 10px;
            color: #8d99b3;
            font-size: 1rem;
            text-align: center;
        }

        .sidebar .nav-link:hover {
            transform: translateX(2px);
            color: #fff;
            background: rgba(255, 255, 255, .07);
        }

        /* 2026 Premium Aurora-Glass & Micro-Interactions */
        @keyframes fadeUpCard {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }
        @keyframes livePulse {
            0%, 100% { transform: scale(1); opacity: 1; box-shadow: 0 0 0 0 rgba(20, 184, 166, 0.55); }
            50% { transform: scale(1.15); opacity: .75; box-shadow: 0 0 0 7px rgba(20, 184, 166, 0); }
        }
        .stat-card {
            animation: fadeUpCard .45s cubic-bezier(.16, 1, .3, 1) both;
            transition: transform .22s ease, box-shadow .22s ease, border-color .22s ease;
            backdrop-filter: blur(12px);
        }
        .stat-card:hover {
            transform: translateY(-3px);
            box-shadow: 0 22px 48px rgba(28, 38, 68, .11);
        }
        .live-sync-pill {
            display: inline-flex;
            align-items: center;
            gap: 7px;
            padding: 5px 12px;
            border-radius: 999px;
            font-size: .74rem;
            font-weight: 700;
            background: rgba(20, 184, 166, .12);
            color: #0d9488;
            border: 1px solid rgba(20, 184, 166, .28);
        }
        .live-pulse-dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: #14b8a6;
            animation: livePulse 2s ease-in-out infinite;
        }
        .ai-aurora-shell {
            position: relative;
            border-radius: 22px;
            padding: 1.5px;
            background: linear-gradient(135deg, #0ea5e9 0%, #6366f1 50%, #14b8a6 100%);
            box-shadow: 0 18px 42px rgba(79, 70, 229, .14);
            animation: fadeUpCard .4s ease both;
        }
        .ai-aurora-inner {
            border-radius: 20.5px;
            background: linear-gradient(135deg, rgba(255,255,255,.97), rgba(248,250,252,.94));
            backdrop-filter: blur(18px);
            padding: 20px 22px;
        }
        .ai-signal-box {
            border-radius: 14px;
            padding: 12px 14px;
            background: rgba(99, 102, 241, .05);
            border: 1px solid rgba(99, 102, 241, .14);
            height: 100%;
            transition: transform .18s ease, border-color .18s ease;
        }
        .ai-signal-box:hover {
            transform: translateY(-2px);
            border-color: rgba(99, 102, 241, .38);
        }

        /* 2026 Dark Mode for Admin Command Center */
        body.admin-dark {
            --admin-ink: #f1f5f9;
            --admin-muted: #94a3b8;
            --admin-canvas: #070d1a;
            --admin-border: #1e293b;
            background:
                radial-gradient(ellipse at 80% 0%, rgba(99, 102, 241, .16), transparent 36rem),
                radial-gradient(ellipse at 15% 100%, rgba(20, 184, 166, .12), transparent 30rem),
                #070d1a;
            color: #f1f5f9;
        }
        body.admin-dark .top-header {
            background: rgba(11, 19, 37, .82) !important;
            border-bottom-color: #1e293b !important;
            color: #f1f5f9;
        }
        body.admin-dark .stat-card,
        body.admin-dark .card,
        body.admin-dark .modal-content {
            background: rgba(15, 23, 42, .86) !important;
            border-color: #1e293b !important;
            color: #f1f5f9 !important;
        }
        body.admin-dark .ai-aurora-inner {
            background: linear-gradient(135deg, rgba(11,19,37,.96), rgba(15,23,42,.92));
            color: #f1f5f9;
        }
        body.admin-dark .ai-signal-box {
            background: rgba(255, 255, 255, .03);
            border-color: rgba(148, 163, 184, .18);
        }
        body.admin-dark .table {
            --bs-table-bg: transparent;
            --bs-table-color: #e2e8f0;
            --bs-table-hover-bg: rgba(99, 102, 241, .1);
            --bs-table-border-color: #1e293b;
        }
        body.admin-dark .table-light {
            --bs-table-bg: rgba(30, 41, 59, .75);
            --bs-table-color: #cbd5e1;
        }
        body.admin-dark .list-group-item {
            background: transparent;
            color: #e2e8f0;
            border-color: #1e293b;
        }
        body.admin-dark .text-muted { color: #94a3b8 !important; }
        body.admin-dark .form-control,
        body.admin-dark .form-select {
            background-color: #0b1325;
            border-color: #334155;
            color: #f1f5f9;
        }
        body.admin-dark .admin-footer {
            background: transparent;
            border-top-color: #1e293b !important;
            color: #64748b;
        }

        .sidebar .nav-link.active {
            color: #fff;
            border-color: rgba(255, 255, 255, .13);
            background: linear-gradient(105deg, rgba(107, 101, 238, .34), rgba(72, 81, 166, .2));
            box-shadow: inset 3px 0 #8e88ff, 0 8px 20px rgba(7, 12, 27, .16);
        }

        .sidebar .nav-link.active i { color: #b7b3ff; }
        .sidebar-account { padding: 15px; border-top: 1px solid rgba(255,255,255,.09); }
        .sidebar-user { min-width: 0; }
        .sidebar-avatar {
            width: 36px;
            height: 36px;
            display: grid;
            place-items: center;
            flex: 0 0 36px;
            border-radius: 13px;
            color: #d7d4ff;
            background: rgba(125, 119, 239, .2);
            font-weight: 800;
        }
        .sidebar-user-name { overflow: hidden; color: #f3f5fb; font-size: .8rem; text-overflow: ellipsis; white-space: nowrap; }
        .sidebar-user-role { color: #8995ad; font-size: .68rem; }

        .main-wrapper {
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            margin-left: 272px;
        }

        .top-header {
            position: sticky;
            top: 0;
            z-index: 900;
            min-height: 76px;
            padding: 12px clamp(18px, 3vw, 38px);
            border-bottom: 1px solid rgba(226, 231, 241, .82);
            background: rgba(255, 255, 255, .86);
            backdrop-filter: blur(18px);
            -webkit-backdrop-filter: blur(18px);
        }

        .top-header h5 {
            color: var(--admin-ink) !important;
            font-size: 1.06rem;
            letter-spacing: -.025em;
        }

        .admin-main {
            width: 100%;
            max-width: 1680px;
            margin-inline: auto;
            padding: clamp(18px, 2.4vw, 34px) clamp(16px, 3vw, 38px) !important;
        }

        .stat-card,
        .admin-main .card {
            overflow: hidden;
            border: 1px solid rgba(231, 235, 243, .9);
            border-radius: var(--admin-radius);
            background: rgba(255, 255, 255, .96);
            box-shadow: var(--admin-shadow);
        }

        .stat-card { transition: transform .22s ease, box-shadow .22s ease; }
        .stat-card:hover { transform: translateY(-3px); box-shadow: 0 20px 46px rgba(28, 38, 68, .11); }
        .stat-card h3, .stat-card h4 { letter-spacing: -.04em; color: var(--admin-ink); }
        .stat-card .border-start { border-left-color: var(--admin-primary) !important; }
        .stat-card .text-primary { color: var(--admin-primary) !important; }

        .admin-main .card h5,
        .admin-main .card h6 { color: var(--admin-ink); letter-spacing: -.02em; }
        .admin-main .card .card-header { border-bottom-color: var(--admin-border); background: #fff; }
        .admin-main .table { --bs-table-bg: transparent; --bs-table-hover-bg: #f7f8fd; color: #354158; }
        .admin-main .table thead th {
            padding-top: 13px;
            padding-bottom: 13px;
            border-bottom: 1px solid var(--admin-border);
            background: #f8f9fc;
            color: #7a8499;
            font-size: .69rem;
            font-weight: 800;
            letter-spacing: .07em;
            text-transform: uppercase;
            white-space: nowrap;
        }
        .admin-main .table td { border-color: #edf0f5; }
        .admin-main .list-group-item { border-color: #edf0f5; background: transparent; }

        .btn {
            border-radius: 11px;
            font-weight: 650;
            transition: transform .18s ease, box-shadow .18s ease, background-color .18s ease;
        }
        .btn:hover { transform: translateY(-1px); }
        .btn-primary {
            border-color: var(--admin-primary);
            background: linear-gradient(135deg, #716af0, #5752d8);
            box-shadow: 0 7px 16px rgba(93, 85, 220, .2);
        }
        .btn-primary:hover { border-color: var(--admin-primary-deep); background: var(--admin-primary-deep); box-shadow: 0 9px 20px rgba(93, 85, 220, .25); }
        .btn-outline-primary { --bs-btn-color: var(--admin-primary); --bs-btn-border-color: #d7d5fb; --bs-btn-hover-bg: var(--admin-primary); --bs-btn-hover-border-color: var(--admin-primary); }

        .form-control, .form-select {
            min-height: 43px;
            border-color: #e2e6ef;
            border-radius: 11px;
            color: var(--admin-ink);
            background-color: #fff;
        }
        .form-control:focus, .form-select:focus {
            border-color: #9c97f4;
            box-shadow: 0 0 0 .22rem rgba(98, 89, 232, .12);
        }
        .input-group-text { border-color: #e2e6ef; border-radius: 11px; background: #f8f9fc; color: #69758d; }

        .badge { border-radius: 999px; padding: .45em .72em; font-weight: 700; }
        .alert { border: 0; border-radius: 14px; box-shadow: 0 8px 22px rgba(28,38,68,.05); }
        .top-header .btn-group .btn { font-size: .76rem; }
        .profile-meta { line-height: 1.2; }

        .admin-footer {
            border-color: var(--admin-border) !important;
            background: rgba(255,255,255,.72) !important;
            color: #8993a6 !important;
        }

        .sidebar-backdrop { display: none; }
        .sidebar-toggle, .sidebar-close { display: none; }

        @keyframes adminGlow {
            from { transform: translate3d(-4px, -8px, 0) scale(.96); opacity: .7; }
            to { transform: translate3d(20px, 14px, 0) scale(1.08); opacity: 1; }
        }

        @media (max-width: 991.98px) {
            .sidebar {
                width: min(84vw, 310px);
                min-height: 100dvh;
                transform: translateX(-105%);
                transition: transform .28s cubic-bezier(.2,.8,.2,1);
            }
            .sidebar.is-open { transform: translateX(0); }
            .sidebar-close, .sidebar-toggle { display: inline-flex; }
            .sidebar-backdrop {
                position: fixed;
                inset: 0;
                z-index: 1030;
                background: rgba(10, 16, 30, .46);
                opacity: 0;
                transition: opacity .2s ease;
            }
            .sidebar-backdrop.show { display: block; opacity: 1; }
            .main-wrapper { margin-left: 0; }
            .top-header { min-height: 68px; }
        }

        @media (max-width: 575.98px) {
            .top-header { padding: 10px 14px; }
            .top-header h5 { max-width: 48vw; font-size: .92rem; }
            .top-header .btn-group .btn { padding: .35rem .48rem; font-size: .68rem; }
            .profile-meta { display: none; }
            .admin-main { padding: 16px 12px 26px !important; }
            .admin-main .card { border-radius: 16px; }
            .stat-card { border-radius: 16px; }
            .table { font-size: .78rem; }
        }

        @media (prefers-reduced-motion: reduce) {
            *, *::before, *::after { scroll-behavior: auto !important; animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
        }
    </style>
</head>
<body>
    <div class="sidebar-backdrop" id="sidebarBackdrop" data-sidebar-close></div>
    <div class="sidebar d-flex flex-column justify-content-between" id="adminSidebar">
        <div>
            <div class="brand-lockup d-flex align-items-center gap-3">
                <span class="brand-mark"><i class="bi bi-wallet2"></i></span>
                <div>
                    <div class="brand-name fw-bold">SmartExpense</div>
                    <small class="brand-caption">FINANCE CONTROL CENTER</small>
                </div>
                <button type="button" class="sidebar-close btn btn-sm btn-link text-white ms-auto p-1" data-sidebar-close aria-label="Đóng menu">
                    <i class="bi bi-x-lg"></i>
                </button>
            </div>

            <nav class="nav flex-column mt-2">
                <div class="nav-section-label">Không gian quản trị</div>
                <a class="nav-link {{ request()->routeIs('admin.dashboard') ? 'active' : '' }}" href="{{ route('admin.dashboard') }}">
                    <i class="bi bi-grid-1x2"></i> Tổng quan
                </a>
                <a class="nav-link {{ request()->routeIs('admin.users.*') ? 'active' : '' }}" href="{{ route('admin.users.index') }}">
                    <i class="bi bi-people"></i> Người dùng
                </a>
                <a class="nav-link {{ request()->routeIs('admin.transactions.*') ? 'active' : '' }}" href="{{ route('admin.transactions.index') }}">
                    <i class="bi bi-arrow-left-right"></i> Giao dịch
                </a>
                <a class="nav-link {{ request()->routeIs('admin.categories.*') ? 'active' : '' }}" href="{{ route('admin.categories.index') }}">
                    <i class="bi bi-tags"></i> Danh mục
                </a>
                <a class="nav-link {{ request()->routeIs('admin.currencies.*') ? 'active' : '' }}" href="{{ route('admin.currencies.index') }}">
                    <i class="bi bi-currency-exchange"></i> Tiền tệ
                </a>
                <a class="nav-link {{ request()->routeIs('admin.exchange-rates.*') ? 'active' : '' }}" href="{{ route('admin.exchange-rates.index') }}">
                    <i class="bi bi-graph-up-arrow"></i> Tỷ giá
                </a>
                <a class="nav-link {{ request()->routeIs('admin.statistics.*') ? 'active' : '' }}" href="{{ route('admin.statistics.index') }}">
                    <i class="bi bi-pie-chart"></i> Thống kê
                </a>
                <a class="nav-link {{ request()->routeIs('admin.logs.*') ? 'active' : '' }}" href="{{ route('admin.logs.index') }}">
                    <i class="bi bi-journal-text"></i> Nhật ký hoạt động
                </a>
                <a class="nav-link {{ request()->routeIs('admin.settings.*') ? 'active' : '' }}" href="{{ route('admin.settings.index') }}">
                    <i class="bi bi-sliders2"></i> Cài đặt
                </a>
            </nav>
        </div>

        <div class="sidebar-account">
            <div class="d-flex align-items-center gap-2 mb-3">
                <div class="sidebar-avatar">{{ mb_strtoupper(mb_substr(auth()->user()->full_name ?? 'A', 0, 1)) }}</div>
                <div class="sidebar-user">
                    <div class="sidebar-user-name">{{ auth()->user()->full_name ?? 'Admin' }}</div>
                    <div class="sidebar-user-role">Quản trị viên</div>
                </div>
            </div>
            <form action="{{ route('admin.logout') }}" method="POST">
                @csrf
                <button type="submit" class="btn btn-outline-light w-100 btn-sm py-2">
                    <i class="bi bi-box-arrow-right me-2"></i>Đăng xuất
                </button>
            </form>
        </div>
    </div>

    <div class="main-wrapper">
        <header class="top-header d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div class="d-flex align-items-center gap-3">
                <button type="button" class="sidebar-toggle btn btn-light border-0 shadow-sm" id="sidebarToggle" aria-label="Mở menu" aria-controls="adminSidebar" aria-expanded="false">
                    <i class="bi bi-list fs-5"></i>
                </button>
                <h5 class="mb-0 fw-bold">@yield('page_header', 'Bảng điều khiển Quản trị')</h5>
            </div>

            <div class="d-flex align-items-center gap-2 gap-md-3 flex-wrap">
                <span class="live-sync-pill d-none d-md-inline-flex" title="Đồng bộ dữ liệu thời gian thực với MySQL & AI">
                    <span class="live-pulse-dot"></span>
                    MySQL Live • AI
                </span>

                <button type="button" id="adminThemeToggle" class="btn btn-sm btn-outline-secondary rounded-pill px-3" title="Chuyển chế độ Sáng / Tối 2026">
                    <i class="bi bi-moon-stars-fill" id="adminThemeIcon"></i>
                </button>

                <div class="btn-group btn-group-sm" role="group" aria-label="Language switcher">
                    <a href="{{ route('admin.locale', 'vi') }}" class="btn {{ app()->getLocale() === 'vi' ? 'btn-primary' : 'btn-outline-primary' }}">
                        🇻🇳 Tiếng Việt
                    </a>
                    <a href="{{ route('admin.locale', 'en') }}" class="btn {{ app()->getLocale() === 'en' ? 'btn-primary' : 'btn-outline-primary' }}">
                        🇬🇧 English
                    </a>
                </div>

                <div class="profile-meta text-end">
                    <div class="fw-semibold small">{{ auth()->user()->full_name ?? 'Admin' }}</div>
                    <span class="badge bg-primary-subtle text-primary">Quản trị viên</span>
                </div>
            </div>
        </header>

        <main class="admin-main flex-grow-1">
            @if(session('success'))
                <div class="alert alert-success alert-dismissible fade show" role="alert">
                    <i class="bi bi-check-circle-fill me-2"></i>{{ session('success') }}
                    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
                </div>
            @endif

            @if(session('error'))
                <div class="alert alert-danger alert-dismissible fade show" role="alert">
                    <i class="bi bi-exclamation-triangle-fill me-2"></i>{{ session('error') }}
                    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
                </div>
            @endif

            @if($errors->any())
                <div class="alert alert-danger">
                    <ul class="mb-0">
                        @foreach($errors->all() as $err)
                            <li>{{ $err }}</li>
                        @endforeach
                    </ul>
                </div>
            @endif

            @yield('content')
        </main>

        <footer class="admin-footer border-top py-3 px-4 text-center small">
            Đồ án Ứng dụng Quản lý Chi tiêu Cá nhân Thông minh - Sinh viên: Trần Trí Dũng (2124110076)
        </footer>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.3/dist/chart.umd.min.js"></script>
    <script>
        (() => {
            const sidebar = document.querySelector('.sidebar');
            const toggle = document.getElementById('sidebarToggle');
            const backdrop = document.getElementById('sidebarBackdrop');
            if (!sidebar || !toggle || !backdrop) return;

            const setOpen = (isOpen) => {
                sidebar.classList.toggle('is-open', isOpen);
                backdrop.classList.toggle('show', isOpen);
                toggle.setAttribute('aria-expanded', String(isOpen));
                document.body.classList.toggle('overflow-hidden', isOpen);
            };

            toggle.addEventListener('click', () => setOpen(!sidebar.classList.contains('is-open')));
            backdrop.addEventListener('click', () => setOpen(false));
            sidebar.querySelectorAll('.nav-link').forEach((link) => link.addEventListener('click', () => setOpen(false)));
            document.addEventListener('keydown', (event) => {
                if (event.key === 'Escape') setOpen(false);
            });

            // 2026 Admin Dark/Light Theme Toggle
            const themeBtn = document.getElementById('adminThemeToggle');
            const themeIcon = document.getElementById('adminThemeIcon');
            const applyTheme = (mode) => {
                const isDark = mode === 'dark';
                document.body.classList.toggle('admin-dark', isDark);
                if (themeIcon) {
                    themeIcon.className = isDark ? 'bi bi-sun-fill text-warning' : 'bi bi-moon-stars-fill';
                }
            };
            const savedTheme = localStorage.getItem('smart_expense_admin_theme') || 'light';
            applyTheme(savedTheme);
            if (themeBtn) {
                themeBtn.addEventListener('click', () => {
                    const next = document.body.classList.contains('admin-dark') ? 'light' : 'dark';
                    localStorage.setItem('smart_expense_admin_theme', next);
                    applyTheme(next);
                });
            }
        })();
    </script>
    @stack('scripts')
</body>
</html>