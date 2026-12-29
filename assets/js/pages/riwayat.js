/**
 * Controller halaman Riwayat Transaksi (riwayat.html).
 */
(function () {
  document.addEventListener('DOMContentLoaded', async function () {
    const searchInput = document.getElementById('search-input');
    const groupsEl = document.getElementById('tx-groups');
    const filterParam = new URLSearchParams(window.location.search).get('filter') || 'all';
    let currentFilter = filterParam === 'income' || filterParam === 'expense' ? filterParam : 'all';

    if (!window.DompetUI || !window.DompetUI.isBackendConfigured()) return;

    function renderTransactions(list) {
      if (!groupsEl) return;
      if (!list || list.length === 0) {
        groupsEl.innerHTML =
          '<div class="rounded-xl border border-light-outline-variant bg-light-surface p-xl text-center text-body-sm text-light-on-surface-variant">Belum ada riwayat transaksi.</div>';
        return;
      }

      const grouped = {};
      list.forEach(function (tx) {
        const key = tx.trx_date || 'Lainnya';
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push(tx);
      });

      groupsEl.innerHTML = Object.keys(grouped)
        .map(function (dateKey) {
          const itemsHtml = grouped[dateKey]
            .map(function (tx) {
              const meta = window.DompetUI.getCategoryMeta(tx.category, tx.type);
              const isInc = tx.type === 'income';
              const amtClass = isInc ? 'text-light-success' : 'text-light-error';
              const sign = isInc ? '+ ' : '- ';
              const sub = [tx.category, tx.trx_time ? tx.trx_time + ' WIB' : ''].filter(Boolean).join(' • ');

              return (
                '<div class="flex items-center justify-between gap-md p-md">' +
                  '<div class="flex items-center gap-md min-w-0">' +
                    '<span class="w-10 h-10 rounded-full ' + meta.bg + ' ' + meta.fg + ' flex items-center justify-center shrink-0">' +
                      '<span class="material-symbols-outlined text-title-lg">' + meta.icon + '</span>' +
                    '</span>' +
                    '<div class="min-w-0">' +
                      '<p class="font-title text-title-md text-light-on-surface truncate">' + (tx.note || tx.category) + '</p>' +
                      '<p class="font-body text-body-sm text-light-on-surface-variant">' + sub + '</p>' +
                    '</div>' +
                  '</div>' +
                  '<div class="flex items-center gap-sm shrink-0">' +
                    '<span class="font-label text-label-lg tabular-nums ' + amtClass + '">' +
                      sign + window.DompetApi.formatRupiah(tx.amount) +
                    '</span>' +
                    '<button type="button" data-delete-trx="' + tx.trx_id + '" aria-label="Hapus transaksi" class="text-light-on-surface-variant hover:text-light-error p-xs">' +
                      '<span class="material-symbols-outlined text-title-md">delete</span>' +
                    '</button>' +
                  '</div>' +
                '</div>'
              );
            })
            .join('');

          return (
            '<section class="tx-group flex flex-col gap-sm">' +
              '<h2 class="sticky top-0 z-10 bg-light-surface py-sm font-label text-label-md text-light-on-surface-variant">' +
                window.DompetUI.formatDateIndo(dateKey) +
              '</h2>' +
              '<div class="flex flex-col divide-y divide-light-outline-variant rounded-xl border border-light-outline-variant bg-light-surface shadow-sm">' +
                itemsHtml +
              '</div>' +
            '</section>'
          );
        })
        .join('');

      groupsEl.querySelectorAll('[data-delete-trx]').forEach(function (btn) {
        btn.addEventListener('click', async function () {
          const id = btn.getAttribute('data-delete-trx');
          if (!id || !confirm('Hapus transaksi ini?')) return;
          try {
            await window.DompetApi.call('deleteTransaction', { trx_id: id });
            window.DompetUI.toast('Transaksi dihapus.', 'success');
            loadTransactions();
          } catch (err) {
            window.DompetUI.toast(err.message || 'Gagal menghapus transaksi.', 'error');
          }
        });
      });
    }

    async function loadTransactions() {
      try {
        const search = searchInput ? searchInput.value.trim() : '';
        const res = await window.DompetApi.call('getTransactions', {
          filter: currentFilter,
          search: search,
        });
        renderTransactions(res.transactions || []);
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
