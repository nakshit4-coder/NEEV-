import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Download,
  FileSpreadsheet,
  LayoutDashboard,
  PlusCircle,
  Printer,
  Search,
} from 'lucide-react';
import { PortalLayout, PortalNavItem } from '../../layouts/PortalLayout';
import { useAuth } from '../../contexts/AuthContext';
import { useStore } from '../../contexts/StoreContext';
import { ReceiptModal } from '../../components/ReceiptModal';
import { PaymentTransaction } from '../../types';
import { downloadCSV, formatDateIN, formatINR } from '../../utils/format';
import { PortalCard, PortalPageHeader, PortalStatCard } from '../../components/portal/PortalUI';

interface Props {
  onOpenSearch: () => void;
  onOpenAI: () => void;
}

const NAV_ITEMS: PortalNavItem[] = [
  { id: 'overview', label: 'Finance Overview', icon: <LayoutDashboard className="w-4 h-4" />, group: 'Finance' },
  { id: 'collect', label: 'Record Payment', icon: <PlusCircle className="w-4 h-4" />, group: 'Finance' },
  { id: 'transactions', label: 'Transactions & Verify', icon: <CreditCard className="w-4 h-4" />, group: 'Ledger' },
  { id: 'ledger', label: 'Student Fee Ledger', icon: <FileSpreadsheet className="w-4 h-4" />, group: 'Ledger' },
];

