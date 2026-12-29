/**
 * Modul Profil User & Upload Foto ke Google Drive folder "Foto_profile".
 */

function handleGetProfile_(user) {
  const monthYear = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM');
  const dash = handleGetDashboard_(user, { monthYear: monthYear });
  const budget = handleGetBudget_(user, { monthYear: monthYear });

  // Hitung skor kesehatan keuangan sederhana (0 - 100)
  var healthScore = 75;
  if (dash.monthIncome > 0) {
    var savingRatio = (dash.monthIncome - dash.monthExpense) / dash.monthIncome;
    healthScore = Math.max(20, Math.min(100, Math.round(50 + savingRatio * 50)));
  } else if (budget.limitAmount > 0 && budget.usedPercent <= 80) {
    healthScore = 85;
  }

  var healthLabel = 'Perlu Perhatian';
  if (healthScore >= 80) healthLabel = 'Sangat Baik';
  else if (healthScore >= 60) healthLabel = 'Baik';

  return {
    user: sanitizeUser_(user),
    healthScore: healthScore,
    healthLabel: healthLabel,
  };
}

function handleUpdateProfile_(user, payload) {
  const nama = String((payload && payload.nama) || '').trim();
  if (!nama) {
    throw new Error('Nama tidak boleh kosong.');
  }

  updateRowObject_(APP_CONFIG.SHEETS.USERS, user._rowIndex, {
    nama: nama,
    updated_at: new Date().toISOString(),
  });

  user.nama = nama;
  return { user: sanitizeUser_(user) };
}

function handleUploadProfilePhoto_(user, payload) {
  if (!APP_CONFIG.PHOTO_FOLDER_ID || APP_CONFIG.PHOTO_FOLDER_ID.indexOf('ISI_DENGAN') === 0) {
    throw new Error('PHOTO_FOLDER_ID belum dikonfigurasi di Config.gs');
  }

  const base64Data = String((payload && payload.base64Data) || '');
  const mimeType = String((payload && payload.mimeType) || 'image/jpeg');
  const fileName = String((payload && payload.fileName) || (user.user_id + '_avatar.jpg'));

  if (!base64Data) {
    throw new Error('Data gambar kosong.');
  }

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (allowedTypes.indexOf(mimeType) === -1) {
    throw new Error('Format gambar harus JPG, PNG, atau WEBP.');
  }

  // Strip data URI prefix jika ada
  const cleanBase64 = base64Data.indexOf(',') !== -1 ? base64Data.split(',')[1] : base64Data;
  const bytes = Utilities.base64Decode(cleanBase64);
  if (bytes.length > 2 * 1024 * 1024) {
    throw new Error('Ukuran foto maksimal 2 MB.');
  }

  const folder = DriveApp.getFolderById(APP_CONFIG.PHOTO_FOLDER_ID);
  const blob = Utilities.newBlob(bytes, mimeType, user.user_id + '_' + fileName);
  const file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  // Hapus foto lama jika ada
  if (user.foto_profile_file_id) {
    try {
      DriveApp.getFileById(String(user.foto_profile_file_id)).setTrashed(true);
    } catch (err) {
      // Abaikan jika file lama sudah terhapus
    }
  }

  const fileId = file.getId();
  const photoUrl = 'https://drive.google.com/thumbnail?id=' + fileId + '&sz=w400';

  updateRowObject_(APP_CONFIG.SHEETS.USERS, user._rowIndex, {
    foto_profile_file_id: fileId,
    foto_profile_url: photoUrl,
    updated_at: new Date().toISOString(),
  });

  user.foto_profile_file_id = fileId;
  user.foto_profile_url = photoUrl;

  return {
    foto_profile_file_id: fileId,
    foto_profile_url: photoUrl,
    user: sanitizeUser_(user),
  };
}
