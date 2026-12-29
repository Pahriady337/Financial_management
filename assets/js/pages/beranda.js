/**
 * Controller halaman Beranda (beranda.html).
 */
(function () {
  document.addEventListener('DOMContentLoaded', async function () {
    if (!window.DompetUI || !window.DompetUI.isBackendConfigured()) return;

    const refreshBtn = Array.from(document.querySelectorAll('button')).find(function (b) {
      return b.textContent.trim() === 'refresh';
    });

    function renderRecentTransactions(list) {
      const container = document.getElementById('recent-tx-list');
      if (!container) return;
      if (!list || list.length === 0) {
        container.innerHTML =
          '<p class="p-lg text-center text-body-sm text-light-on-surface-variant">Belum ada transaksi. Catat transaksi pertama Anda!</p>';
        return;
      }

      container.innerHTML = list
        .map(function (tx) {
          const meta = window.DompetUI.getCategoryMeta(tx.category, tx.type);
          const isInc = tx.type === 'income';
          const amtClass = isInc ? 'text-light-success' : 'text-light-error';
          const sign = isInc ? '+ ' : '- ';
          const dateLabel = window.DompetUI.formatDateIndo(tx.trx_date);
          const sub = [dateLabel, tx.trx_time ? tx.trx_time + ' WIB' : ''].filter(Boolean).join(', ');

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
              '<span class="font-label text-label-lg tabular-nums shrink-0 ' + amtClass + '">' +
                sign + window.DompetApi.formatRupiah(tx.amount) +
              '</span>' +
            '</div>'
          );
        })
        .join('');
    }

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

        renderRecentTransactions(data.recentTransactions || []);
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
