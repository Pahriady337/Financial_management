/**
 * Entry point Web App Google Apps Script (doGet & doPost).
 */

function doGet() {
  return jsonResponse_(true, 'Financial management Apps Script API aktif.', {
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
}

function doPost(e) {
  try {
    const rawBody = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const body = JSON.parse(rawBody);
    const action = String(body.action || '').trim();
    const token = String(body.token || '').trim();
    const payload = body.payload || {};

    if (!action) {
      return jsonResponse_(false, 'Parameter "action" wajib diisi.', null);
    }

    // Endpoint publik (tanpa token)
    if (action === 'login') {
      return jsonResponse_(true, 'Login berhasil.', handleLogin_(payload));
    }

    // Endpoint terproteksi (wajib session_token valid di sheet users)
    const user = verifySession_(token);
    var result = null;

    switch (action) {
      case 'logout':
        result = handleLogout_(user);
        break;
      case 'verifySession':
        result = { valid: true, user: sanitizeUser_(user) };
        break;
      case 'getDashboard':
        result = handleGetDashboard_(user, payload);
        break;
      case 'getTransactions':
        result = handleGetTransactions_(user, payload);
        break;
      case 'createTransaction':
        result = handleCreateTransaction_(user, payload);
        break;
      case 'updateTransaction':
        result = handleUpdateTransaction_(user, payload);
        break;
      case 'deleteTransaction':
        result = handleDeleteTransaction_(user, payload);
        break;
      case 'getAnalytics':
        result = handleGetAnalytics_(user, payload);
        break;
      case 'getBudget':
        result = handleGetBudget_(user, payload);
        break;
      case 'updateBudget':
        result = handleUpdateBudget_(user, payload);
        break;
      case 'getProfile':
        result = handleGetProfile_(user);
        break;
      case 'updateProfile':
        result = handleUpdateProfile_(user, payload);
        break;
      case 'uploadProfilePhoto':
        result = handleUploadProfilePhoto_(user, payload);
        break;
      case 'changePassword':
        result = handleChangePassword_(user, payload);
        break;
      default:
        return jsonResponse_(false, 'Action tidak dikenal: ' + action, null);
    }

    return jsonResponse_(true, 'OK', result);
  } catch (err) {
    return jsonResponse_(false, err && err.message ? err.message : String(err), null);
  }
}

function jsonResponse_(success, message, data) {
  return ContentService.createTextOutput(
    JSON.stringify({
      success: success,
      message: message,
      data: data,
    })
  ).setMimeType(ContentService.MimeType.JSON);
}
