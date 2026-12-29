/**
 * Modul Transaksi, Dashboard Beranda, dan Analitik Pengeluaran.
 */

function getUserTransactions_(userId) {
  const rows = readSheetRows_(APP_CONFIG.SHEETS.TRANSACTIONS);
  return rows
    .filter(function (r) {
      return String(r.user_id) === String(userId);
    })
    .map(function (r) {
      return {
        _rowIndex: r._rowIndex,
        trx_id: String(r.trx_id),
        user_id: String(r.user_id),
        type: String(r.type || 'expense'),
        amount: Number(r.amount) || 0,
        category: String(r.category || 'Lainnya'),
        note: String(r.note || ''),
        trx_date: formatDateYMD_(r.trx_date),
        trx_time: String(r.trx_time || ''),
        created_at: String(r.created_at || ''),
      };
    })
    .sort(function (a, b) {
      var da = (a.trx_date || '') + ' ' + (a.trx_time || '00:00');
      var db = (b.trx_date || '') + ' ' + (b.trx_time || '00:00');
      return db.localeCompare(da);
    });
}

function handleGetDashboard_(user, payload) {
  const monthYear = (payload && payload.monthYear) || Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM');
  const all = getUserTransactions_(user.user_id);

  var totalBalance = 0;
  var monthIncome = 0;
  var monthExpense = 0;

  all.forEach(function (t) {
    if (t.type === 'income') {
      totalBalance += t.amount;
    } else {
      totalBalance -= t.amount;
    }

    if (t.trx_date.slice(0, 7) === monthYear) {
      if (t.type === 'income') monthIncome += t.amount;
      else monthExpense += t.amount;
    }
  });

  return {
    monthYear: monthYear,
    totalBalance: totalBalance,
    monthIncome: monthIncome,
    monthExpense: monthExpense,
    monthNet: monthIncome - monthExpense,
    recentTransactions: all.slice(0, 5),
  };
}

function handleGetTransactions_(user, payload) {
  const filter = (payload && payload.filter) || 'all';
  const search = String((payload && payload.search) || '').trim().toLowerCase();
  const monthYear = (payload && payload.monthYear) || '';

  var list = getUserTransactions_(user.user_id);

  if (filter === 'income' || filter === 'expense') {
    list = list.filter(function (t) {
      return t.type === filter;
    });
  }

  if (monthYear) {
    list = list.filter(function (t) {
      return t.trx_date.slice(0, 7) === monthYear;
    });
  }

  if (search) {
    list = list.filter(function (t) {
      return (
        t.note.toLowerCase().indexOf(search) !== -1 ||
        t.category.toLowerCase().indexOf(search) !== -1
      );
    });
  }

  return {
    transactions: list,
    totalCount: list.length,
  };
}

function handleCreateTransaction_(user, payload) {
  const type = payload && payload.type === 'income' ? 'income' : 'expense';
  const amount = Number(payload && payload.amount);
  const category = String((payload && payload.category) || '').trim();
  const note = String((payload && payload.note) || '').trim();
  const trxDate = formatDateYMD_((payload && payload.trx_date) || new Date());
  const trxTime =
    String((payload && payload.trx_time) || '').trim() ||
    Utilities.formatDate(new Date(), 'Asia/Jakarta', 'HH:mm');

  if (!amount || isNaN(amount) || amount <= 0) {
    throw new Error('Nominal transaksi harus lebih dari 0.');
  }
  if (!category) {
    throw new Error('Kategori wajib dipilih.');
  }

  const now = new Date().toISOString();
  const trxId = 'TRX-' + Utilities.getUuid().replace(/-/g, '').slice(0, 10).toUpperCase();

  const record = {
    trx_id: trxId,
    user_id: user.user_id,
    type: type,
    amount: Math.round(amount),
    category: category,
    note: note || category,
    trx_date: trxDate,
    trx_time: trxTime,
    created_at: now,
    updated_at: now,
  };

  appendRowObject_(APP_CONFIG.SHEETS.TRANSACTIONS, record);
  return record;
}

