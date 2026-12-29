/**
 * Wrapper komunikasi API ke Google Apps Script Web App.
 */
(function () {
  const cfg = window.DOMPET_HIJAU_CONFIG || {};

  async function callApi(action, payload) {
    const url = cfg.GAS_WEB_APP_URL;
    if (!url || url.indexOf('ISI_DENGAN') !== -1) {
      throw new Error('URL Google Apps Script belum dikonfigurasi di assets/js/config.js');
    }

    const token = localStorage.getItem(cfg.STORAGE_KEYS.TOKEN) || '';
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        // Menggunakan text/plain agar tidak memicu CORS preflight OPTIONS di Google Apps Script
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({
        action: action,
        token: token,
        payload: payload || {},
      }),
    });

    if (!response.ok) {
      throw new Error('Gagal menghubungi server (' + response.status + ')');
    }

    const json = await response.json();
    if (!json.success) {
      const msg = String(json.message || 'Terjadi kesalahan pada server.');
      if (msg.indexOf('UNAUTHORIZED:') === 0 && action !== 'login') {
        localStorage.removeItem(cfg.STORAGE_KEYS.TOKEN);
        localStorage.removeItem(cfg.STORAGE_KEYS.USER);
        window.location.href = 'masuk.html';
      }
      throw new Error(msg.replace('UNAUTHORIZED: ', ''));
    }

    return json.data;
  }

  function formatRupiah(amount, withPrefix) {
    const num = Math.round(Number(amount) || 0);
    const formatted = Math.abs(num).toLocaleString('id-ID');
    const prefix = withPrefix === false ? '' : 'Rp ';
    return (num < 0 ? '-' : '') + prefix + formatted;
  }

  window.DompetApi = {
    call: callApi,
    formatRupiah: formatRupiah,
  };
})();
