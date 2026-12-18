import { Account, JournalEntry, NeevDemoDatabase } from '../types';

export interface AccountBalanceRow {
  account: Account;
  openingDebit: number;
  openingCredit: number;
  periodDebit: number;
  periodCredit: number;
  closingDebit: number;
  closingCredit: number;
  netBalance: number; // positive means normal side balance
}

const isDebitNormal = (cat: Account['category']) => cat === 'Asset' || cat === 'Expense';

export function computeAccountBalances(
  accounts: Account[],
  journalEntries: JournalEntry[],
  branchId?: string,
  dateRange?: { from?: string; to?: string }
): AccountBalanceRow[] {
  const posted = journalEntries.filter((je) => {
    if (je.status !== 'Posted') return false;
    if (branchId && branchId !== 'all' && je.branchId !== branchId) return false;
    if (dateRange?.from && je.date < dateRange.from) return false;
    if (dateRange?.to && je.date > dateRange.to) return false;
    return true;
  });

  const periodDebits: Record<string, number> = {};
  const periodCredits: Record<string, number> = {};

  for (const entry of posted) {
    for (const line of entry.lines) {
      periodDebits[line.accountId] = (periodDebits[line.accountId] || 0) + line.debit;
      periodCredits[line.accountId] = (periodCredits[line.accountId] || 0) + line.credit;
    }
  }

  return accounts.map((acc) => {
    const debitNormal = isDebitNormal(acc.category);
    const openScaled = branchId && branchId !== 'all' && branchId !== 'br-sonipat-main' ? 0 : acc.openingBalance;
    const openingDebit = debitNormal ? openScaled : 0;
    const openingCredit = !debitNormal ? openScaled : 0;

    const pDr = periodDebits[acc.id] || 0;
    const pCr = periodCredits[acc.id] || 0;

    const rawNet = debitNormal
      ? openingDebit + pDr - openingCredit - pCr
      : openingCredit + pCr - openingDebit - pDr;

    let closingDebit = 0;
    let closingCredit = 0;
    if (debitNormal) {
      if (rawNet >= 0) closingDebit = rawNet;
      else closingCredit = Math.abs(rawNet);
    } else {
      if (rawNet >= 0) closingCredit = rawNet;
      else closingDebit = Math.abs(rawNet);
    }

    return {
      account: acc,
      openingDebit,
      openingCredit,
      periodDebit: pDr,
      periodCredit: pCr,
      closingDebit,
      closingCredit,
      netBalance: rawNet,
    };
  });
}

export function computeTrialBalance(
  accounts: Account[],
  journalEntries: JournalEntry[],
  branchId?: string,
  dateRange?: { from?: string; to?: string }
) {
  const rows = computeAccountBalances(accounts, journalEntries, branchId, dateRange);
  const totalDebits = rows.reduce((s, r) => s + r.closingDebit, 0);
  const totalCredits = rows.reduce((s, r) => s + r.closingCredit, 0);
  return {
    rows,
    totalDebits: Math.round(totalDebits * 100) / 100,
    totalCredits: Math.round(totalCredits * 100) / 100,
    isBalanced: Math.abs(totalDebits - totalCredits) < 0.01,
  };
}

export function computeProfitAndLoss(
  accounts: Account[],
  journalEntries: JournalEntry[],
  branchId?: string,
  dateRange?: { from?: string; to?: string }
) {
  const rows = computeAccountBalances(accounts, journalEntries, branchId, dateRange);
  const incomeRows = rows.filter((r) => r.account.category === 'Income');
  const expenseRows = rows.filter((r) => r.account.category === 'Expense');

  const totalIncome = incomeRows.reduce((s, r) => s + r.netBalance, 0);
  const totalExpenses = expenseRows.reduce((s, r) => s + r.netBalance, 0);
  const netSurplus = totalIncome - totalExpenses;

  return {
    incomeRows,
    expenseRows,
    totalIncome,
    totalExpenses,
    netSurplus,
  };
}

