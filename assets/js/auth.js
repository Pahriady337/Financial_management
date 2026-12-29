/**
 * Manajemen sesi login di frontend (GitHub Pages).
 */
(function () {
  const cfg = window.DOMPET_HIJAU_CONFIG || {};

  function getSessionToken() {
    return localStorage.getItem(cfg.STORAGE_KEYS.TOKEN) || '';
  }

  function getStoredUser() {
    try {
      const raw = localStorage.getItem(cfg.STORAGE_KEYS.USER);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function saveSession(token, user) {
    localStorage.setItem(cfg.STORAGE_KEYS.TOKEN, token);
    localStorage.setItem(cfg.STORAGE_KEYS.USER, JSON.stringify(user || {}));
  }

  function clearSession() {
    localStorage.removeItem(cfg.STORAGE_KEYS.TOKEN);
    localStorage.removeItem(cfg.STORAGE_KEYS.USER);
  }

  function requireAuth() {
    const token = getSessionToken();
    if (!token) {
      window.location.replace('masuk.html');
      return null;
    }
    const user = getStoredUser();
    hydrateUserBadge(user);
    return user;
  }

  function hydrateUserBadge(user) {
    if (!user) return;
    document.querySelectorAll('[data-user-name]').forEach(function (el) {
      el.textContent = user.nama || 'Pengguna';
    });
    document.querySelectorAll('[data-user-email]').forEach(function (el) {
      el.textContent = user.email || '';
    });
    if (user.foto_profile_url) {
      document.querySelectorAll('[data-user-avatar]').forEach(function (img) {
        img.src = user.foto_profile_url;
      });
    }
  }

  async function logoutUser() {
    try {
      if (getSessionToken() && window.DompetApi) {
        await window.DompetApi.call('logout', {});
      }
    } catch (e) {
      // Tetap lanjutkan hapus sesi lokal meskipun server error
    } finally {
      clearSession();
      window.location.replace('masuk.html');
    }
  }

  // Otomatis pasang handler logout pada link menuju masuk.html di halaman terproteksi
  document.addEventListener('DOMContentLoaded', function () {
    const isLoginPage = window.location.pathname.toLowerCase().indexOf('masuk.html') !== -1;
    if (!isLoginPage) {
      document.querySelectorAll('a[href="masuk.html"], [data-logout]').forEach(function (el) {
        el.addEventListener('click', function (e) {
          e.preventDefault();
          logoutUser();
        });
      });
    }
  });

  window.DompetAuth = {
    getSessionToken: getSessionToken,
    getStoredUser: getStoredUser,
    saveSession: saveSession,
    clearSession: clearSession,
    requireAuth: requireAuth,
    hydrateUserBadge: hydrateUserBadge,
    logoutUser: logoutUser,
  };
})();
