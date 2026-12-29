/**
 * Controller halaman Riwayat Transaksi (riwayat.html).
 */
(function () {
  document.addEventListener('DOMContentLoaded', async function () {
    const searchInput = document.getElementById('search-input');
    const filterParam = new URLSearchParams(window.location.search).get('filter') || 'all';
    let currentFilter = filterParam === 'income' || filterParam === 'expense' ? filterParam : 'all';

    if (!window.DompetUI || !window.DompetUI.isBackendConfigured()) return;

    async function loadTransactions() {
      try {
        const search = searchInput ? searchInput.value.trim() : '';
        await window.DompetApi.call('getTransactions', {
          filter: currentFilter,
          search: search,
        });
      } catch (err) {
        window.DompetUI.toast(err.message || 'Gagal memuat riwayat transaksi.', 'error');
      }
    }

    if (searchInput) {
      let timer = null;
      searchInput.addEventListener('input', function () {
        clearTimeout(timer);
        timer = setTimeout(loadTransactions, 300);
      });
    }

    document.querySelectorAll('button').forEach(function (btn) {
      const label = btn.textContent.trim();
      if (label === 'Semua') btn.addEventListener('click', function () { currentFilter = 'all'; loadTransactions(); });
      if (label === 'Pemasukan') btn.addEventListener('click', function () { currentFilter = 'income'; loadTransactions(); });
      if (label === 'Pengeluaran') btn.addEventListener('click', function () { currentFilter = 'expense'; loadTransactions(); });
    });

    loadTransactions();
  });
})();