export function computeBalanceSheet(
  accounts: Account[],
  journalEntries: JournalEntry[],
  branchId?: string
) {
  const rows = computeAccountBalances(accounts, journalEntries, branchId);
  const pnl = computeProfitAndLoss(accounts, journalEntries, branchId);

  const assetRows = rows.filter((r) => r.account.category === 'Asset');
  const liabilityRows = rows.filter((r) => r.account.category === 'Liability');
  const equityRows = rows.filter((r) => r.account.category === 'Equity');

  const totalAssets = assetRows.reduce((s, r) => s + r.netBalance, 0);
  const totalLiabilities = liabilityRows.reduce((s, r) => s + r.netBalance, 0);
  const baseEquity = equityRows.reduce((s, r) => s + r.netBalance, 0);
  const totalEquityWithSurplus = baseEquity + pnl.netSurplus;

  return {
    assetRows,
    liabilityRows,
    equityRows,
    currentSurplus: pnl.netSurplus,
    totalAssets,
    totalLiabilities,
    totalEquityWithSurplus,
    totalLiabilitiesAndEquity: totalLiabilities + totalEquityWithSurplus,
    isBalanced: Math.abs(totalAssets - (totalLiabilities + totalEquityWithSurplus)) < 1,
  };
}

export function computeCashFlowStatement(
  accounts: Account[],
  journalEntries: JournalEntry[],
  branchId?: string
) {
  const cashAccIds = new Set(
    accounts.filter((a) => a.subType === 'Cash' || a.subType === 'Bank').map((a) => a.id)
  );
  const fixedAssetAccIds = new Set(accounts.filter((a) => a.subType === 'Fixed Asset').map((a) => a.id));

  const posted = journalEntries.filter(
    (je) => je.status === 'Posted' && (!branchId || branchId === 'all' || je.branchId === branchId)
  );

  let operatingInflows = 0;
  let operatingOutflows = 0;
  let investingOutflows = 0;

  for (const je of posted) {
    const hasFixedAsset = je.lines.some((l) => fixedAssetAccIds.has(l.accountId) && l.debit > 0);
    for (const line of je.lines) {
      if (!cashAccIds.has(line.accountId)) continue;
      if (je.voucherType === 'Contra') continue; // Cash <-> Bank transfer is cash-neutral
      if (line.debit > 0) operatingInflows += line.debit;
      if (line.credit > 0) {
        if (hasFixedAsset) investingOutflows += line.credit;
        else operatingOutflows += line.credit;
      }
    }
  }

  const openingCash = accounts
    .filter((a) => cashAccIds.has(a.id))
    .reduce((s, a) => s + (branchId && branchId !== 'all' && branchId !== 'br-sonipat-main' ? 0 : a.openingBalance), 0);
  const netCashFlow = operatingInflows - operatingOutflows - investingOutflows;

  return {
    openingCash,
    operatingInflows,
    operatingOutflows,
    netOperatingCash: operatingInflows - operatingOutflows,
    investingOutflows,
    netCashFlow,
    closingCash: openingCash + netCashFlow,
  };
}