export const AccountantPortal: React.FC<Props> = ({ onOpenSearch, onOpenAI }) => {
  const { user } = useAuth();
  const { db, recordPayment, verifyPayment, pushToast } = useStore();
  const [activeTab, setActiveTab] = useState('overview');
  const [receiptTx, setReceiptTx] = useState<PaymentTransaction | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Manual Payment Entry
  const [stuId, setStuId] = useState(db.students[0].id);
  const [amount, setAmount] = useState(15000);
  const [mode, setMode] = useState<PaymentTransaction['mode']>('Cash');
  const [purpose, setPurpose] = useState<PaymentTransaction['purpose']>('Installment');

  const totalCollected = useMemo(
    () => db.payments.filter((p) => p.status === 'Success').reduce((s, p) => s + p.amount, 0),
    [db.payments]
  );
  const totalOutstanding = useMemo(
    () =>
      db.students.reduce(
        (s, st) => s + Math.max(0, st.totalFee - st.discountAmount - st.paidFee),
        0
      ),
    [db.students]
  );
  const pendingCount = db.payments.filter((p) => p.status === 'Pending').length;

  const filteredStudents = db.students
    .filter(
      (s) =>
        !searchQuery.trim() ||
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.studentCode.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .slice(0, 25);

  const exportTransactionsCSV = () => {
    downloadCSV(
      'neev-fee-transactions.csv',
      db.payments.map((p) => {
        const st = db.students.find((s) => s.id === p.studentId);
        return {
          Receipt: p.receiptNumber,
          Date: formatDateIN(p.date),
          StudentCode: st?.studentCode || '',
          StudentName: st?.name || '',
          AmountINR: p.amount,
          Mode: p.mode,
          Purpose: p.purpose,
          Status: p.status,
          RecordedBy: p.recordedBy,
        };
      })
    );
    pushToast('CSV Exported', 'Fee transaction report downloaded.');
  };

  return (
    <PortalLayout
      requiredRole="accountant"
      portalTitle="Accountant & Finance Portal"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onOpenSearch={onOpenSearch}
      onOpenAI={onOpenAI}
    >
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <PortalPageHeader
            kicker="Accounts & Fee Ledger"
            title="Finance Overview"
            subtitle="Track collections, reconcile pending UPI/bank entries, and issue printable receipts."
            actions={
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setActiveTab('collect')}
                  className="px-4 py-2 rounded-xl bg-[#0B1739] dark:bg-[#2563EB] text-white text-xs font-semibold"
                >
                  + Record Offline Entry
                </button>
                <button
                  onClick={exportTransactionsCSV}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </button>
              </div>
            }
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <PortalStatCard
              label="Total Verified Collections"
              value={formatINR(totalCollected)}
              sub="Verified fee receipts"
              tone="emerald"
            />
            <PortalStatCard
              label="Total Outstanding Dues"
              value={formatINR(totalOutstanding)}
              sub="Across active batches"
              tone="amber"
            />
            <PortalStatCard
              label="Pending Verifications"
              value={pendingCount}
              sub="Awaiting reconciliation"
              tone="blue"
              action={
                pendingCount > 0 ? (
                  <button
                    onClick={() => setActiveTab('transactions')}
                    className="font-semibold text-[#2563EB] hover:underline"
                  >
                    Review →
                  </button>
                ) : undefined
              }
            />
            <PortalStatCard
              label="Logged Transactions"
              value={db.payments.length}
              sub="Session 2026–27"
            />
          </div>

          <PortalCard
            title="Quick Finance Actions"
            subtitle="Demo mode — no real payment gateway debits are performed"
          >
            <div className="flex flex-wrap gap-2.5">
              <button
                onClick={() => setActiveTab('collect')}
                className="px-4 py-2.5 rounded-xl bg-[#0B1739] dark:bg-[#2563EB] text-white text-xs font-semibold"
              >
                + Record Cash / UPI / Bank Entry
              </button>
              <button
                onClick={() => setActiveTab('ledger')}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Inspect Student Fee Ledger
              </button>
              <button
                onClick={exportTransactionsCSV}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Download className="w-3.5 h-3.5" />
                Export All Transactions CSV
              </button>
            </div>
          </PortalCard>
        </div>
      )}

      {activeTab === 'collect' && (
        <PortalCard
          title="Record Offline / Manual Payment"
          subtitle="Generates a printable receipt and immediately updates student & parent fee balances"
          className="max-w-xl"
        >
          <div className="space-y-3.5 text-xs">
            <div>
              <label className="block font-semibold mb-1">Select Student</label>
              <select
                value={stuId}
                onChange={(e) => setStuId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                {db.students.slice(0, 40).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.studentCode} — {s.name} (Due:{' '}
                    {formatINR(Math.max(0, s.totalFee - s.discountAmount - s.paidFee))})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold mb-1">Amount (INR)</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Payment Mode</label>
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value as PaymentTransaction['mode'])}
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value="Cash">Cash Counter</option>
                  <option value="UPI">UPI QR</option>
                  <option value="Bank Transfer">NEFT / IMPS Bank Transfer</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block font-semibold mb-1">Purpose</label>
              <select
                value={purpose}
                onChange={(e) => setPurpose(e.target.value as PaymentTransaction['purpose'])}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="Installment">Fee Installment</option>
                <option value="Course Fee">Full Course Admission</option>
                <option value="Test Series">Test Series Fee</option>
              </select>
            </div>
            <button
              onClick={() => {
                if (amount <= 0) return;
                const tx = recordPayment({
                  studentId: stuId,
                  amount,
                  mode,
                  purpose,
                  status: 'Success',
                  recordedBy: `${user?.name || 'Accountant'} (Accountant Desk)`,
                });
                setReceiptTx(tx);
              }}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
            >
              Record Payment & Generate Receipt
            </button>
          </div>
        </PortalCard>
      )}

      {activeTab === 'transactions' && (
        <PortalCard
          title={`All Transactions (${db.payments.length})`}
          subtitle="Verify pending settlements or reprint student receipts"
          rightSlot={
            <button
              onClick={exportTransactionsCSV}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <tr>
                  <th className="py-2.5 pr-4">Receipt</th>
                  <th className="py-2.5 px-3">Student</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Mode</th>
                  <th className="py-2.5 px-3">Amount</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {db.payments.slice(0, 30).map((tx) => {
                  const st = db.students.find((s) => s.id === tx.studentId);
                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-3 pr-4 font-mono-num font-semibold">{tx.receiptNumber}</td>
                      <td className="py-3 px-3">{st?.name || tx.studentId}</td>
                      <td className="py-3 px-3 font-mono-num">{formatDateIN(tx.date)}</td>
                      <td className="py-3 px-3">{tx.mode}</td>
                      <td className="py-3 px-3 font-mono-num font-bold">{formatINR(tx.amount)}</td>
                      <td className="py-3 px-3">
                        <span
                          className={
                            tx.status === 'Success'
                              ? 'text-emerald-600 font-semibold'
                              : tx.status === 'Pending'
                              ? 'text-amber-600 font-semibold'
                              : 'text-red-600 font-semibold'
                          }
                        >
                          {tx.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 flex items-center gap-2.5">
                        <button
                          onClick={() => setReceiptTx(tx)}
                          className="inline-flex items-center gap-1 text-[#2563EB] font-semibold hover:underline"
                        >
                          <Printer className="w-3.5 h-3.5" /> Receipt
                        </button>
                        {tx.status === 'Pending' && (
                          <button
                            onClick={() => verifyPayment(tx.id)}
                            className="inline-flex items-center gap-1 text-emerald-600 font-semibold hover:underline"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Verify
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </PortalCard>
      )}

      {activeTab === 'ledger' && (
        <PortalCard
          title="Student Fee Ledger"
          subtitle="Gross fees, merit waivers, collected totals, and remaining balances"
          rightSlot={
            <div className="relative w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search student or code..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
            </div>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <tr>
                  <th className="py-2.5 pr-4">Code</th>
                  <th className="py-2.5 px-3">Student</th>
                  <th className="py-2.5 px-3">Gross Fee</th>
                  <th className="py-2.5 px-3">Scholarship</th>
                  <th className="py-2.5 px-3">Paid</th>
                  <th className="py-2.5 px-3">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredStudents.map((s) => {
                  const bal = Math.max(0, s.totalFee - s.discountAmount - s.paidFee);
                  return (
                    <tr key={s.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-3 pr-4 font-mono-num">{s.studentCode}</td>
                      <td className="py-3 px-3 font-semibold">{s.name}</td>
                      <td className="py-3 px-3 font-mono-num">{formatINR(s.totalFee)}</td>
                      <td className="py-3 px-3 font-mono-num text-emerald-600">
                        {formatINR(s.discountAmount)}
                      </td>
                      <td className="py-3 px-3 font-mono-num">{formatINR(s.paidFee)}</td>
                      <td
                        className={`py-3 px-3 font-mono-num font-bold ${
                          bal > 0 ? 'text-amber-600' : 'text-emerald-600'
                        }`}
                      >
                        {formatINR(bal)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </PortalCard>
      )}

      <ReceiptModal
        payment={receiptTx}
        student={receiptTx ? db.students.find((s) => s.id === receiptTx.studentId) : undefined}
        onClose={() => setReceiptTx(null)}
      />
    </PortalLayout>
  );
};
