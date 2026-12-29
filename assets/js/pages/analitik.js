/**
 * Controller halaman Analitik Pengeluaran (analitik.html).
 */
(function () {
  document.addEventListener('DOMContentLoaded', async function () {
    if (!window.DompetUI || !window.DompetUI.isBackendConfigured()) return;

    try {
      const monthYear = new Date().toISOString().slice(0, 7);
      const data = await window.DompetApi.call('getAnalytics', { monthYear: monthYear });

      const totalEl = document.querySelector('[data-analytics-total]');
      const deltaEl = document.querySelector('[data-analytics-delta]');
      if (totalEl) totalEl.textContent = window.DompetApi.formatRupiah(data.totalExpense || 0);
      if (deltaEl) {
        if (!data.previousExpense) {
          deltaEl.textContent = 'Belum ada data bulan lalu';
        } else if (data.deltaPercent <= 0) {
          deltaEl.textContent = Math.abs(data.deltaPercent) + '% lebih hemat dari bulan lalu';
        } else {
          deltaEl.textContent = data.deltaPercent + '% lebih tinggi dari bulan lalu';
        }
      }
    } catch (err) {
      window.DompetUI.toast(err.message || 'Gagal memuat analitik.', 'error');
    }
  });
})();
