/**
 * SmartQPass 共用 UI Shell
 * ------------------------------------------------------------
 * 1. 視窗寬度超過 440px 時顯示白色外背景（Demo 使用）並置中手機容器，440px 以下為全寬手機排版。
 * 2. 統一沿用 index.html 的 4 入口底部 Tabbar 外觀、圓角與陰影：
 *    首頁 (index.html) / 掃碼 (scanner.html) / 整理券 (all_my_tickets.html) / 帳戶 (my_account.html)
 */
import { isFirebaseConfigured } from './firebase-config.js';

const DEVICE_PRESETS = [
  { width: '440', label: 'iPhone 18', sub: '440px' },
  { width: '412', label: 'Android 大', sub: '412px' },
  { width: '360', label: 'Android 標準', sub: '360px' }
];
const DEVICE_STORAGE_KEY = 'smartq_device_width';

function getSavedDeviceWidth() {
  try {
    const saved = localStorage.getItem(DEVICE_STORAGE_KEY);
    if (DEVICE_PRESETS.some((p) => p.width === saved)) return saved;
  } catch {
    // ignore storage errors
  }
  return '440';
}

function setActiveDeviceWidth(width) {
  const valid = DEVICE_PRESETS.some((p) => p.width === width) ? width : '440';
  document.documentElement.dataset.deviceWidth = valid;
  document.documentElement.style.setProperty('--smartq-phone-width', `${valid}px`);
  try {
    localStorage.setItem(DEVICE_STORAGE_KEY, valid);
  } catch {
    // ignore storage errors
  }
  const switcher = document.getElementById('smartq-device-switcher');
  if (switcher) {
    switcher.querySelectorAll('button[data-width]').forEach((btn) => {
      const isActive = btn.dataset.width === valid;
      btn.setAttribute('aria-pressed', String(isActive));
      btn.className = isActive
        ? 'px-2.5 py-1.5 rounded-full text-xs font-semibold bg-[#002A60] text-white shadow-sm transition-colors cursor-pointer whitespace-nowrap'
        : 'px-2.5 py-1.5 rounded-full text-xs font-medium text-[#002A60] hover:bg-[#EDF0FF] transition-colors cursor-pointer whitespace-nowrap';
    });
  }
}

function renderDeviceSwitcher() {
  if (document.getElementById('smartq-device-switcher')) return;
  const bar = document.createElement('div');
  bar.id = 'smartq-device-switcher';
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', '手機預覽尺寸切換');
  bar.innerHTML = DEVICE_PRESETS.map(
    (p) =>
      `<button type="button" data-width="${p.width}" aria-pressed="false">${p.label} <span style="opacity:.75">${p.sub}</span></button>`
  ).join('');

  bar.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-width]');
    if (!btn) return;
    setActiveDeviceWidth(btn.dataset.width);
  });

  document.body.appendChild(bar);
  setActiveDeviceWidth(getSavedDeviceWidth());
}