function handleUpdateTransaction_(user, payload) {
  const trxId = String((payload && payload.trx_id) || '');
  if (!trxId) throw new Error('trx_id wajib diisi.');

  const all = getUserTransactions_(user.user_id);
  const target = all.filter(function (t) {
    return t.trx_id === trxId;
  })[0];

  if (!target) {
    throw new Error('Transaksi tidak ditemukan.');
  }

  const updates = { updated_at: new Date().toISOString() };
  if (payload.type === 'income' || payload.type === 'expense') updates.type = payload.type;
  if (payload.amount !== undefined && Number(payload.amount) > 0) updates.amount = Math.round(Number(payload.amount));
  if (payload.category !== undefined) updates.category = String(payload.category).trim();
  if (payload.note !== undefined) updates.note = String(payload.note).trim();
  if (payload.trx_date !== undefined) updates.trx_date = formatDateYMD_(payload.trx_date);
  if (payload.trx_time !== undefined) updates.trx_time = String(payload.trx_time).trim();

  updateRowObject_(APP_CONFIG.SHEETS.TRANSACTIONS, target._rowIndex, updates);
  return { updated: true, trx_id: trxId };
}

function handleDeleteTransaction_(user, payload) {
  const trxId = String((payload && payload.trx_id) || '');
  if (!trxId) throw new Error('trx_id wajib diisi.');

  const all = getUserTransactions_(user.user_id);
  const target = all.filter(function (t) {
    return t.trx_id === trxId;
  })[0];

  if (!target) {
    throw new Error('Transaksi tidak ditemukan.');
  }

  const sheet = getSheet_(APP_CONFIG.SHEETS.TRANSACTIONS);
  sheet.deleteRow(target._rowIndex);
  return { deleted: true, trx_id: trxId };
}

function handleGetAnalytics_(user, payload) {
  const monthYear = (payload && payload.monthYear) || Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM');
  const all = getUserTransactions_(user.user_id).filter(function (t) {
    return t.type === 'expense';
  });

  // Hitung 6 bulan terakhir termasuk monthYear
  const parts = monthYear.split('-');
  const baseYear = Number(parts[0]);
  const baseMonth = Number(parts[1]) - 1;
  const monthlySeries = [];

  for (var i = 5; i >= 0; i--) {
    var d = new Date(baseYear, baseMonth - i, 1);
    var ym = Utilities.formatDate(d, 'Asia/Jakarta', 'yyyy-MM');
    var total = 0;
    all.forEach(function (t) {
      if (t.trx_date.slice(0, 7) === ym) total += t.amount;
    });
    monthlySeries.push({ monthYear: ym, total: total });
  }

  const currentTotal = monthlySeries[monthlySeries.length - 1].total;
  const prevTotal = monthlySeries[monthlySeries.length - 2].total;
  var deltaPercent = 0;
  if (prevTotal > 0) {
    deltaPercent = Math.round(((currentTotal - prevTotal) / prevTotal) * 1000) / 10;
  }

  // Breakdown kategori bulan terpilih
  const categoryMap = {};
  all.forEach(function (t) {
    if (t.trx_date.slice(0, 7) === monthYear) {
      categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount;
    }
  });

  const categories = Object.keys(categoryMap)
    .map(function (cat) {
      var amt = categoryMap[cat];
      return {
        category: cat,
        amount: amt,
        percentage: currentTotal > 0 ? Math.round((amt / currentTotal) * 100) : 0,
      };
    })
    .sort(function (a, b) {
      return b.amount - a.amount;
    });

  return {
    monthYear: monthYear,
    totalExpense: currentTotal,
    previousExpense: prevTotal,
    deltaPercent: deltaPercent,
    monthlySeries: monthlySeries,
    categories: categories,
  };
}
