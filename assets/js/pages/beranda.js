/**
 * Controller halaman Beranda (beranda.html).
 */
(function () {
  document.addEventListener('DOMContentLoaded', async function () {
    if (!window.DompetUI || !window.DompetUI.isBackendConfigured()) return;

    const refreshBtn = Array.from(document.querySelectorAll('button')).find(function (b) {
      return b.textContent.trim() === 'refresh';
    });

    async function loadDashboard() {
      try {
        const now = new Date();
        const monthYear = now.toISOString().slice(0, 7);
        const data = await window.DompetApi.call('getDashboard', { monthYear: monthYear });

        const balanceEl = document.querySelector('[data-balance-value]');
        const incomeEl = document.querySelector('[data-income-value]');
        const expenseEl = document.querySelector('[data-expense-value]');

        if (balanceEl) balanceEl.textContent = window.DompetApi.formatRupiah(data.totalBalance);
        if (incomeEl) incomeEl.textContent = '+ ' + window.DompetApi.formatRupiah(data.monthIncome);
        if (expenseEl) expenseEl.textContent = '- ' + window.DompetApi.formatRupiah(data.monthExpense);
      } catch (err) {
        window.DompetUI.toast(err.message || 'Gagal memuat data beranda.', 'error');
      }
    }

    if (refreshBtn) {
      refreshBtn.addEventListener('click', function () {
        loadDashboard();
        window.DompetUI.toast('Memperbarui data...', 'info');
      });
    }

    loadDashboard();
  });
})();
