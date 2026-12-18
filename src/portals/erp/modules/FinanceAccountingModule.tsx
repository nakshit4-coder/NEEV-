import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Lock,
  Plus,
  Printer,
  RotateCcw,
  ShieldCheck,
  Unlock,
  X,
} from 'lucide-react';
import { PortalCard, PortalPageHeader, PortalStatCard } from '../../../components/portal/PortalUI';
import { useAuth } from '../../../contexts/AuthContext';
import { useStore } from '../../../contexts/StoreContext';
import {
  computeBalanceSheet,
  computeCashFlowStatement,
  computeProfitAndLoss,
  computeReceivablesAgeing,
  computeTrialBalance,
} from '../../../services/financialReports';
import { ExpenseCategoryConfig, JournalVoucherType } from '../../../types';
import { downloadCSV, formatDateIN, formatINR, todayISO } from '../../../utils/format';
import { ErpModuleProps } from '../erpTypes';

export const FinanceAccountingModule: React.FC<ErpModuleProps> = ({
  branchId,
  financialYearId,
  can,
}) => {
  const { user } = useAuth();
  const {
    db,
    postJournalEntry,
    reverseJournalEntry,
    togglePeriodLock,
    reconcileBankItem,
    recordPayment,
    issueFeeRefund,
    upsertFeeStructure,
    submitExpense,
    advanceExpenseWorkflow,
    pushToast,
  } = useStore();

  const [tab, setTab] = useState<'fees' | 'journal' | 'expenses' | 'statements' | 'bank'>('fees');
  const [statementTab, setStatementTab] = useState<'tb' | 'pnl' | 'bs' | 'cf'>('tb');

  // Journal Voucher Modal
  const [showJvModal, setShowJvModal] = useState(false);
  const [jvDate, setJvDate] = useState(todayISO());
  const [jvType, setJvType] = useState<JournalVoucherType>('Journal');
  const [jvNarration, setJvNarration] = useState('');
  const [debitAccId, setDebitAccId] = useState(db.accounts[0]?.id || 'acc-1020');
  const [creditAccId, setCreditAccId] = useState(db.accounts.find((a) => a.category === 'Income')?.id || 'acc-4010');
  const [jvAmount, setJvAmount] = useState(5000);

  // Quick Fee Collect Modal
  const [feeStuId, setFeeStuId] = useState(db.students[0]?.id || '');
  const [feeAmount, setFeeAmount] = useState(15000);
  const [feeMode, setFeeMode] = useState<'UPI' | 'Cash' | 'Bank Transfer'>('UPI');

  // Refund form
  const [refundStuId, setRefundStuId] = useState(db.students[0]?.id || '');
  const [refundAmt, setRefundAmt] = useState(5000);
  const [refundReason, setRefundReason] = useState('Course drop / fee adjustment');

  // Expense form
  const [expForm, setExpForm] = useState({
    category: 'Electricity' as ExpenseCategoryConfig['name'],
    department: 'Operations',
    vendorName: '',
    amount: 4500,
    paymentMethod: 'Bank Transfer' as const,
    description: '',
  });

  // Fee Structure editor
  const [editingGstId, setEditingGstId] = useState<string | null>(null);
  const [printInvoiceId, setPrintInvoiceId] = useState<string | null>(null);

  const tb = useMemo(() => computeTrialBalance(db.accounts, db.journalEntries, branchId), [db.accounts, db.journalEntries, branchId]);
  const pnl = useMemo(() => computeProfitAndLoss(db.accounts, db.journalEntries, branchId), [db.accounts, db.journalEntries, branchId]);
  const bs = useMemo(() => computeBalanceSheet(db.accounts, db.journalEntries, branchId), [db.accounts, db.journalEntries, branchId]);
  const cf = useMemo(() => computeCashFlowStatement(db.accounts, db.journalEntries, branchId), [db.accounts, db.journalEntries, branchId]);
  const ageing = useMemo(() => computeReceivablesAgeing(db, branchId), [db, branchId]);

  const handlePostJv = (e: React.FormEvent) => {
    e.preventDefault();
    if (debitAccId === creditAccId) {
      pushToast('Same Debit & Credit Account', 'Select two distinct ledger accounts.', 'error');
      return;
    }
    const res = postJournalEntry({
      date: jvDate,
      branchId: branchId === 'all' ? 'br-sonipat-main' : branchId,
      financialYearId,
      voucherType: jvType,
      referenceModule: 'manual_voucher',
      narration: jvNarration || `${jvType} voucher`,
      status: 'Posted',
      createdBy: user?.name || 'Accountant',
      lines: [
        { id: `jl-dr-${Date.now()}`, accountId: debitAccId, description: jvNarration || 'Debit entry', debit: Number(jvAmount), credit: 0 },
        { id: `jl-cr-${Date.now()}`, accountId: creditAccId, description: jvNarration || 'Credit entry', debit: 0, credit: Number(jvAmount) },
      ],
    });
    if (res.ok) {
      setShowJvModal(false);
      setJvNarration('');
    }
  };

  const printInvoice = db.invoices.find((i) => i.id === printInvoiceId);

  return (
    <div className="space-y-6">
      <PortalPageHeader
        kicker="Double-Entry General Ledger & Billing"
        title="Finance, Fee Management & Accounting"
        subtitle="Balanced debit/credit ledger (Assets = Liabilities + Equity), immutable posted vouchers with reversal audit trail, GST-configurable fee structures, and automated bank reconciliation."
        actions={
          <div className="flex flex-wrap gap-2">
            {can('export') && (
              <button
                onClick={() =>
                  downloadCSV(
                    `neev-trial-balance-${todayISO()}.csv`,
                    tb.rows.map((r) => ({
                      AccountCode: r.account.code,
                      AccountName: r.account.name,
                      Category: r.account.category,
                      ClosingDebit: r.closingDebit,
                      ClosingCredit: r.closingCredit,
                    }))
                  )
                }
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" /> Export Trial Balance
              </button>
            )}
            {can('create') && (
              <button
                onClick={() => setShowJvModal(true)}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#0B1739] hover:bg-[#162961] text-white text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" /> Post Journal Voucher
              </button>
            )}
          </div>
        }
      />

      {/* Accounting Integrity Banner */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <PortalStatCard
          label="Trial Balance Integrity"
          value={tb.isBalanced ? 'BALANCED' : 'VARIANCE'}
          sub={`Dr ${formatINR(tb.totalDebits)} = Cr ${formatINR(tb.totalCredits)}`}
          tone={tb.isBalanced ? 'emerald' : 'rose'}
        />
        <PortalStatCard label="Recognized Income (P&L)" value={formatINR(pnl.totalIncome)} tone="blue" />
        <PortalStatCard label="Operating Surplus (P&L)" value={formatINR(pnl.netSurplus)} tone={pnl.netSurplus >= 0 ? 'emerald' : 'rose'} />
        <PortalStatCard label="Cash & Bank Closing" value={formatINR(cf.closingCash)} sub="From Cash Flow Statement" />
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3 text-xs">
        {(
          [
            { id: 'fees', label: 'Fee Ledger, Invoices & Structures' },
            { id: 'journal', label: `Journal & General Ledger (${db.journalEntries.length})` },
            { id: 'expenses', label: `Expenses & Workflows (${db.expenses.length})` },
            { id: 'statements', label: 'Financial Statements (TB / P&L / BS / CF)' },
            { id: 'bank', label: 'Bank Recon & Period Locking' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-lg font-semibold ${
              tab === t.id
                ? 'bg-[#0B1739] text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: FEE MANAGEMENT */}
      {tab === 'fees' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <PortalCard title="Collect Fee & Auto-Post GL Receipt" className="lg:col-span-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  recordPayment({
                    studentId: feeStuId,
                    amount: Number(feeAmount),
                    mode: feeMode,
                    purpose: 'Installment',
                    status: 'Success',
                    recordedBy: user?.name || 'Accountant',
                  });
                }}
                className="space-y-3 text-xs"
              >
                <select
                  value={feeStuId}
                  onChange={(e) => setFeeStuId(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  {db.students.slice(0, 35).map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} (Due {formatINR(Math.max(0, s.totalFee - s.discountAmount - s.paidFee))})
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="number"
                    min={100}
                    value={feeAmount}
                    onChange={(e) => setFeeAmount(Number(e.target.value))}
                    className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num"
                  />
                  <select
                    value={feeMode}
                    onChange={(e) => setFeeMode(e.target.value as 'UPI' | 'Cash' | 'Bank Transfer')}
                    className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                  >
                    <option value="UPI">UPI</option>
                    <option value="Cash">Cash</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={!can('create')}
                  className="w-full h-9 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                >
                  Collect Fee & Post Cash/Bank GL
                </button>
              </form>

              <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
                <p className="font-bold text-slate-800 dark:text-slate-200">Issue Fee Refund (Credit Note GL)</p>
                <select
                  value={refundStuId}
                  onChange={(e) => setRefundStuId(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  {db.students.slice(0, 20).map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} (Paid {formatINR(s.paidFee)})
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    value={refundAmt}
                    onChange={(e) => setRefundAmt(Number(e.target.value))}
                    className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num"
                  />
                  <button
                    disabled={!can('approve')}
                    onClick={() => issueFeeRefund(refundStuId, Number(refundAmt), refundReason, user?.name || 'Accountant')}
                    className="h-8 rounded-lg border border-rose-300 text-rose-600 font-semibold hover:bg-rose-50"
                  >
                    Process Refund
                  </button>
                </div>
                <input
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  placeholder="Refund reason"
                  className="w-full h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
            </PortalCard>

            <PortalCard title="Student Invoices & Receivables Ageing" className="lg:col-span-8">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800">
                  <span className="text-slate-400 block">Not Yet Due</span>
                  <span className="font-mono-num font-bold">{formatINR(ageing.current)}</span>
                </div>
                <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30">
                  <span className="text-amber-700 dark:text-amber-300 block">1–30 Days</span>
                  <span className="font-mono-num font-bold">{formatINR(ageing.d30)}</span>
                </div>
                <div className="p-2.5 rounded-lg bg-orange-50 dark:bg-orange-950/30">
                  <span className="text-orange-700 dark:text-orange-300 block">31–60 Days</span>
                  <span className="font-mono-num font-bold">{formatINR(ageing.d60)}</span>
                </div>
                <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/30">
                  <span className="text-rose-700 dark:text-rose-300 block">90+ Days</span>
                  <span className="font-mono-num font-bold">{formatINR(ageing.d90Plus)}</span>
                </div>
              </div>

              <div className="overflow-x-auto max-h-80">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                      <th className="py-2 pr-3">Invoice #</th>
                      <th className="py-2 px-3">Student</th>
                      <th className="py-2 px-3 text-right">Net Amount</th>
                      <th className="py-2 px-3 text-right">Paid</th>
                      <th className="py-2 px-3">Status</th>
                      <th className="py-2 pl-3 text-right">Print</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {db.invoices.slice(0, 25).map((inv) => (
                      <tr key={inv.id}>
                        <td className="py-2 pr-3 font-mono-num font-semibold">{inv.invoiceNumber}</td>
                        <td className="py-2 px-3">{db.students.find((s) => s.id === inv.studentId)?.name || inv.studentId}</td>
                        <td className="py-2 px-3 text-right font-mono-num">{formatINR(inv.netAmount)}</td>
                        <td className="py-2 px-3 text-right font-mono-num text-emerald-600">{formatINR(inv.paidAmount)}</td>
                        <td className="py-2 px-3 font-semibold">{inv.status}</td>
                        <td className="py-2 pl-3 text-right">
                          <button
                            onClick={() => setPrintInvoiceId(inv.id)}
                            className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold inline-flex items-center gap-1"
                          >
                            <Printer className="w-3 h-3" /> Print
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </PortalCard>
          </div>

          <PortalCard title="Configurable Course Fee Structures (Tax / GST Notice: Configurable Rates)" subtitle="Admission, Tuition, Registration, Exam & Study Material split">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2 pr-3">Course</th>
                    <th className="py-2 px-3 text-right">Admission</th>
                    <th className="py-2 px-3 text-right">Tuition</th>
                    <th className="py-2 px-3 text-right">Material</th>
                    <th className="py-2 px-3 text-right">GST % (Config)</th>
                    <th className="py-2 pl-3 text-right">Late Fee / Day</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {db.feeStructures.map((fs) => {
                    const crs = db.courses.find((c) => c.id === fs.courseId);
                    return (
                      <tr key={fs.id}>
                        <td className="py-2.5 pr-3 font-semibold">{crs?.title || fs.courseId}</td>
                        <td className="py-2.5 px-3 text-right font-mono-num">{formatINR(fs.admissionFee)}</td>
                        <td className="py-2.5 px-3 text-right font-mono-num">{formatINR(fs.tuitionFee)}</td>
                        <td className="py-2.5 px-3 text-right font-mono-num">{formatINR(fs.studyMaterialFee)}</td>
                        <td className="py-2.5 px-3 text-right font-mono-num">
                          {editingGstId === fs.id ? (
                            <input
                              type="number"
                              defaultValue={fs.gstRatePercent}
                              onBlur={(e) => {
                                upsertFeeStructure({ ...fs, gstRatePercent: Number(e.target.value), gstApplicable: Number(e.target.value) > 0 });
                                setEditingGstId(null);
                              }}
                              className="w-14 h-7 px-1 rounded border border-slate-300 text-right"
                              autoFocus
                            />
                          ) : (
                            <button onClick={() => can('edit') && setEditingGstId(fs.id)} className="underline text-[#2563EB]">
                              {fs.gstRatePercent}%
                            </button>
                          )}
                        </td>
                        <td className="py-2.5 pl-3 text-right font-mono-num">{formatINR(fs.lateFeePerDay)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </PortalCard>
        </div>
      )}

      {/* TAB 2: JOURNAL & GENERAL LEDGER */}
      {tab === 'journal' && (
        <PortalCard
          title="General Ledger Journal Entries (Immutable Posted Books)"
          subtitle="Posted entries enforce Debits === Credits and cannot be silently edited or deleted. Use controlled reversal for corrections."
        >
          <div className="space-y-3">
            {db.journalEntries.slice(0, 35).map((je) => {
              const drTotal = je.lines.reduce((s, l) => s + l.debit, 0);
              return (
                <div key={je.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num font-bold text-[#0B1739] dark:text-white">{je.entryNumber}</span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-semibold">{je.voucherType}</span>
                      <span className={je.status === 'Reversed' ? 'text-rose-600 font-semibold' : 'text-emerald-600 font-semibold'}>
                        {je.status}
                      </span>
                      <span className="text-slate-400">{formatDateIN(je.date)}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono-num font-bold">{formatINR(drTotal)}</span>
                      {je.status === 'Posted' && !je.reversesEntryId && can('approve') && (
                        <button
                          onClick={() => reverseJournalEntry(je.id, 'Controlled accounting reversal', user?.name || 'Accountant')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-rose-200 text-rose-600 hover:bg-rose-50 text-[11px] font-semibold"
                        >
                          <RotateCcw className="w-3 h-3" /> Reverse Entry
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300">{je.narration}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1 text-[11px] bg-slate-50 dark:bg-slate-800/40 p-2 rounded-lg">
                    {je.lines.map((l) => {
                      const acc = db.accounts.find((a) => a.id === l.accountId);
                      return (
                        <div key={l.id} className="flex justify-between">
                          <span className="truncate">
                            {acc?.code} · {acc?.name || l.accountId}
                          </span>
                          <span className="font-mono-num font-semibold">
                            {l.debit > 0 ? `Dr ${formatINR(l.debit)}` : `Cr ${formatINR(l.credit)}`}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </PortalCard>
      )}

      {/* TAB 3: EXPENSES & MULTI-STAGE WORKFLOW */}
      {tab === 'expenses' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <PortalCard title="Submit Expense Claim" className="lg:col-span-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitExpense({
                  ...expForm,
                  branchId: branchId === 'all' ? 'br-sonipat-main' : branchId,
                  date: todayISO(),
                  submittedByUserId: user?.id || 'usr-acc',
                  submittedByName: user?.name || 'Staff',
                });
                setExpForm({ ...expForm, vendorName: '', description: '' });
              }}
              className="space-y-3 text-xs"
            >
              <select
                value={expForm.category}
                onChange={(e) => setExpForm({ ...expForm, category: e.target.value as ExpenseCategoryConfig['name'] })}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                {db.expenseCategories.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
              <input
                required
                placeholder="Vendor / Payee Name"
                value={expForm.vendorName}
                onChange={(e) => setExpForm({ ...expForm, vendorName: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <input
                type="number"
                required
                min={1}
                placeholder="Amount INR"
                value={expForm.amount}
                onChange={(e) => setExpForm({ ...expForm, amount: Number(e.target.value) })}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num"
              />
              <input
                required
                placeholder="Expense justification"
                value={expForm.description}
                onChange={(e) => setExpForm({ ...expForm, description: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <button type="submit" disabled={!can('create')} className="w-full h-9 rounded-lg bg-[#0B1739] text-white font-semibold">
                Submit for Manager Approval
              </button>
            </form>
          </PortalCard>

          <PortalCard title="Expense Approval & GL Disbursement Pipeline" subtitle="Segregation of Duties enforced (submitter cannot approve)" className="lg:col-span-8">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2 pr-3">Code & Payee</th>
                    <th className="py-2 px-3">Category</th>
                    <th className="py-2 px-3 text-right">Amount</th>
                    <th className="py-2 px-3">Workflow Stage</th>
                    <th className="py-2 pl-3 text-right">Advance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {db.expenses.map((ex) => (
                    <tr key={ex.id}>
                      <td className="py-2.5 pr-3">
                        <p className="font-semibold text-slate-900 dark:text-white">{ex.vendorName}</p>
                        <p className="font-mono-num text-[11px] text-slate-400">{ex.expenseCode} · by {ex.submittedByName}</p>
                      </td>
                      <td className="py-2.5 px-3">{ex.category}</td>
                      <td className="py-2.5 px-3 text-right font-mono-num font-bold">{formatINR(ex.amount)}</td>
                      <td className="py-2.5 px-3 font-semibold text-[#2563EB]">{ex.status}</td>
                      <td className="py-2.5 pl-3 text-right space-x-1">
                        {ex.status === 'Submitted' && can('approve') && (
                          <button
                            onClick={() => advanceExpenseWorkflow(ex.id, 'Manager Approved', user!.id, user!.name, user!.role)}
                            className="px-2 py-1 rounded bg-blue-600 text-white text-[11px] font-semibold"
                          >
                            Manager Approve
                          </button>
                        )}
                        {ex.status === 'Manager Approved' && can('approve') && (
                          <button
                            onClick={() => advanceExpenseWorkflow(ex.id, 'Finance Approved', user!.id, user!.name, user!.role)}
                            className="px-2 py-1 rounded bg-amber-600 text-white text-[11px] font-semibold"
                          >
                            Finance Approve
                          </button>
                        )}
                        {ex.status === 'Finance Approved' && can('approve') && (
                          <button
                            onClick={() => advanceExpenseWorkflow(ex.id, 'Paid', user!.id, user!.name, user!.role)}
                            className="px-2 py-1 rounded bg-emerald-600 text-white text-[11px] font-semibold"
                          >
                            Pay & Post GL
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </PortalCard>
        </div>
      )}

      {/* TAB 4: FINANCIAL STATEMENTS */}
      {tab === 'statements' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2 text-xs">
            {(
              [
                { id: 'tb', label: 'Trial Balance' },
                { id: 'pnl', label: 'Profit & Loss Statement' },
                { id: 'bs', label: 'Balance Sheet' },
                { id: 'cf', label: 'Cash Flow Statement' },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                onClick={() => setStatementTab(s.id)}
                className={`px-3 py-1.5 rounded-lg font-semibold ${
                  statementTab === s.id ? 'bg-[#2563EB] text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {statementTab === 'tb' && (
            <PortalCard title="Trial Balance (GL Derived)" rightSlot={<span className="text-xs font-bold text-emerald-600">{tb.isBalanced ? 'Balanced' : 'Unbalanced'}</span>}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                      <th className="py-2 pr-3">Code</th>
                      <th className="py-2 px-3">Account Name</th>
                      <th className="py-2 px-3">Category</th>
                      <th className="py-2 px-3 text-right">Closing Debit</th>
                      <th className="py-2 pl-3 text-right">Closing Credit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {tb.rows.map((r) => (
                      <tr key={r.account.id}>
                        <td className="py-2 pr-3 font-mono-num text-slate-400">{r.account.code}</td>
                        <td className="py-2 px-3 font-medium">{r.account.name}</td>
                        <td className="py-2 px-3 text-slate-500">{r.account.category}</td>
                        <td className="py-2 px-3 text-right font-mono-num">{r.closingDebit > 0 ? formatINR(r.closingDebit) : '—'}</td>
                        <td className="py-2 pl-3 text-right font-mono-num">{r.closingCredit > 0 ? formatINR(r.closingCredit) : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-slate-300 dark:border-slate-700 font-bold">
                      <td colSpan={3} className="py-2.5">TOTAL TRIAL BALANCE</td>
                      <td className="py-2.5 px-3 text-right font-mono-num">{formatINR(tb.totalDebits)}</td>
                      <td className="py-2.5 pl-3 text-right font-mono-num">{formatINR(tb.totalCredits)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </PortalCard>
          )}

          {statementTab === 'pnl' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <PortalCard title="Income Accounts">
                <div className="space-y-2 text-xs">
                  {pnl.incomeRows.map((r) => (
                    <div key={r.account.id} className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                      <span>{r.account.name}</span>
                      <span className="font-mono-num font-semibold">{formatINR(r.netBalance)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between pt-2 font-bold text-emerald-600">
                    <span>Total Income</span>
                    <span className="font-mono-num">{formatINR(pnl.totalIncome)}</span>
                  </div>
                </div>
              </PortalCard>
              <PortalCard title="Expense Accounts">
                <div className="space-y-2 text-xs">
                  {pnl.expenseRows.map((r) => (
                    <div key={r.account.id} className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                      <span>{r.account.name}</span>
                      <span className="font-mono-num font-semibold">{formatINR(r.netBalance)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between pt-2 font-bold text-rose-600">
                    <span>Total Expenses</span>
                    <span className="font-mono-num">{formatINR(pnl.totalExpenses)}</span>
                  </div>
                  <div className="flex justify-between pt-3 border-t border-slate-200 dark:border-slate-700 font-bold text-sm">
                    <span>Net Surplus / (Deficit)</span>
                    <span className="font-mono-num">{formatINR(pnl.netSurplus)}</span>
                  </div>
                </div>
              </PortalCard>
            </div>
          )}

          {statementTab === 'bs' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <PortalCard title="Assets">
                <div className="space-y-2 text-xs">
                  {bs.assetRows.map((r) => (
                    <div key={r.account.id} className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                      <span>{r.account.name}</span>
                      <span className="font-mono-num font-semibold">{formatINR(r.netBalance)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between pt-2 font-bold text-sm">
                    <span>Total Assets</span>
                    <span className="font-mono-num">{formatINR(bs.totalAssets)}</span>
                  </div>
                </div>
              </PortalCard>
              <PortalCard title="Liabilities & Equity">
                <div className="space-y-2 text-xs">
                  {bs.liabilityRows.map((r) => (
                    <div key={r.account.id} className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                      <span>{r.account.name}</span>
                      <span className="font-mono-num font-semibold">{formatINR(r.netBalance)}</span>
                    </div>
                  ))}
                  {bs.equityRows.map((r) => (
                    <div key={r.account.id} className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                      <span>{r.account.name}</span>
                      <span className="font-mono-num font-semibold">{formatINR(r.netBalance)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                    <span>Current Period Surplus (P&L)</span>
                    <span className="font-mono-num font-semibold text-emerald-600">{formatINR(bs.currentSurplus)}</span>
                  </div>
                  <div className="flex justify-between pt-2 font-bold text-sm">
                    <span>Total Liabilities + Equity</span>
                    <span className="font-mono-num">{formatINR(bs.totalLiabilitiesAndEquity)}</span>
                  </div>
                </div>
              </PortalCard>
            </div>
          )}

          {statementTab === 'cf' && (
            <PortalCard title="Cash Flow Statement (Cash + Bank Ledger)">
              <div className="max-w-lg space-y-2.5 text-xs">
                <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span>Opening Cash & Bank Balance</span>
                  <span className="font-mono-num font-semibold">{formatINR(cf.openingCash)}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span>Operating Fee & Receipt Inflows</span>
                  <span className="font-mono-num text-emerald-600 font-semibold">+ {formatINR(cf.operatingInflows)}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span>Operating Payroll, Vendor & Expense Outflows</span>
                  <span className="font-mono-num text-rose-600 font-semibold">- {formatINR(cf.operatingOutflows)}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                  <span>Investing Capital Purchases</span>
                  <span className="font-mono-num text-rose-600 font-semibold">- {formatINR(cf.investingOutflows)}</span>
                </div>
                <div className="flex justify-between pt-2 font-bold text-sm">
                  <span>Closing Cash & Bank Balance</span>
                  <span className="font-mono-num text-[#0B1739] dark:text-white">{formatINR(cf.closingCash)}</span>
                </div>
              </div>
            </PortalCard>
          )}
        </div>
      )}

      {/* TAB 5: BANK RECONCILIATION & PERIOD LOCKING */}
      {tab === 'bank' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <PortalCard title="Bank Statement Reconciliation" className="lg:col-span-7">
            <div className="space-y-2.5 text-xs">
              {db.bankReconciliations.map((item) => (
                <div key={item.id} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{item.particulars}</p>
                    <p className="font-mono-num text-[11px] text-slate-400">
                      {formatDateIN(item.date)} · Ref {item.referenceNo}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`font-mono-num font-bold ${item.amount >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {formatINR(item.amount)}
                    </span>
                    {item.reconciled ? (
                      <span className="text-emerald-600 font-semibold inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Reconciled
                      </span>
                    ) : (
                      <button
                        disabled={!can('edit')}
                        onClick={() => reconcileBankItem(item.id, db.journalEntries[0]?.id)}
                        className="px-2.5 py-1 rounded bg-[#0B1739] text-white text-[11px] font-semibold"
                      >
                        Match & Reconcile
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </PortalCard>

          <PortalCard title="Accounting Period Locking" subtitle="Locked periods block new journal postings or reversals" className="lg:col-span-5">
            <div className="space-y-2 text-xs">
              {db.financialPeriods.map((p) => (
                <div key={p.id} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <p className="font-semibold">{p.displayName}</p>
                    <p className="text-[11px] text-slate-400">
                      {p.locked ? `Locked by ${p.lockedBy}` : 'Open for posting'}
                    </p>
                  </div>
                  <button
                    disabled={!can('manage')}
                    onClick={() => togglePeriodLock(p.id, user?.name || 'Director')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded font-semibold ${
                      p.locked ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {p.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                    {p.locked ? 'Unlock' : 'Lock'}
                  </button>
                </div>
              ))}
            </div>
          </PortalCard>
        </div>
      )}

      {/* Post Balanced Journal Voucher Modal */}
      {showJvModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-[#0B1739] dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" /> Post Double-Entry Voucher
              </h3>
              <button onClick={() => setShowJvModal(false)}><X className="w-4 h-4" /></button>
            </div>
            <form onSubmit={handlePostJv} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="date"
                  value={jvDate}
                  onChange={(e) => setJvDate(e.target.value)}
                  className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
                <select
                  value={jvType}
                  onChange={(e) => setJvType(e.target.value as JournalVoucherType)}
                  className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value="Journal">Journal</option>
                  <option value="Contra">Contra (Cash/Bank)</option>
                  <option value="Adjustment">Adjustment</option>
                  <option value="Debit Note">Debit Note</option>
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Debit Account</label>
                <select
                  value={debitAccId}
                  onChange={(e) => setDebitAccId(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  {db.accounts.map((a) => (
                    <option key={a.id} value={a.id}>{a.code} · {a.name} ({a.category})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Credit Account</label>
                <select
                  value={creditAccId}
                  onChange={(e) => setCreditAccId(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  {db.accounts.map((a) => (
                    <option key={a.id} value={a.id}>{a.code} · {a.name} ({a.category})</option>
                  ))}
                </select>
              </div>
              <input
                type="number"
                min={1}
                required
                placeholder="Balanced Amount INR"
                value={jvAmount}
                onChange={(e) => setJvAmount(Number(e.target.value))}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num"
              />
              <input
                required
                placeholder="Narration"
                value={jvNarration}
                onChange={(e) => setJvNarration(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <button type="submit" className="w-full h-9 rounded-lg bg-[#0B1739] text-white font-semibold">
                Post Balanced Journal Entry
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Printable Invoice Preview */}
      {printInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-display font-bold text-base">{printInvoice.invoiceNumber}</h3>
              <button onClick={() => setPrintInvoiceId(null)}><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-2 text-xs">
              <p><strong>Student:</strong> {db.students.find((s) => s.id === printInvoice.studentId)?.name}</p>
              <p><strong>Date:</strong> {formatDateIN(printInvoice.issueDate)} · Due {formatDateIN(printInvoice.dueDate)}</p>
              <div className="border-t pt-2 space-y-1">
                {printInvoice.items.map((it) => (
                  <div key={it.label} className="flex justify-between">
                    <span>{it.label}</span>
                    <span className="font-mono-num">{formatINR(it.amount)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t pt-2 flex justify-between font-bold">
                <span>Net Payable</span>
                <span className="font-mono-num">{formatINR(printInvoice.netAmount)}</span>
              </div>
            </div>
            <button onClick={() => window.print()} className="w-full h-9 rounded-lg bg-[#0B1739] text-white text-xs font-semibold">
              Print Invoice
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
