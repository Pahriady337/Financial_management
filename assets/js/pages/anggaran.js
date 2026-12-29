/**
 * Controller halaman Anggaran Bulanan (anggaran-bulanan.html).
 */
(function () {
  document.addEventListener('DOMContentLoaded', async function () {
    const budgetInput = document.getElementById('budget-input');
    const saveBtn = Array.from(document.querySelectorAll('button')).find(function (b) {
      return b.textContent.trim() === 'Simpan';
    });

    if (!window.DompetUI || !window.DompetUI.isBackendConfigured()) return;

    const monthYear = new Date().toISOString().slice(0, 7);

    function renderBudget(data) {
      const limitEl = document.querySelector('[data-budget-limit]');
      const usedEl = document.querySelector('[data-budget-used]');
      const remEl = document.querySelector('[data-budget-remaining]');
      const pctEl = document.querySelector('[data-budget-percent]');
      const shortEl = document.querySelector('[data-budget-used-short]');

      if (limitEl) limitEl.textContent = window.DompetApi.formatRupiah(data.limitAmount || 0);
      if (usedEl) usedEl.textContent = window.DompetApi.formatRupiah(data.usedAmount || 0) + ' terpakai';
      if (remEl) remEl.textContent = window.DompetApi.formatRupiah(data.remainingAmount || 0) + ' tersisa';
      if (pctEl) pctEl.textContent = (data.usedPercent || 0) + '% terpakai';
      if (shortEl) shortEl.textContent = window.DompetApi.formatRupiah(data.usedAmount || 0);
      if (budgetInput && data.limitAmount !== undefined) {
        budgetInput.value = String(data.limitAmount);
      }
    }

    async function loadBudget() {
      try {
        const data = await window.DompetApi.call('getBudget', { monthYear: monthYear });
        renderBudget(data);
      } catch (err) {
        window.DompetUI.toast(err.message || 'Gagal memuat anggaran.', 'error');
      }
    }

    if (saveBtn && budgetInput) {
      saveBtn.addEventListener('click', async function () {
        const val = parseInt(String(budgetInput.value || '').replace(/[^\d]/g, ''), 10);
        if (isNaN(val) || val < 0) {
          window.DompetUI.toast('Nominal anggaran tidak valid.', 'error');
          return;
        }
        try {
          const updated = await window.DompetApi.call('updateBudget', { monthYear: monthYear, limit_amount: val });
          renderBudget(updated);
          window.DompetUI.toast('Anggaran bulanan diperbarui!', 'success');
        } catch (err) {
          window.DompetUI.toast(err.message || 'Gagal menyimpan anggaran.', 'error');
        }
      });
    }

    loadBudget();
  });
})();
