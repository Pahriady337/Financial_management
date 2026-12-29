/**
 * Modul Autentikasi & Manajemen User di sheet "users".
 */

function hashPassword_(password, salt) {
  const raw = String(salt) + ':' + String(password);
  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, raw, Utilities.Charset.UTF_8);
  return digest
    .map(function (b) {
      var v = (b < 0 ? b + 256 : b).toString(16);
      return v.length === 1 ? '0' + v : v;
    })
    .join('');
}

function handleLogin_(payload) {
  const identifier = String((payload && (payload.username || payload.email)) || '').trim().toLowerCase();
  const password = String((payload && payload.password) || '');

  if (!identifier || !password) {
    throw new Error('Username dan kata sandi wajib diisi.');
  }

  const users = readSheetRows_(APP_CONFIG.SHEETS.USERS);
  const user = users.filter(function (u) {
    var uname = String(u.username || '').trim().toLowerCase();
    var uemail = String(u.email || '').trim().toLowerCase();
    return uname === identifier || (uemail && uemail === identifier);
  })[0];

  if (!user) {
    throw new Error('Username atau kata sandi salah.');
  }

  if (String(user.status || '').toLowerCase() !== 'active') {
    throw new Error('Akun Anda tidak aktif (' + user.status + '). Hubungi administrator.');
  }

  const expectedHash = hashPassword_(password, String(user.salt || ''));
  if (expectedHash !== String(user.password_hash || '')) {
    throw new Error('Username atau kata sandi salah.');
  }

  const now = new Date();
  const expiredAt = new Date(now.getTime() + APP_CONFIG.TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);
  const token = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '').slice(0, 16);

  updateRowObject_(APP_CONFIG.SHEETS.USERS, user._rowIndex, {
    session_token: token,
    token_expired_at: expiredAt.toISOString(),
    last_login: now.toISOString(),
    updated_at: now.toISOString(),
  });

  return {
    token: token,
    expiresAt: expiredAt.toISOString(),
    user: sanitizeUser_(user),
  };
}

function handleLogout_(user) {
  updateRowObject_(APP_CONFIG.SHEETS.USERS, user._rowIndex, {
    session_token: '',
    token_expired_at: '',
    updated_at: new Date().toISOString(),
  });
  return { loggedOut: true };
}

function verifySession_(token) {
  if (!token) {
    throw new Error('UNAUTHORIZED: Token sesi tidak ditemukan.');
  }

  const users = readSheetRows_(APP_CONFIG.SHEETS.USERS);
  const user = users.filter(function (u) {
    return String(u.session_token || '') === String(token);
  })[0];

  if (!user) {
    throw new Error('UNAUTHORIZED: Sesi tidak valid. Silakan masuk kembali.');
  }

  if (String(user.status || '').toLowerCase() !== 'active') {
    throw new Error('UNAUTHORIZED: Akun Anda sedang dinonaktifkan.');
  }

  const exp = user.token_expired_at ? new Date(user.token_expired_at) : null;
  if (!exp || isNaN(exp.getTime()) || exp.getTime() < new Date().getTime()) {
    throw new Error('UNAUTHORIZED: Sesi telah kedaluwarsa. Silakan masuk kembali.');
  }

  return user;
}

function handleChangePassword_(user, payload) {
  const oldPassword = String((payload && payload.oldPassword) || '');
  const newPassword = String((payload && payload.newPassword) || '');

  if (!oldPassword || !newPassword) {
    throw new Error('Kata sandi lama dan baru wajib diisi.');
  }
  if (newPassword.length < 6) {
    throw new Error('Kata sandi baru minimal 6 karakter.');
  }

  const currentHash = hashPassword_(oldPassword, String(user.salt || ''));
  if (currentHash !== String(user.password_hash || '')) {
    throw new Error('Kata sandi lama tidak sesuai.');
  }

  const newSalt = Utilities.getUuid().replace(/-/g, '').slice(0, 16);
  const newHash = hashPassword_(newPassword, newSalt);

  updateRowObject_(APP_CONFIG.SHEETS.USERS, user._rowIndex, {
    password_hash: newHash,
    salt: newSalt,
    updated_at: new Date().toISOString(),
  });

  return { changed: true };
}

function sanitizeUser_(user) {
  return {
    user_id: user.user_id,
    username: user.username || '',
    nama: user.nama,
    email: user.email,
    role: user.role,
    status: user.status,
    foto_profile_url: user.foto_profile_url || '',
  };
}
