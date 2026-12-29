/**
 * Komponen UI bersama (Toast, Category Meta, Format Tanggal, Button Loading).
 */
(function () {
  function ensureToastContainer() {
    let el = document.getElementById('dh-toast-container');
    if (!el) {
      el = document.createElement('div');
      el.id = 'dh-toast-container';
      el.className = 'dh-toast-container';
      document.body.appendChild(el);
    }
    return el;
  }

  function toast(message, type) {
    const container = ensureToastContainer();
    const item = document.createElement('div');
    item.className = 'dh-toast dh-toast--' + (type || 'info');
    item.textContent = message;
    container.appendChild(item);

    setTimeout(function () {
      item.style.opacity = '0';
      item.style.transition = 'opacity 0.2s ease';
      setTimeout(function () {
        if (item.parentNode) item.parentNode.removeChild(item);
      }, 220);
    }, 3200);
  }

  const CATEGORY_MAP = {
    makanan: { icon: 'restaurant', bg: 'bg-cat-food-bg', fg: 'text-cat-food-fg' },
    'makanan & minuman': { icon: 'restaurant', bg: 'bg-cat-food-bg', fg: 'text-cat-food-fg' },
    transport: { icon: 'directions_car', bg: 'bg-cat-transport-bg', fg: 'text-cat-transport-fg' },
    transportasi: { icon: 'directions_car', bg: 'bg-cat-transport-bg', fg: 'text-cat-transport-fg' },
    belanja: { icon: 'shopping_bag', bg: 'bg-cat-shopping-bg', fg: 'text-cat-shopping-fg' },
    tagihan: { icon: 'bolt', bg: 'bg-cat-bills-bg', fg: 'text-cat-bills-fg' },
    'tagihan & utilitas': { icon: 'bolt', bg: 'bg-cat-bills-bg', fg: 'text-cat-bills-fg' },
    hiburan: { icon: 'movie', bg: 'bg-cat-entertainment-bg', fg: 'text-cat-entertainment-fg' },
    kesehatan: { icon: 'medication', bg: 'bg-cat-health-bg', fg: 'text-cat-health-fg' },
    pemasukan: { icon: 'payments', bg: 'bg-soft-mint', fg: 'text-emerald-primary' },
    'gaji / pemasukan': { icon: 'payments', bg: 'bg-soft-mint', fg: 'text-emerald-primary' },
  };

  function getCategoryMeta(category, type) {
    if (type === 'income') {
      return CATEGORY_MAP.pemasukan;
    }
    const key = String(category || '').trim().toLowerCase();
    return CATEGORY_MAP[key] || { icon: 'receipt_long', bg: 'bg-light-surface-container', fg: 'text-light-on-surface-variant' };
  }

  function formatDateIndo(ymd) {
    if (!ymd) return '';
    const today = new Date();
    const todayStr = today.toISOString().slice(0, 10);
    const yesterday = new Date(today.getTime() - 86400000).toISOString().slice(0, 10);
    if (ymd === todayStr) return 'Hari Ini';
    if (ymd === yesterday) return 'Kemarin';

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const parts = String(ymd).split('-');
    if (parts.length !== 3) return ymd;
    return parseInt(parts[2], 10) + ' ' + (months[parseInt(parts[1], 10) - 1] || parts[1]) + ' ' + parts[0];
  }

  function isBackendConfigured() {
    const url = window.DOMPET_HIJAU_CONFIG && window.DOMPET_HIJAU_CONFIG.GAS_WEB_APP_URL;
    return Boolean(url && url.indexOf('ISI_DENGAN') === -1);
  }

  window.DompetUI = {
    toast: toast,
    getCategoryMeta: getCategoryMeta,
    formatDateIndo: formatDateIndo,
    isBackendConfigured: isBackendConfigured,
  };
})();