export function applyResponsiveShellStyles() {
  setActiveDeviceWidth(getSavedDeviceWidth());

  if (!document.getElementById('smartq-shell-css')) {
    const style = document.createElement('style');
    style.id = 'smartq-shell-css';
    style.textContent = `
      #smartq-device-switcher {
        display: none;
      }
      @media (min-width: 441px) {
        body {
          background-color: #333 !important;
        }
        .smartq-phone-frame,
        #app-shell {
          max-width: var(--smartq-phone-width, 440px) !important;
          box-shadow: 0 24px 64px rgba(0, 0, 0, 0.45);
          border-left: none !important;
          border-right: none !important;
          transition: max-width 200ms ease;
        }
        #app-tabbar {
          max-width: calc(var(--smartq-phone-width, 440px) - 32px) !important;
          transition: max-width 200ms ease;
        }
        #smartq-device-switcher {
          position: fixed;
          top: 16px;
          right: 16px;
          z-index: 9999;
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 4px;
          background: rgba(255, 255, 255, 0.94);
          backdrop-filter: blur(8px);
          border: 1px solid #E3E2E2;
          border-radius: 9999px;
          box-shadow: 0 8px 24px -4px rgba(0, 42, 96, 0.12);
          font-family: "Noto Sans TC", sans-serif;
        }
      }
      /* Android 大螢幕 (412px) 微調 */
      @media (max-width: 412px) {
        .smartq-phone-frame header p[data-design-text-token="title-md"] {
          letter-spacing: 0.18em;
          font-size: 17px;
        }
      }
      html[data-device-width="412"] .smartq-phone-frame header p[data-design-text-token="title-md"] {
        letter-spacing: 0.18em;
        font-size: 17px;
      }
      /* Android 標準 (360px) 微調 */
      @media (max-width: 360px) {
        .smartq-phone-frame.px-page-margin {
          padding-left: 16px !important;
          padding-right: 16px !important;
        }
        .smartq-phone-frame > main.px-page-margin {
          padding-left: 16px !important;
          padding-right: 16px !important;
        }
        .smartq-phone-frame > main.p-gutter-xl {
          padding: 20px !important;
        }
        .smartq-phone-frame header h1 {
          font-size: 2.5em !important;
        }
        .smartq-phone-frame header p[data-design-text-token="title-md"] {
          letter-spacing: 0.12em !important;
          font-size: 15px !important;
          padding-left: 4px !important;
          padding-right: 4px !important;
        }
        #app-tabbar {
          padding-left: 8px !important;
          padding-right: 8px !important;
        }
        #app-tabbar span[data-design-text-token="label-sm"] {
          font-size: 13px !important;
        }
      }
      html[data-device-width="360"] .smartq-phone-frame.px-page-margin {
        padding-left: 16px !important;
        padding-right: 16px !important;
      }
      html[data-device-width="360"] .smartq-phone-frame > main.px-page-margin {
        padding-left: 16px !important;
        padding-right: 16px !important;
      }
      html[data-device-width="360"] .smartq-phone-frame > main.p-gutter-xl {
        padding: 20px !important;
      }
      html[data-device-width="360"] .smartq-phone-frame header h1 {
        font-size: 2.5em !important;
      }
      html[data-device-width="360"] .smartq-phone-frame header p[data-design-text-token="title-md"] {
        letter-spacing: 0.12em !important;
        font-size: 15px !important;
        padding-left: 4px !important;
        padding-right: 4px !important;
      }
      html[data-device-width="360"] #app-tabbar {
        padding-left: 8px !important;
        padding-right: 8px !important;
      }
      html[data-device-width="360"] #app-tabbar span[data-design-text-token="label-sm"] {
        font-size: 13px !important;
      }
    `;
    document.head.appendChild(style);
  }

  if (document.body) {
    renderDeviceSwitcher();
  } else {
    document.addEventListener('DOMContentLoaded', renderDeviceSwitcher, { once: true });
  }
}

export function renderTabbar(activeKey) {
  const nav = document.getElementById('app-tabbar');
  if (!nav) return;

  const items = [
    { key: 'home', href: 'index.html', icon: 'home', label: '首頁' },
    { key: 'scan', href: 'scanner.html', icon: 'qr_code_scanner', label: '掃碼' },
    { key: 'tickets', href: 'all_my_tickets.html', icon: 'confirmation_number', label: '整理券' },
    { key: 'account', href: 'my_account.html', icon: 'person', label: '帳戶' }
  ];

  nav.setAttribute('aria-label', '主導覽列');
  nav.className =
    'fixed bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-[408px] h-[76px] bg-light-surface-container-lowest text-light-on-surface border border-outline-variant/60 rounded-full shadow-[0_8px_24px_-4px_rgba(0,42,96,0.12)] z-40 grid grid-cols-4 items-center px-3 gap-1';

  nav.innerHTML = items
    .map((item) => {
      const isActive = item.key === activeKey;
      const itemClass = isActive
        ? 'w-full flex flex-col items-center justify-center gap-1 py-1.5 rounded-full bg-nav-active-bg text-light-on-surface transition-colors duration-state-change'
        : 'w-full flex flex-col items-center justify-center gap-1 py-1.5 rounded-full text-light-on-surface-variant active:bg-nav-active-bg active:text-light-on-surface transition-colors duration-state-change';
      const iconStyle = isActive ? "style=\"font-variation-settings: 'FILL' 1;\"" : '';
      return `
        <a href="${item.href}" ${isActive ? 'aria-current="page"' : ''} class="${itemClass}">
          <span class="material-symbols-outlined text-headline-md" ${iconStyle} aria-hidden="true">${item.icon}</span>
          <span data-design-text-token="label-sm" class="font-label text-label-sm">${item.label}</span>
        </a>
      `;
    })
    .join('');
}

export function renderDemoBanner(containerId) {
  if (isFirebaseConfigured()) return;
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = `
    <div class="rounded-lg bg-tertiary-container/70 border border-outline-variant px-gutter-md py-gutter-xs flex items-center gap-gutter-xs text-on-tertiary-container">
      <span class="material-symbols-outlined text-body-md shrink-0" aria-hidden="true">info</span>
      <span class="font-body text-[13px] leading-snug">目前為<strong>本機示範模式 (Demo Adapter)</strong>，填入 <code>js/firebase-config.js</code> 後即可啟用正式雲端同步。</span>
    </div>
  `;
}
