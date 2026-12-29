/**
 * Logika PWA: Registrasi Service Worker & Prompt Install Aplikasi.
 */
(function () {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () {
        // Abaikan jika browser memblokir SW di mode tertentu
      });
    });
  }

  let deferredPrompt = null;

  function isStandalone() {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    );
  }

  function removeBanner() {
    const existing = document.getElementById('dh-install-banner');
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }
  }

  function showInstallBanner(isIosHint) {
    if (isStandalone() || sessionStorage.getItem('dh_install_dismissed') === '1') {
      return;
    }
    if (document.getElementById('dh-install-banner')) return;

    const banner = document.createElement('div');
    banner.id = 'dh-install-banner';
    banner.className = 'dh-install-banner';
    banner.innerHTML = isIosHint
      ? '<div class="dh-install-info">' +
          '<span class="material-symbols-outlined">install_mobile</span>' +
          '<div><strong>Pasang Financial management</strong><p>Ketuk ikon Bagikan lalu pilih <b>Tambah ke Layar Utama</b>.</p></div>' +
        '</div>' +
        '<button type="button" class="dh-install-close" aria-label="Tutup">✕</button>'
      : '<div class="dh-install-info">' +
          '<span class="material-symbols-outlined">install_mobile</span>' +
          '<div><strong>Pasang Aplikasi</strong><p>Akses lebih cepat & layar penuh seperti aplikasi mobile.</p></div>' +
        '</div>' +
        '<div class="dh-install-actions">' +
          '<button type="button" id="dh-install-btn" class="dh-install-btn">Instal</button>' +
          '<button type="button" class="dh-install-close" aria-label="Tutup">✕</button>' +
        '</div>';

    document.body.appendChild(banner);

    const closeBtn = banner.querySelector('.dh-install-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        sessionStorage.setItem('dh_install_dismissed', '1');
        removeBanner();
      });
    }

    const installBtn = document.getElementById('dh-install-btn');
    if (installBtn) {
      installBtn.addEventListener('click', async function () {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        deferredPrompt = null;
        removeBanner();
        if (choice && choice.outcome === 'accepted' && window.DompetUI) {
          window.DompetUI.toast('Aplikasi sedang dipasang...', 'success');
        }
      });
    }
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    showInstallBanner(false);
  });

  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    removeBanner();
    if (window.DompetUI) {
      window.DompetUI.toast('Aplikasi berhasil dipasang!', 'success');
    }
  });

  document.addEventListener('DOMContentLoaded', function () {
    const ua = window.navigator.userAgent || '';
    const isIos = /iPad|iPhone|iPod/.test(ua) && !window.MSStream;
    if (isIos && !isStandalone()) {
      showInstallBanner(true);
    }
  });
})();
