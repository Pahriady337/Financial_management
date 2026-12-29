/**
 * Konfigurasi utama Google Apps Script untuk Financial management.
 * Ganti SPREADSHEET_ID dan PHOTO_FOLDER_ID sesuai Google Drive Anda.
 */
const APP_CONFIG = {
  // ID dari Google Spreadsheet: Drive Saya > Financial_management > Data_sheet > management_sheet
  SPREADSHEET_ID: '1Ks1mr_McNx_0jarJMU_8FuPRhNbG05hjD4X6nEs8Hns',

  // ID dari Folder: Drive Saya > Financial_management > Foto_profile
  PHOTO_FOLDER_ID: '1FacDYmnDSLTV1HBdYMjSKf4C7b2kkHJM',

  // Masa berlaku token login (hari)
  TOKEN_TTL_DAYS: 7,

  // Nama tab di management_sheet
  SHEETS: {
    USERS: 'users',
    TRANSACTIONS: 'transactions',
    BUDGETS: 'budgets',
    CATEGORIES: 'categories',
  },
};

/**
 * Mengambil instance Spreadsheet utama.
 */
function getSpreadsheet_() {
  if (!APP_CONFIG.SPREADSHEET_ID || APP_CONFIG.SPREADSHEET_ID.indexOf('ISI_DENGAN') === 0) {
    throw new Error('SPREADSHEET_ID belum dikonfigurasi di Config.gs');
  }
  return SpreadsheetApp.openById(APP_CONFIG.SPREADSHEET_ID);
}

/**
 * Mengambil sheet berdasarkan nama.
 */
function getSheet_(sheetName) {
  const ss = getSpreadsheet_();
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    throw new Error('Sheet "' + sheetName + '" tidak ditemukan. Jalankan setupSheets() terlebih dahulu.');
  }
  return sheet;
}

/**
 * Membaca seluruh baris sheet menjadi array of objects.
 */
function readSheetRows_(sheetName) {
  const sheet = getSheet_(sheetName);
  const values = sheet.getDataRange().getValues();
  if (values.length < 2) return [];

  const headers = values[0].map(function (h) {
    return String(h).trim();
  });
  const rows = [];

  for (var i = 1; i < values.length; i++) {
    var rowObj = { _rowIndex: i + 1 };
    var hasValue = false;
    for (var j = 0; j < headers.length; j++) {
      var val = values[i][j];
      if (val !== '' && val !== null && val !== undefined) {
        hasValue = true;
      }
      rowObj[headers[j]] = val;
    }
    if (hasValue) {
      rows.push(rowObj);
    }
  }
  return rows;
}

/**
 * Mengambil header sheet (baris 1).
 */
function getSheetHeaders_(sheet) {
  const lastCol = sheet.getLastColumn();
  if (lastCol === 0) return [];
  return sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) {
    return String(h).trim();
  });
}

/**
 * Mengubah satu baris object sesuai urutan header lalu menyimpannya.
 */
function appendRowObject_(sheetName, obj) {
  const sheet = getSheet_(sheetName);
  const headers = getSheetHeaders_(sheet);
  const row = headers.map(function (h) {
    return obj[h] !== undefined ? obj[h] : '';
  });
  sheet.appendRow(row);
}

/**
 * Memperbarui baris tertentu berdasarkan _rowIndex.
 */
function updateRowObject_(sheetName, rowIndex, updates) {
  const sheet = getSheet_(sheetName);
  const headers = getSheetHeaders_(sheet);
  const currentRow = sheet.getRange(rowIndex, 1, 1, headers.length).getValues()[0];

  for (var j = 0; j < headers.length; j++) {
    var key = headers[j];
    if (updates[key] !== undefined) {
      currentRow[j] = updates[key];
    }
  }
  sheet.getRange(rowIndex, 1, 1, headers.length).setValues([currentRow]);
}

/**
 * Format tanggal ke YYYY-MM-DD (WIB / Asia/Jakarta).
 */
function formatDateYMD_(val) {
  if (!val) return '';
  if (Object.prototype.toString.call(val) === '[object Date]') {
    return Utilities.formatDate(val, 'Asia/Jakarta', 'yyyy-MM-dd');
  }
  return String(val).slice(0, 10);
}