export function computeExecutiveKPIs(db: NeevDemoDatabase, branchId: string = 'all') {
  const students = db.students.filter(
    (s) => branchId === 'all' || (s.branchId || 'br-sonipat-main') === branchId
  );
  const activeStudents = students.filter((s) => s.status === 'Active' && s.lifecycleStage !== 'Withdrawn');
  const withdrawnCount = students.filter((s) => s.lifecycleStage === 'Withdrawn' || s.status === 'Archived').length;
  const retentionRate = students.length
    ? Math.round(((students.length - withdrawnCount) / students.length) * 100)
    : 100;

  const newAdmissions = students.filter((s) => s.enrollmentDate >= '2026-01-01').length;
  const enquiries = db.enquiries.filter(
    (e) => branchId === 'all' || (e.branchId || 'br-sonipat-main') === branchId
  );
  const enrolledEnq = enquiries.filter((e) => e.stage === 'Enrolled').length;
  const conversionRate = enquiries.length ? Math.round((enrolledEnq / enquiries.length) * 100) : 0;

  const pnl = computeProfitAndLoss(db.accounts, db.journalEntries, branchId);
  const bs = computeBalanceSheet(db.accounts, db.journalEntries, branchId);

  const cashAndBankBalance = bs.assetRows
    .filter((r) => r.account.subType === 'Cash' || r.account.subType === 'Bank')
    .reduce((s, r) => s + r.netBalance, 0);

  const outstandingFees = students.reduce(
    (s, st) => s + Math.max(0, st.totalFee - st.discountAmount - st.paidFee),
    0
  );

  const paidPayroll = db.payrollRuns
    .filter((pr) => (pr.status === 'Paid' || pr.status === 'Approved') && (branchId === 'all' || pr.branchId === branchId))
    .reduce((s, pr) => s + pr.totalNet, 0);

  const totalBatchCap = db.batches.reduce((s, b) => s + b.capacity, 0);
  const totalBatchEnrolled = db.batches.reduce((s, b) => s + b.enrolledCount, 0);
  const batchOccupancy = totalBatchCap ? Math.round((totalBatchEnrolled / totalBatchCap) * 100) : 0;

  const activeFac = db.faculty.filter((f) => f.employmentStatus !== 'On Leave').length;
  const scheduledSlots = db.timetable.length;
  const facultyUtilization = activeFac ? Math.min(100, Math.round((scheduledSlots / (activeFac * 6)) * 100)) : 0;

  const avgStudentAttendance = activeStudents.length
    ? Math.round(activeStudents.reduce((s, st) => s + st.attendancePercent, 0) / activeStudents.length)
    : 0;

  const avgExamScore = activeStudents.length
    ? Math.round(activeStudents.reduce((s, st) => s + st.latestScorePercent, 0) / activeStudents.length)
    : 0;

  const campaigns = db.campaigns.filter((c) => branchId === 'all' || c.branchId === branchId);
  const totalCampaignSpend = campaigns.reduce((s, c) => s + c.spendInr, 0);
  const totalCampaignAdmissions = campaigns.reduce((s, c) => s + c.admissionsConverted, 0);
  const avgCourseFee = db.courses.length
    ? db.courses.reduce((s, c) => s + c.feeTotal, 0) / db.courses.length
    : 75000;
  const marketingROI = totalCampaignSpend
    ? Math.round(((totalCampaignAdmissions * avgCourseFee - totalCampaignSpend) / totalCampaignSpend) * 100)
    : 0;

  const vendorPayables = db.vendors.reduce((s, v) => s + v.outstandingPayable, 0);
  const pendingExpenses = db.expenses
    .filter((e) => e.status === 'Finance Approved' || e.status === 'Manager Approved' || e.status === 'Submitted')
    .reduce((s, e) => s + e.amount, 0);
  const draftPayroll = db.payrollRuns
    .filter((pr) => pr.status === 'Draft' || pr.status === 'In Review')
    .reduce((s, pr) => s + pr.totalNet, 0);

  return {
    activeStudents: activeStudents.length,
    newAdmissions,
    retentionRate,
    conversionRate,
    totalRevenue: pnl.totalIncome,
    totalExpenses: pnl.totalExpenses,
    operatingSurplus: pnl.netSurplus,
    outstandingFees,
    payrollExpenditure: paidPayroll,
    cashAndBankBalance,
    batchOccupancy,
    facultyUtilization,
    studentAttendance: avgStudentAttendance,
    examPerformance: avgExamScore,
    marketingROI,
    totalCampaignSpend,
    totalCampaignAdmissions,
    upcomingObligations: vendorPayables + pendingExpenses + draftPayroll,
    vendorPayables,
    pendingExpenses,
    draftPayroll,
  };
}

export function computeCourseProfitability(db: NeevDemoDatabase, branchId: string = 'all') {
  return db.courses.map((c) => {
    const stuList = db.students.filter(
      (s) => s.courseId === c.id && (branchId === 'all' || (s.branchId || 'br-sonipat-main') === branchId)
    );
    const collectedRevenue = stuList.reduce((s, st) => s + st.paidFee, 0);
    const billedRevenue = stuList.reduce((s, st) => s + Math.max(0, st.totalFee - st.discountAmount), 0);
    const estimatedFacultyCost = stuList.length * 14500; // proportional faculty & study module cost
    const netSurplus = collectedRevenue - estimatedFacultyCost;
    return {
      courseId: c.id,
      shortCode: c.shortCode,
      title: c.title,
      category: c.category,
      students: stuList.length,
      billedRevenue,
      collectedRevenue,
      estimatedCost: estimatedFacultyCost,
      netSurplus,
    };
  });
}

export function computeReceivablesAgeing(db: NeevDemoDatabase, branchId: string = 'all') {
  const today = new Date().getTime();
  const buckets = { current: 0, d30: 0, d60: 0, d90Plus: 0 };

  const studentSet = new Set(
    db.students
      .filter((s) => branchId === 'all' || (s.branchId || 'br-sonipat-main') === branchId)
      .map((s) => s.id)
  );

  for (const inst of db.installments) {
    if (inst.status === 'Paid' || !studentSet.has(inst.studentId)) continue;
    const diffDays = Math.floor((today - new Date(inst.dueDate).getTime()) / 86400000);
    if (diffDays <= 0) buckets.current += inst.amount;
    else if (diffDays <= 30) buckets.d30 += inst.amount;
    else if (diffDays <= 60) buckets.d60 += inst.amount;
    else buckets.d90Plus += inst.amount;
  }

  return buckets;
}
