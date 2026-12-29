/**
 * Modul Anggaran Bulanan (sheet "budgets").
 */

function handleGetBudget_(user, payload) {
  const monthYear = (payload && payload.monthYear) || Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM');
  const rows = readSheetRows_(APP_CONFIG.SHEETS.BUDGETS);

  const budgetRow = rows.filter(function (r) {
    return String(r.user_id) === String(user.user_id) && String(r.month_year) === String(monthYear);
  })[0];

  const limitAmount = budgetRow ? Number(budgetRow.limit_amount) || 0 : 0;

  // Hitung total pengeluaran bulan tersebut
  const analytics = handleGetAnalytics_(user, { monthYear: monthYear });
  const usedAmount = analytics.totalExpense;
  const remainingAmount = Math.max(0, limitAmount - usedAmount);
  const usedPercent = limitAmount > 0 ? Math.round((usedAmount / limitAmount) * 1000) / 10 : 0;

  return {
    monthYear: monthYear,
    limitAmount: limitAmount,
    usedAmount: usedAmount,
    remainingAmount: remainingAmount,
    usedPercent: usedPercent,
    categories: analytics.categories,
  };
}

function handleUpdateBudget_(user, payload) {
  const monthYear = (payload && payload.monthYear) || Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM');
  const limitAmount = Number(payload && payload.limit_amount);

  if (isNaN(limitAmount) || limitAmount < 0) {
    throw new Error('Batas anggaran tidak valid.');
  }

  const rows = readSheetRows_(APP_CONFIG.SHEETS.BUDGETS);
  const existing = rows.filter(function (r) {
    return String(r.user_id) === String(user.user_id) && String(r.month_year) === String(monthYear);
  })[0];

  const now = new Date().toISOString();
  if (existing) {
    updateRowObject_(APP_CONFIG.SHEETS.BUDGETS, existing._rowIndex, {
      limit_amount: Math.round(limitAmount),
      updated_at: now,
    });
  } else {
    appendRowObject_(APP_CONFIG.SHEETS.BUDGETS, {
      budget_id: 'BDG-' + Utilities.getUuid().replace(/-/g, '').slice(0, 8).toUpperCase(),
      user_id: user.user_id,
      month_year: monthYear,
      limit_amount: Math.round(limitAmount),
      updated_at: now,
    });
  }

  return handleGetBudget_(user, { monthYear: monthYear });
}
