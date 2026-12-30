<!DOCTYPE html>
<html lang="{{ app()->getLocale() }}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="theme-color" content="#111a31">
    <title>Đăng nhập Quản trị viên - SmartExpense</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet">
    <style>
        :root {
            --login-ink: #17213a;
            --login-muted: #78839a;
            --login-primary: #6259e8;
            --login-mint: #43d5b2;
        }

        * { box-sizing: border-box; }

        body {
            min-height: 100vh;
            min-height: 100dvh;
            display: grid;
            place-items: center;
            overflow-x: hidden;
            padding: 28px;
            color: var(--login-ink);
            background:
                radial-gradient(ellipse at 12% 18%, rgba(84, 100, 222, .31), transparent 34rem),
                radial-gradient(ellipse at 88% 82%, rgba(32, 176, 154, .17), transparent 30rem),
                #0c1427;
            font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
            -webkit-font-smoothing: antialiased;
        }

        body::before {
            content: "";
            position: fixed;
            inset: 0;
            pointer-events: none;
            opacity: .16;
            background-image: linear-gradient(rgba(255,255,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.08) 1px, transparent 1px);
            background-size: 46px 46px;
            mask-image: linear-gradient(135deg, #000, transparent 72%);
        }

        .login-shell {
            position: relative;
            z-index: 1;
            display: grid;
            grid-template-columns: minmax(0, 1fr) minmax(390px, .84fr);
            width: min(1120px, 100%);
            min-height: 650px;
            overflow: hidden;
            border: 1px solid rgba(255,255,255,.14);
            border-radius: 30px;
            background: rgba(255,255,255,.97);
            box-shadow: 0 34px 100px rgba(0,0,0,.36), 0 0 90px rgba(100,91,232,.12);
            animation: panelRise .65s cubic-bezier(.2,.8,.2,1) both;
        }

        .login-showcase {
            position: relative;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            min-width: 0;
            overflow: hidden;
            padding: clamp(32px, 5vw, 62px);
            color: #fff;
            background:
                radial-gradient(circle at 75% 45%, rgba(93,92,224,.29), transparent 18rem),
                linear-gradient(145deg, #182544 0%, #111a31 55%, #172a43 100%);
        }

        .login-showcase::before,
        .login-showcase::after {
            content: "";
            position: absolute;
            width: 340px;
            height: 340px;
            pointer-events: none;
            border: 1px solid rgba(164,171,255,.14);
            border-radius: 50%;
            animation: orbit 18s linear infinite;
        }

        .login-showcase::before { top: 24%; right: -120px; }
        .login-showcase::after { top: 32%; right: -78px; width: 255px; height: 255px; animation-direction: reverse; animation-duration: 25s; }

        .login-brand,
        .login-story,
        .login-footer { position: relative; z-index: 2; }

        .login-brand { display: flex; align-items: center; gap: 13px; }
        .login-brand-mark {
            width: 46px;
            height: 46px;
            display: grid;
            place-items: center;
            border: 1px solid rgba(255,255,255,.24);
            border-radius: 16px;
            background: linear-gradient(145deg, #827af5, #524ed1);
            box-shadow: 0 10px 24px rgba(92,81,224,.35);
            font-size: 1.28rem;
        }
        .login-brand-name { font-size: 1.06rem; font-weight: 800; letter-spacing: -.03em; }
        .login-brand-caption { color: #9da9c0; font-size: .67rem; letter-spacing: .13em; }

        .login-art {
            position: absolute;
            top: 50%;
            left: 50%;
            width: min(78%, 430px);
            transform: translate(-43%, -54%);
            filter: drop-shadow(0 26px 35px rgba(2,8,25,.32));
            animation: artFloat 7s ease-in-out infinite;
        }
        .login-art svg { display: block; width: 100%; height: auto; overflow: visible; }

        .login-story { max-width: 470px; margin-top: auto; padding-top: 290px; }
        .login-eyebrow {
            display: inline-flex;
            align-items: center;
            gap: 9px;
            margin-bottom: 15px;
            color: #b6b5ff;
            font-size: .69rem;
            font-weight: 800;
            letter-spacing: .15em;
        }
        .login-eyebrow::before {
            content: "";
            width: 7px;
            height: 7px;
            border-radius: 50%;
            background: var(--login-mint);
            box-shadow: 0 0 14px rgba(67,213,178,.8);
        }
        .login-story h1 { margin: 0; font-size: clamp(2rem, 3.2vw, 3rem); font-weight: 750; line-height: 1.13; letter-spacing: -.055em; }
        .login-story p { max-width: 400px; margin: 17px 0 0; color: #aab5ca; font-size: .94rem; line-height: 1.75; }
        .login-footer { margin-top: 32px; color: #7f8ca6; font-size: .72rem; }

        .login-form-panel {
            display: flex;
            align-items: center;
            justify-content: center;
            padding: clamp(28px, 5vw, 62px);
            background:
                radial-gradient(circle at 95% 4%, rgba(98,89,232,.07), transparent 17rem),
                #fff;
        }

        .login-form { width: 100%; max-width: 390px; }
        .login-mobile-brand { display: none; }
        .login-heading { margin-bottom: 30px; }
        .login-icon {
            width: 54px;
            height: 54px;
            display: grid;
            place-items: center;
            margin-bottom: 22px;
            border: 1px solid #e8e7ff;
            border-radius: 18px;
            color: var(--login-primary);
            background: linear-gradient(145deg, #f1f0ff, #fff);
            box-shadow: 0 10px 24px rgba(93,85,220,.1);
            font-size: 1.35rem;
        }
        .login-heading h2 { margin: 0; color: var(--login-ink); font-size: 1.85rem; font-weight: 780; letter-spacing: -.045em; }
        .login-heading p { margin: 9px 0 0; color: var(--login-muted); font-size: .9rem; line-height: 1.6; }
        .login-form .form-label { margin-bottom: 8px; color: #34405a; font-size: .82rem; font-weight: 700; }
        .login-form .input-group { overflow: hidden; border: 1px solid #e4e8f0; border-radius: 13px; background: #fff; transition: border-color .2s ease, box-shadow .2s ease; }
        .login-form .input-group:focus-within { border-color: #928cf0; box-shadow: 0 0 0 4px rgba(98,89,232,.11); }
        .login-form .input-group-text { min-width: 47px; justify-content: center; border: 0; border-right: 1px solid #edf0f5; border-radius: 0; color: #8792a8; background: #f9faff; }
        .login-form .form-control { min-height: 48px; border: 0; border-radius: 0; color: #222d45; box-shadow: none !important; }
        .login-form .form-control:focus { background: #fff; }
        .login-form .form-check-input { border-color: #cbd2e0; }
        .login-form .form-check-input:checked { border-color: var(--login-primary); background-color: var(--login-primary); }
        .login-form .form-check-label { color: #66728a; font-size: .79rem; }
        .login-submit {
            min-height: 50px;
            margin-top: 9px;
            border: 0;
            border-radius: 13px;
            color: #fff;
            background: linear-gradient(110deg, #716af0, #5752d8);
            box-shadow: 0 11px 22px rgba(93,85,220,.23);
            font-weight: 750;
            transition: transform .18s ease, box-shadow .18s ease;
        }
        .login-submit:hover { transform: translateY(-2px); color: #fff; box-shadow: 0 15px 26px rgba(93,85,220,.3); }
        .login-demo-note {
            margin-top: 18px;
            padding: 12px 14px;
            border: 1px solid #eaebf6;
            border-radius: 12px;
            color: #7a849a;
            background: #f8f9fd;
            font-size: .72rem;
            line-height: 1.55;
        }
        .login-demo-note i { margin-right: 6px; color: var(--login-primary); }
        .login-demo-note code { color: #534bc9; font-weight: 700; }

        @keyframes panelRise { from { opacity: 0; transform: translateY(14px) scale(.99); } to { opacity: 1; transform: translateY(0) scale(1); } }
        @keyframes artFloat { 0%,100% { transform: translate(-43%, -54%) translateY(0); } 50% { transform: translate(-43%, -54%) translateY(-10px); } }
        @keyframes orbit { to { transform: rotate(360deg); } }

        @media (max-width: 900px) {
            .login-shell { grid-template-columns: minmax(0, .88fr) minmax(360px, 1fr); min-height: 600px; }
            .login-showcase { padding: 34px; }
            .login-story { padding-top: 240px; }
            .login-story h1 { font-size: 2.15rem; }
            .login-form-panel { padding: 36px; }
        }

        @media (max-width: 767.98px) {
            body { padding: 14px; }
            .login-shell { display: block; width: min(480px, 100%); min-height: 0; border-radius: 24px; }
            .login-showcase { display: none; }
            .login-form-panel { min-height: min(680px, calc(100dvh - 28px)); padding: clamp(26px, 8vw, 42px); border-radius: 24px; }
            .login-mobile-brand { display: flex; align-items: center; gap: 11px; margin-bottom: 42px; }
            .login-mobile-brand .login-brand-mark { width: 40px; height: 40px; border-radius: 14px; }
            .login-mobile-brand .login-brand-name { color: #202b45; }
            .login-mobile-brand .login-brand-caption { color: #8792a8; }
            .login-heading { margin-bottom: 25px; }
            .login-icon { width: 48px; height: 48px; margin-bottom: 17px; border-radius: 16px; }
            .login-heading h2 { font-size: 1.6rem; }
        }

        @media (max-width: 380px) {
            body { padding: 9px; }
            .login-form-panel { min-height: calc(100dvh - 18px); padding: 24px 20px; }
            .login-mobile-brand { margin-bottom: 30px; }
        }

        @media (prefers-reduced-motion: reduce) {
            *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
        }
    </style>
</head>
<body>
    <main class="login-shell">
        <section class="login-showcase" aria-label="SmartExpense Admin">
            <div class="login-brand">
                <span class="login-brand-mark"><i class="bi bi-wallet2"></i></span>
                <div>
                    <div class="login-brand-name">SmartExpense</div>
                    <div class="login-brand-caption">FINANCE CONTROL CENTER</div>
                </div>
            </div>

            <div class="login-art" aria-hidden="true">
                <svg viewBox="0 0 440 330" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                        <linearGradient id="glassCard" x1="88" y1="66" x2="351" y2="277" gradientUnits="userSpaceOnUse">
                            <stop stop-color="#6574D8" stop-opacity=".9"/>
                            <stop offset="1" stop-color="#26385F" stop-opacity=".92"/>
                        </linearGradient>
                        <linearGradient id="mintBar" x1="0" y1="0" x2="0" y2="1">
                            <stop stop-color="#7AE8CD"/>
                            <stop offset="1" stop-color="#31B99C"/>
                        </linearGradient>
                    </defs>
                    <circle cx="221" cy="164" r="141" fill="#6F72E8" fill-opacity=".08"/>
                    <circle cx="221" cy="164" r="112" stroke="#A8B5FF" stroke-opacity=".16"/>
                    <circle cx="355" cy="73" r="7" fill="#70E3C6"/>
                    <circle cx="82" cy="245" r="5" fill="#B5B4FF"/>
                    <rect x="78" y="71" width="270" height="186" rx="26" fill="#070D1A" fill-opacity=".18" transform="rotate(-5 78 71)"/>
                    <rect x="84" y="57" width="270" height="186" rx="26" fill="url(#glassCard)" stroke="#AEB9F6" stroke-opacity=".32"/>
                    <rect x="108" y="82" width="58" height="9" rx="4.5" fill="#D9DEFF" fill-opacity=".86"/>
                    <rect x="108" y="101" width="92" height="6" rx="3" fill="#D9DEFF" fill-opacity=".38"/>
                    <rect x="108" y="130" width="43" height="81" rx="10" fill="#FFFFFF" fill-opacity=".09"/>
                    <rect x="161" y="151" width="43" height="60" rx="10" fill="#FFFFFF" fill-opacity=".14"/>
                    <rect x="214" y="117" width="43" height="94" rx="10" fill="url(#mintBar)"/>
                    <rect x="267" y="94" width="43" height="117" rx="10" fill="#FFFFFF" fill-opacity=".88"/>
                    <path d="M108 121C141 139 162 122 185 128C210 135 220 107 245 105C268 103 285 91 316 77" stroke="#9EF1D9" stroke-width="4" stroke-linecap="round"/>
                    <circle cx="316" cy="77" r="7" fill="#9EF1D9"/>
                    <rect x="282" y="220" width="102" height="70" rx="20" fill="#FCFDFE"/>
                    <circle cx="313" cy="255" r="16" fill="#6259E8" fill-opacity=".12"/>
                    <path d="M306 256L311 261L321 249" stroke="#6259E8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
                    <rect x="337" y="247" width="29" height="6" rx="3" fill="#DCE2EF"/>
                    <rect x="337" y="259" width="20" height="5" rx="2.5" fill="#E8EBF2"/>
                </svg>
            </div>

            <div class="login-story">
                <div class="login-eyebrow">SMART FINANCE, CLEAR DECISIONS</div>
                <h1>Quản trị tài chính.<br>Rõ ràng từng quyết định.</h1>
                <p>Theo dõi hoạt động, dữ liệu và vận hành hệ thống trong một không gian quản trị tập trung.</p>
            </div>
            <div class="login-footer">Bảo mật phiên đăng nhập · SmartExpense Admin</div>
        </section>

        <section class="login-form-panel">
            <div class="login-form">
                <div class="login-mobile-brand">
                    <span class="login-brand-mark"><i class="bi bi-wallet2"></i></span>
                    <div>
                        <div class="login-brand-name">SmartExpense</div>
                        <div class="login-brand-caption">FINANCE CONTROL CENTER</div>
                    </div>
                </div>

                <div class="login-heading">
                    <div class="login-icon"><i class="bi bi-shield-lock"></i></div>
                    <h2>Chào mừng trở lại</h2>
                    <p>Đăng nhập để tiếp tục quản lý hệ thống SmartExpense.</p>
                </div>

                @if($errors->any())
                    <div class="alert alert-danger py-2 small" role="alert">
                        <i class="bi bi-exclamation-circle me-1"></i>{{ $errors->first() }}
                    </div>
                @endif

                <form action="{{ route('admin.login.submit') }}" method="POST">
                    @csrf
                    <div class="mb-3">
                        <label for="username" class="form-label">Tên đăng nhập Quản trị viên</label>
                        <div class="input-group">
                            <span class="input-group-text"><i class="bi bi-person"></i></span>
                            <input id="username" type="text" name="username" class="form-control" value="{{ old('username', 'admin') }}" autocomplete="username" required autofocus>
                        </div>
                    </div>

                    <div class="mb-3">
                        <label for="password" class="form-label">Mật khẩu</label>
                        <div class="input-group">
                            <span class="input-group-text"><i class="bi bi-key"></i></span>
                            <input id="password" type="password" name="password" class="form-control" value="Admin@123456" autocomplete="current-password" required>
                        </div>
                    </div>

                    <div class="form-check mb-3">
                        <input class="form-check-input" type="checkbox" name="remember" id="remember">
                        <label class="form-check-label" for="remember">Ghi nhớ phiên đăng nhập</label>
                    </div>

                    <button type="submit" class="btn login-submit w-100">
                        <i class="bi bi-box-arrow-in-right me-2"></i>Đăng nhập hệ thống
                    </button>
                </form>

                <div class="login-demo-note">
                    <i class="bi bi-info-circle"></i>
                    <span>Tài khoản Admin mẫu: <code>admin</code> / <code>Admin@123456</code></span>
                </div>
            </div>
        </section>
    </main>
</body>
</html>
