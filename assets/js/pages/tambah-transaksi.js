/**
 * Controller halaman Tambah Transaksi (tambah-transaksi.html).
 */
(function () {
  document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('tx-form');
    const btnExpense = document.getElementById('type-expense');
    const btnIncome = document.getElementById('type-income');
    const nominalInput = document.getElementById('nominal-input');
    const dateInput = document.getElementById('date-input');
    const noteInput = document.getElementById('note-input');

    if (!form) return;

    let selectedType = new URLSearchParams(window.location.search).get('type') === 'income' ? 'income' : 'expense';
    let selectedCategory = selectedType === 'income' ? 'Pemasukan' : 'Makanan';

    function setType(type) {
      selectedType = type;
      if (!btnExpense || !btnIncome) return;
      const isExp = type === 'expense';
      btnExpense.setAttribute('aria-selected', isExp ? 'true' : 'false');
      btnIncome.setAttribute('aria-selected', isExp ? 'false' : 'true');
      btnExpense.className = isExp
        ? 'inline-flex items-center justify-center gap-xs px-lg py-sm rounded-full bg-light-primary text-light-on-primary shadow-sm'
        : 'inline-flex items-center justify-center gap-xs px-lg py-sm rounded-full text-light-on-surface hover:text-light-primary';
      btnIncome.className = !isExp
        ? 'inline-flex items-center justify-center gap-xs px-lg py-sm rounded-full bg-light-primary text-light-on-primary shadow-sm'
        : 'inline-flex items-center justify-center gap-xs px-lg py-sm rounded-full text-light-on-surface hover:text-light-primary';
    }

    setType(selectedType);
    if (btnExpense) btnExpense.addEventListener('click', function () { setType('expense'); });
    if (btnIncome) btnIncome.addEventListener('click', function () { setType('income'); });

    // Default tanggal hari ini
    if (dateInput && !dateInput.value) {
      dateInput.value = new Date().toISOString().slice(0, 10);
    }

    // Quick amount chips & kategori buttons
    form.querySelectorAll('button[type="button"]').forEach(function (btn) {
      const txt = btn.textContent.trim();
      if (txt.indexOf('25rb') !== -1) {
        btn.addEventListener('click', function () { if (nominalInput) nominalInput.value = '25000'; });
      } else if (txt.indexOf('50rb') !== -1) {
        btn.addEventListener('click', function () { if (nominalInput) nominalInput.value = '50000'; });
      } else if (txt.indexOf('100rb') !== -1) {
        btn.addEventListener('click', function () { if (nominalInput) nominalInput.value = '100000'; });
      } else if (btn.id !== 'type-expense' && btn.id !== 'type-income') {
        btn.addEventListener('click', function () {
          const spans = btn.querySelectorAll('span');
          const label = spans.length ? spans[spans.length - 1].textContent.trim() : txt;
          if (label) selectedCategory = label;
        });
      }
    });

    form.addEventListener('submit', async function (e) {
      if (!window.DompetUI || !window.DompetUI.isBackendConfigured()) return;
      e.preventDefault();

      const rawAmount = String((nominalInput && nominalInput.value) || '').replace(/[^\d]/g, '');
      const amount = parseInt(rawAmount, 10);
      if (!amount || amount <= 0) {
        window.DompetUI.toast('Masukkan nominal transaksi yang valid.', 'error');
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;

      try {
        await window.DompetApi.call('createTransaction', {
          type: selectedType,
          amount: amount,
          category: selectedType === 'income' ? 'Gaji / Pemasukan' : selectedCategory,
          note: (noteInput && noteInput.value.trim()) || selectedCategory,
          trx_date: (dateInput && dateInput.value) || new Date().toISOString().slice(0, 10),
        });
        window.DompetUI.toast('Transaksi berhasil disimpan!', 'success');
        setTimeout(function () {
          window.location.href = 'riwayat.html';
        }, 600);
      } catch (err) {
        window.DompetUI.toast(err.message || 'Gagal menyimpan transaksi.', 'error');
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  });
})();
