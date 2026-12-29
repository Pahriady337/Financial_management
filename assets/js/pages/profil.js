/**
 * Controller halaman Profil & Pengaturan (profil.html):
 * - Memuat profil & skor kesehatan keuangan
 * - Modal Edit Profil (ganti nama & upload foto profil ke Google Drive Foto_profile)
 * - Modal Keamanan & Privasi (ubah kata sandi)
 */
(function () {
  function readFileAsDataUrl(file) {
    return new Promise(function (resolve, reject) {
      const reader = new FileReader();
      reader.onload = function () { resolve(reader.result); };
      reader.onerror = function () { reject(new Error('Gagal membaca file gambar.')); };
      reader.readAsDataURL(file);
    });
  }

  function createModal(id, title, bodyHtml) {
    let existing = document.getElementById(id);
    if (existing) existing.remove();

    const overlay = document.createElement('div');
    overlay.id = id;
    overlay.style.cssText =
      'position:fixed;inset:0;z-index:100;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(17,24,39,0.55);backdrop-filter:blur(4px);';

    overlay.innerHTML =
      '<div style="width:100%;max-width:440px;background:#fff;border-radius:20px;padding:20px;box-shadow:0 20px 40px rgba(0,0,0,0.2);font-family:Inter,sans-serif;">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">' +
          '<h3 style="margin:0;font-size:18px;font-weight:700;color:#111827;">' + title + '</h3>' +
          '<button type="button" data-close-modal style="background:#F3F4F6;border:none;width:32px;height:32px;border-radius:9999px;cursor:pointer;font-size:16px;color:#374151;">✕</button>' +
        '</div>' +
        bodyHtml +
      '</div>';

    document.body.appendChild(overlay);
    overlay.querySelectorAll('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () { overlay.remove(); });
    });
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) overlay.remove();
    });
    return overlay;
  }

  document.addEventListener('DOMContentLoaded', async function () {
    function openEditProfileModal() {
      const currentUser = window.DompetAuth.getStoredUser() || {};
      const modal = createModal(
        'dh-edit-profile-modal',
        'Edit Profil',
        '<form id="dh-edit-profile-form" style="display:flex;flex-direction:column;gap:14px;">' +
          '<div style="display:flex;align-items:center;gap:14px;">' +
            '<img id="dh-edit-avatar-preview" src="' + (currentUser.foto_profile_url || '') + '" alt="Preview" style="width:64px;height:64px;border-radius:9999px;object-fit:cover;background:#E8F5EF;border:2px solid #0B6B46;">' +
            '<label style="display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:9999px;background:#E8F5EF;color:#0B6B46;font-size:13px;font-weight:600;cursor:pointer;">' +
              '<span class="material-symbols-outlined" style="font-size:18px;">photo_camera</span>' +
              '<span>Pilih Foto</span>' +
              '<input id="dh-edit-photo-input" type="file" accept="image/jpeg,image/png,image/webp" style="display:none;">' +
            '</label>' +
          '</div>' +
          '<div style="display:flex;flex-direction:column;gap:6px;">' +
            '<label for="dh-edit-nama-input" style="font-size:13px;font-weight:600;color:#374151;">Nama Lengkap</label>' +
            '<input id="dh-edit-nama-input" type="text" value="' + (currentUser.nama || '') + '" placeholder="Masukkan nama lengkap" required style="width:100%;padding:10px 12px;border:1px solid #D1D5DB;border-radius:12px;font-size:14px;">' +
          '</div>' +
          '<div style="display:flex;gap:10px;justify-content:flex-end;margin-top:6px;">' +
            '<button type="button" data-close-modal style="padding:10px 16px;border-radius:9999px;border:1px solid #D1D5DB;background:#fff;color:#374151;font-size:13px;font-weight:600;cursor:pointer;">Batal</button>' +
            '<button type="submit" id="dh-save-profile-btn" style="padding:10px 18px;border-radius:9999px;border:none;background:#0B6B46;color:#fff;font-size:13px;font-weight:600;cursor:pointer;">Simpan</button>' +
          '</div>' +
        '</form>'
      );

      const photoInput = document.getElementById('dh-edit-photo-input');
      const previewImg = document.getElementById('dh-edit-avatar-preview');
      let selectedFile = null;

      if (photoInput) {
        photoInput.addEventListener('change', function () {
          const f = photoInput.files && photoInput.files[0];
          if (!f) return;
          if (f.size > 2 * 1024 * 1024) {
            window.DompetUI.toast('Ukuran foto maksimal 2 MB.', 'error');
            photoInput.value = '';
            return;
          }
          selectedFile = f;
          if (previewImg) {
            previewImg.src = URL.createObjectURL(f);
          }
        });
      }

      const form = document.getElementById('dh-edit-profile-form');
      if (form) {
        form.addEventListener('submit', async function (e) {
          e.preventDefault();
          const namaVal = String(document.getElementById('dh-edit-nama-input').value || '').trim();
          if (!namaVal) {
            window.DompetUI.toast('Nama tidak boleh kosong.', 'error');
            return;
          }
          const btn = document.getElementById('dh-save-profile-btn');
          if (btn) {
            btn.disabled = true;
            btn.textContent = 'Menyimpan...';
          }

          try {
            let latestUser = Object.assign({}, currentUser);

            if (namaVal !== currentUser.nama) {
              const resNama = await window.DompetApi.call('updateProfile', { nama: namaVal });
              if (resNama && resNama.user) latestUser = resNama.user;
            }

            if (selectedFile) {
              const dataUrl = await readFileAsDataUrl(selectedFile);
              const resPhoto = await window.DompetApi.call('uploadProfilePhoto', {
                base64Data: dataUrl,
                mimeType: selectedFile.type || 'image/jpeg',
                fileName: selectedFile.name || 'avatar.jpg',
              });
              if (resPhoto && resPhoto.user) latestUser = resPhoto.user;
            }

            window.DompetAuth.saveSession(window.DompetAuth.getSessionToken(), latestUser);
            window.DompetAuth.hydrateUserBadge(latestUser);
            window.DompetUI.toast('Profil berhasil diperbarui!', 'success');
            modal.remove();
          } catch (err) {
            window.DompetUI.toast(err.message || 'Gagal memperbarui profil.', 'error');
          } finally {
            if (btn) {
              btn.disabled = false;
              btn.textContent = 'Simpan';
            }
          }
        });
      }
    }

    function openChangePasswordModal() {
      const modal = createModal(
        'dh-change-pw-modal',
        'Ubah Kata Sandi',
        '<form id="dh-change-pw-form" style="display:flex;flex-direction:column;gap:12px;">' +
          '<input id="dh-old-pw" type="password" placeholder="Kata sandi lama" required style="width:100%;padding:10px 12px;border:1px solid #D1D5DB;border-radius:12px;font-size:14px;">' +
          '<input id="dh-new-pw" type="password" placeholder="Kata sandi baru (min. 6 karakter)" required style="width:100%;padding:10px 12px;border:1px solid #D1D5DB;border-radius:12px;font-size:14px;">' +
          '<div style="display:flex;gap:10px;justify-content:flex-end;margin-top:6px;">' +
            '<button type="button" data-close-modal style="padding:10px 16px;border-radius:9999px;border:1px solid #D1D5DB;background:#fff;color:#374151;font-size:13px;font-weight:600;cursor:pointer;">Batal</button>' +
            '<button type="submit" id="dh-save-pw-btn" style="padding:10px 18px;border-radius:9999px;border:none;background:#0B6B46;color:#fff;font-size:13px;font-weight:600;cursor:pointer;">Simpan</button>' +
          '</div>' +
        '</form>'
      );

      const form = document.getElementById('dh-change-pw-form');
      if (form) {
        form.addEventListener('submit', async function (e) {
          e.preventDefault();
          const oldPassword = document.getElementById('dh-old-pw').value;
          const newPassword = document.getElementById('dh-new-pw').value;
          const btn = document.getElementById('dh-save-pw-btn');
          if (btn) btn.disabled = true;

          try {
            await window.DompetApi.call('changePassword', { oldPassword: oldPassword, newPassword: newPassword });
            window.DompetUI.toast('Kata sandi berhasil diubah!', 'success');
            modal.remove();
          } catch (err) {
            window.DompetUI.toast(err.message || 'Gagal mengubah kata sandi.', 'error');
            if (btn) btn.disabled = false;
          }
        });
      }
    }

    // Pasang klik listener pada menu Informasi Pribadi, Avatar, & Keamanan
    document.querySelectorAll('button').forEach(function (btn) {
      const txt = btn.textContent || '';
      if (txt.indexOf('Informasi Pribadi') !== -1) {
        btn.addEventListener('click', openEditProfileModal);
      } else if (txt.indexOf('Keamanan & Privasi') !== -1) {
        btn.addEventListener('click', openChangePasswordModal);
      }
    });

    const avatarEl = document.querySelector('[data-user-avatar]');
    if (avatarEl) {
      avatarEl.style.cursor = 'pointer';
      avatarEl.title = 'Klik untuk ubah foto & nama';
      avatarEl.addEventListener('click', openEditProfileModal);
    }

    if (!window.DompetUI || !window.DompetUI.isBackendConfigured()) return;

    try {
      const data = await window.DompetApi.call('getProfile', {});
      if (data && data.user) {
        window.DompetAuth.saveSession(window.DompetAuth.getSessionToken(), data.user);
        window.DompetAuth.hydrateUserBadge(data.user);
      }
      const scoreEl = document.querySelector('[data-health-score]');
      const labelEl = document.querySelector('[data-health-label]');
      if (scoreEl && data.healthScore !== undefined) scoreEl.textContent = data.healthScore + '%';
      if (labelEl && data.healthLabel) labelEl.textContent = data.healthLabel;
    } catch (err) {
      window.DompetUI.toast(err.message || 'Gagal memuat profil.', 'error');
    }
  });
})();
