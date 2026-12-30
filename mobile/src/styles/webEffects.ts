import { Platform } from 'react-native';

let injected = false;

/**
 * Bơm lớp CSS hiệu ứng cao cấp chuẩn xu hướng Fintech AI 2026 cho nền tảng Web:
 * - Font Inter / Plus Jakarta Sans sắc nét
 * - Hiệu ứng Glassmorphism (backdrop-filter blur + viền sáng bán trong suốt)
 * - Hiệu ứng hover nâng thẻ & ánh sáng viền mượt mà
 * - Thanh cuộn tối giản hiện đại & chuyển động cực quang (Aurora Mesh)
 */
export function injectPremiumWebStyles(): void {
  if (Platform.OS !== 'web' || injected || typeof document === 'undefined') {
    return;
  }
  injected = true;

  if (!document.getElementById('smartexpense-google-font')) {
    const link = document.createElement('link');
    link.id = 'smartexpense-google-font';
    link.rel = 'stylesheet';
    link.href =
      'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap';
    document.head.appendChild(link);
  }

  const style = document.createElement('style');
  style.id = 'smartexpense-2026-premium';
  style.textContent = `
    html, body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
    }

    input, textarea, button {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    ::-webkit-scrollbar {
      width: 7px;
      height: 7px;
    }
    ::-webkit-scrollbar-track {
      background: transparent;
    }
    ::-webkit-scrollbar-thumb {
      background: rgba(148, 163, 184, 0.28);
      border-radius: 999px;
    }
    ::-webkit-scrollbar-thumb:hover {
      background: rgba(99, 102, 241, 0.55);
    }

    @keyframes seAuroraFloat {
      0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
      50% { transform: translate3d(18px, -14px, 0) scale(1.06); }
    }

    @keyframes seShimmerSweep {
      0% { transform: translateX(-120%) skewX(-18deg); }
      100% { transform: translateX(260%) skewX(-18deg); }
    }

    @keyframes seOrbPulse {
      0%, 100% { box-shadow: 0 0 0 0 rgba(99, 102, 241, 0.55), 0 12px 32px rgba(14, 165, 233, 0.35); }
      50% { box-shadow: 0 0 0 12px rgba(99, 102, 241, 0), 0 14px 36px rgba(20, 184, 166, 0.45); }
    }

    [data-se-glass="true"] {
      backdrop-filter: blur(22px) saturate(160%);
      -webkit-backdrop-filter: blur(22px) saturate(160%);
      transition: transform 0.24s cubic-bezier(0.16, 1, 0.3, 1),
                  box-shadow 0.24s ease,
                  border-color 0.24s ease !important;
    }

    [data-se-hover="lift"]:hover {
      transform: translateY(-4px) !important;
      box-shadow: 0 22px 44px rgba(15, 23, 42, 0.28), 0 0 0 1px rgba(99, 102, 241, 0.35) !important;
    }

    [data-se-card3d="true"] {
      transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.28s ease !important;
    }
    [data-se-card3d="true"]:hover {
      transform: translateY(-6px) scale(1.015) !important;
      box-shadow: 0 24px 48px rgba(14, 165, 233, 0.28) !important;
    }

    [data-se-orb="true"] {
      animation: seOrbPulse 2.6s ease-in-out infinite;
      transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1) !important;
    }
    [data-se-orb="true"]:hover {
      transform: scale(1.08) translateY(-2px) !important;
    }
  `;
  document.head.appendChild(style);
}
