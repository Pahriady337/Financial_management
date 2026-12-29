/**
 * Handler halaman Login (masuk.html) terhubung ke Google Apps Script sheet "users".
 */
(function () {
  document.addEventListener('DOMContentLoaded', function () {
    if (window.DompetAuth && window.DompetAuth.getSessionToken()) {
      window.location.replace('beranda.html');
      return;
    }

    const form = document.querySelector('form');
    const usernameInput = document.getElementById('username-input') || document.querySelector('input[name="username"]') || document.querySelector('input[type="text"]');
    const passwordInput = document.getElementById('password-input') || document.querySelector('input[type="password"]');
    const submitBtn = document.querySelector('button[type="submit"]') || (form ? form.querySelector('button:not([type="button"])') : null);

    if (!form || !usernameInput || !passwordInput) return;

    // Buat elemen pesan error di atas tombol submit
    const errorBox = document.createElement('div');
    errorBox.id = 'login-error-msg';
    errorBox.style.cssText = 'display:none;margin-top:12px;padding:10px 12px;border-radius:10px;background:#fef2f2;border:1px solid #fecaca;color:#b91c1c;font-size:13px;';
    if (submitBtn && submitBtn.parentNode) {
      submitBtn.parentNode.insertBefore(errorBox, submitBtn);
    } else {
      form.appendChild(errorBox);
    }

    function showError(msg) {
      errorBox.textContent = msg;
      errorBox.style.display = 'block';
    }

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      errorBox.style.display = 'none';

      const username = String(usernameInput.value || '').trim();
      const password = String(passwordInput.value || '');
      if (!username || !password) {
        showError('Username dan kata sandi wajib diisi.');
        return;
      }

      const originalHtml = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.style.opacity = '0.7';
      }

      try {
        const res = await window.DompetApi.call('login', { username: username, password: password });
        window.DompetAuth.saveSession(res.token, res.user);
        window.location.href = 'beranda.html';
      } catch (err) {
        showError(err && err.message ? err.message : 'Gagal masuk. Periksa kembali username dan kata sandi Anda.');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.style.opacity = '1';
          if (originalHtml) submitBtn.innerHTML = originalHtml;
        }
      }
    });
  });
})();
