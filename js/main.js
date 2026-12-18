document.addEventListener('DOMContentLoaded', () => {
  const HEART_ACTIVE_SRC = 'assets/icons/heart-active.svg';
  const HEART_DEFAULT_SRC = 'assets/icons/heart-default.svg';
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2200);
  }

  // Favorite toggle buttons
  document.querySelectorAll('.favorite-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const isPressed = btn.getAttribute('aria-pressed') === 'true';
      const nextState = !isPressed;
      const boothName = btn.dataset.booth || '攤商';
      const icon = btn.querySelector('.favorite-icon');

      btn.setAttribute('aria-pressed', String(nextState));
      btn.setAttribute('aria-label', nextState ? `已收藏${boothName}` : `收藏${boothName}`);
      if (icon) {
        icon.src = nextState ? HEART_ACTIVE_SRC : HEART_DEFAULT_SRC;
      }

      showToast(nextState ? `已收藏 ${boothName}` : `已取消收藏 ${boothName}`);
    });
  });

  // Action buttons (地圖定位 / 掃碼取號 / 查看全部)
  document.querySelectorAll('[data-action]').forEach((el) => {
    el.addEventListener('click', (event) => {
      const action = el.dataset.action;
      const boothName = el.dataset.booth || '';

      if (action === 'view-all') {
        event.preventDefault();
        showToast('查看全部叫號（待串接列表頁）');
      } else if (action === 'map') {
        showToast(`開啟 ${boothName} 地圖定位（待串接導覽）`);
      } else if (action === 'scan') {
        showToast(`${boothName} 目前暫停取號`);
      }
    });
  });
});
