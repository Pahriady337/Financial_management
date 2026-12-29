/**
 * Controller halaman Profil & Pengaturan (profil.html).
 */
(function () {
  document.addEventListener('DOMContentLoaded', async function () {
    if (!window.DompetUI || !window.DompetUI.isBackendConfigured()) return;

    try {
      const data = await window.DompetApi.call('getProfile', {});
      if (data && data.user) {
        window.DompetAuth.saveSession(window.DompetAuth.getSessionToken(), data.user);
        window.DompetAuth.hydrateUserBadge(data.user);
      }
    } catch (err) {
      window.DompetUI.toast(err.message || 'Gagal memuat profil.', 'error');
    }
  });
})();
