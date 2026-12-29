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

    async function loadBudget() {
      try {
        const data = await window.DompetApi.call('getBudget', { monthYear: monthYear });
        if (budgetInput && data.limitAmount) {
          budgetInput.value = String(data.limitAmount);
        }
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
          await window.DompetApi.call('updateBudget', { monthYear: monthYear, limit_amount: val });
          window.DompetUI.toast('Anggaran bulanan diperbarui!', 'success');
        } catch (err) {
          window.DompetUI.toast(err.message || 'Gagal menyimpan anggaran.', 'error');
        }
      });
    }

    loadBudget();
  });
})();
