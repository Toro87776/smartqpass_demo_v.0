/**
 * SmartQPass 共用 UI Shell（手機優先 360px–440px）
 * ------------------------------------------------------------
 * 1. 響應式版面與斷點微調已統一整合至 css/common.css。
 * 2. 統一沿用 index.html 的 4 入口底部 Tabbar 外觀、圓角與陰影：
 *    首頁 (index.html) / 掃碼 (scanner.html) / 整理券 (all_my_tickets.html) / 帳戶 (my_account.html)
 */

function mountLandscapeGuard() {
  if (document.getElementById('smartq-landscape-guard')) return;

  const overlay = document.createElement('div');
  overlay.id = 'smartq-landscape-guard';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'smartq-landscape-title');
  overlay.innerHTML = `
    <svg class="smartq-rotate-icon" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect x="20" y="8" width="24" height="48" rx="4" stroke="currentColor" stroke-width="3" />
      <line x1="28" y1="13" x2="36" y2="13" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
      <circle cx="32" cy="49" r="2" fill="currentColor" />
    </svg>
    <h2 id="smartq-landscape-title" class="smartq-landscape-title">建議使用直式瀏覽</h2>
    <p class="smartq-landscape-desc">為確保掃碼與操作流暢，請將手機轉為直向使用</p>
    <button type="button" class="smartq-landscape-dismiss">仍要橫向繼續</button>
  `;

  overlay.querySelector('.smartq-landscape-dismiss').addEventListener('click', () => {
    document.documentElement.dataset.landscapeDismissed = 'true';
  });

  if (typeof window.matchMedia === 'function') {
    const portraitQuery = window.matchMedia('(orientation: portrait)');
    const handleOrientation = (e) => {
      if (e.matches) {
        delete document.documentElement.dataset.landscapeDismissed;
      }
    };
    if (typeof portraitQuery.addEventListener === 'function') {
      portraitQuery.addEventListener('change', handleOrientation);
    } else if (typeof portraitQuery.addListener === 'function') {
      portraitQuery.addListener(handleOrientation);
    }
  }

  document.body.appendChild(overlay);
}

/**
 * 掛載共用殼層行為（橫屏偵測提示遮罩）；響應式樣式由 css/common.css 統一提供。
 */
export function applyResponsiveShellStyles() {
  if (document.body) {
    mountLandscapeGuard();
  } else {
    document.addEventListener('DOMContentLoaded', mountLandscapeGuard, { once: true });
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
  const el = document.getElementById(containerId);
  if (!el) return;

  if (el._bannerTimer) {
    clearInterval(el._bannerTimer);
    el._bannerTimer = null;
  }

  const slides = [
    { bg: 'bg-gradient-to-r from-[#0A5BC6] to-[#3DADFF]', label: '廠商廣告Banner區' },
    { bg: 'bg-gradient-to-r from-[#7C3AED] to-[#A855F7]', label: '廠商廣告Banner區' },
    { bg: 'bg-gradient-to-r from-[#0D7A43] to-[#10B981]', label: '廠商廣告Banner區' }
  ];
  const trackSlides = [...slides, slides[0]];

  el.innerHTML = `
    <div class="relative h-full overflow-hidden rounded-xl border border-outline-variant shadow-sm" role="region" aria-label="廠商廣告Banner區">
      <div data-banner-track class="flex h-full transition-transform duration-500 ease-out">
        ${trackSlides
          .map(
            (slide, idx) => `
          <div class="w-full h-full shrink-0 ${slide.bg} text-white px-gutter-lg flex items-center justify-center" data-banner-slide="${idx}">
            <span class="font-title text-title-md tracking-wide">${slide.label}</span>
          </div>
        `
          )
          .join('')}
      </div>
      <div class="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1.5" role="tablist" aria-label="廣告輪播頁數">
        ${slides
          .map(
            (_, idx) => `
          <button type="button" data-banner-dot="${idx}" aria-label="第 ${idx + 1} 張廣告" class="h-1.5 rounded-full transition-all ${idx === 0 ? 'w-4 bg-white' : 'w-1.5 bg-white/50'}"></button>
        `
          )
          .join('')}
      </div>
    </div>
  `;

  const track = el.querySelector('[data-banner-track]');
  const dots = Array.from(el.querySelectorAll('[data-banner-dot]'));
  let current = 0;

  const updateDots = (index) => {
    const activeDot = ((index % slides.length) + slides.length) % slides.length;
    dots.forEach((dot, i) => {
      dot.className = `h-1.5 rounded-full transition-all ${i === activeDot ? 'w-4 bg-white' : 'w-1.5 bg-white/50'}`;
    });
  };

  const snapToZero = () => {
    track.classList.remove('transition-transform', 'duration-500', 'ease-out');
    current = 0;
    track.style.transform = 'translateX(0%)';
    void track.offsetWidth;
    track.classList.add('transition-transform', 'duration-500', 'ease-out');
  };

  track.addEventListener('transitionend', (e) => {
    if (e.target !== track || e.propertyName !== 'transform') return;
    if (current >= slides.length) {
      snapToZero();
    }
  });

  const nextSlide = () => {
    if (current >= slides.length) {
      snapToZero();
    }
    current += 1;
    track.style.transform = `translateX(-${current * 100}%)`;
    updateDots(current);
  };

  const goTo = (index) => {
    if (current >= slides.length) {
      snapToZero();
    }
    if (index === 0 && current === slides.length - 1) {
      nextSlide();
      return;
    }
    current = index;
    track.style.transform = `translateX(-${current * 100}%)`;
    updateDots(current);
  };

  dots.forEach((dot, idx) => {
    dot.addEventListener('click', () => {
      goTo(idx);
      resetTimer();
    });
  });

  const resetTimer = () => {
    if (el._bannerTimer) clearInterval(el._bannerTimer);
    el._bannerTimer = setInterval(nextSlide, 3500);
  };

  resetTimer();
}
