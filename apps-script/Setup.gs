/**
 * Jalankan fungsi setupSheets() SATU KALI dari editor Google Apps Script
 * untuk membuat tab users, transactions, budgets, dan categories di management_sheet.
 */
function setupSheets() {
  const ss = getSpreadsheet_();

  const schema = {};
  schema[APP_CONFIG.SHEETS.USERS] = [
    'user_id',
    'username',
    'nama',
    'email',
    'password_hash',
    'salt',
    'role',
    'status',
    'foto_profile_file_id',
    'foto_profile_url',
    'session_token',
    'token_expired_at',
    'last_login',
    'created_at',
    'updated_at',
  ];
  schema[APP_CONFIG.SHEETS.TRANSACTIONS] = [
    'trx_id',
    'user_id',
    'type',
    'amount',
    'category',
    'note',
    'trx_date',
    'trx_time',
    'created_at',
    'updated_at',
  ];
  schema[APP_CONFIG.SHEETS.BUDGETS] = [
    'budget_id',
    'user_id',
    'month_year',
    'limit_amount',
    'updated_at',
  ];
  schema[APP_CONFIG.SHEETS.CATEGORIES] = [
    'category_id',
    'name',
    'type',
    'icon',
  ];

  Object.keys(schema).forEach(function (sheetName) {
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
    }
    var headers = schema[sheetName];
    if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }
  });

  seedInitialCategories_();
  seedInitialAdminUser_();

  Logger.log('Setup management_sheet selesai.');
}

function seedInitialCategories_() {
  const existing = readSheetRows_(APP_CONFIG.SHEETS.CATEGORIES);
  if (existing.length > 0) return;

  const defaults = [
    { category_id: 'CAT-01', name: 'Makanan & Minuman', type: 'expense', icon: 'restaurant' },
    { category_id: 'CAT-02', name: 'Transportasi', type: 'expense', icon: 'directions_car' },
    { category_id: 'CAT-03', name: 'Belanja', type: 'expense', icon: 'shopping_bag' },
    { category_id: 'CAT-04', name: 'Tagihan & Utilitas', type: 'expense', icon: 'bolt' },
    { category_id: 'CAT-05', name: 'Hiburan', type: 'expense', icon: 'movie' },
    { category_id: 'CAT-06', name: 'Kesehatan', type: 'expense', icon: 'medication' },
    { category_id: 'CAT-07', name: 'Gaji / Pemasukan', type: 'income', icon: 'payments' },
    { category_id: 'CAT-08', name: 'Bonus / Lainnya', type: 'income', icon: 'trending_up' },
  ];

  defaults.forEach(function (cat) {
    appendRowObject_(APP_CONFIG.SHEETS.CATEGORIES, cat);
  });
}

function seedInitialAdminUser_() {
  const existing = readSheetRows_(APP_CONFIG.SHEETS.USERS);
  if (existing.length > 0) return;

  const now = new Date().toISOString();
  const salt = Utilities.getUuid().replace(/-/g, '').slice(0, 16);
  // Password default awal: "123456" — segera ubah setelah login pertama di halaman Profil
  const passwordHash = hashPassword_('123456', salt);

  appendRowObject_(APP_CONFIG.SHEETS.USERS, {
    user_id: 'USR-001',
    username: 'Pahriady',
    nama: 'Pahriady',
    email: 'pahriady337@gmail.com',
    password_hash: passwordHash,
    salt: salt,
    role: 'admin',
    status: 'active',
    foto_profile_file_id: '',
    foto_profile_url: '',
    session_token: '',
    token_expired_at: '',
    last_login: '',
    created_at: now,
    updated_at: now,
  });
}
