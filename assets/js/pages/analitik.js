/**
 * Controller halaman Analitik Pengeluaran (analitik.html).
 */
(function () {
  document.addEventListener('DOMContentLoaded', async function () {
    if (!window.DompetUI || !window.DompetUI.isBackendConfigured()) return;

    try {
      const monthYear = new Date().toISOString().slice(0, 7);
      await window.DompetApi.call('getAnalytics', { monthYear: monthYear });
    } catch (err) {
      window.DompetUI.toast(err.message || 'Gagal memuat analitik.', 'error');
    }
  });
})();
