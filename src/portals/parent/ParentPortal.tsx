import React, { useState } from 'react';
import {
  Bell,
  Calendar,
  CheckCircle2,
  CreditCard,
  Download,
  LayoutDashboard,
  MessageSquare,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PortalLayout, PortalNavItem } from '../../layouts/PortalLayout';
import { useAuth } from '../../contexts/AuthContext';
import { useStore } from '../../contexts/StoreContext';
import { SimulatedRazorpayModal } from '../../components/SimulatedRazorpayModal';
import { ReceiptModal } from '../../components/ReceiptModal';
import { PaymentTransaction } from '../../types';
import { downloadTextFile, formatDateIN, formatINR } from '../../utils/format';
import { PortalCard, PortalStatCard } from '../../components/portal/PortalUI';

interface Props {
  onOpenSearch: () => void;
  onOpenAI: () => void;
}

const NAV_ITEMS: PortalNavItem[] = [
  { id: 'overview', label: 'Child Overview', icon: <LayoutDashboard className="w-4 h-4" />, group: 'Parent View' },
  { id: 'academics', label: 'Attendance & Marks', icon: <CheckCircle2 className="w-4 h-4" />, group: 'Parent View' },
  { id: 'fees', label: 'Fees & Receipts', icon: <CreditCard className="w-4 h-4" />, group: 'Finance' },
  { id: 'ptm', label: 'PTM & Counselling', icon: <Calendar className="w-4 h-4" />, group: 'Communication' },
  { id: 'notices', label: 'Notices & Feedback', icon: <Bell className="w-4 h-4" />, group: 'Communication' },
];

export const ParentPortal: React.FC<Props> = ({ onOpenSearch, onOpenAI }) => {
  const { user } = useAuth();
  const { db, recordPayment, schedulePTM, submitEnquiry, pushToast } = useStore();

  const parent = db.parents.find((p) => p.id === user?.linkedEntityId) || db.parents[0];
  const linkedChildren = db.students.filter((s) => parent.studentIds.includes(s.id));

  const [selectedChildId, setSelectedChildId] = useState(
    linkedChildren[0]?.id || db.students[0].id
  );
  const [activeTab, setActiveTab] = useState('overview');

  // Payment & Receipt
  const [payOpen, setPayOpen] = useState(false);
  const [payAmount, setPayAmount] = useState(0);
  const [payInstId, setPayInstId] = useState<string | undefined>();
  const [payTitle, setPayTitle] = useState('');
  const [receiptTx, setReceiptTx] = useState<PaymentTransaction | null>(null);

  // PTM & Counselling form
  const [ptmFacultyId, setPtmFacultyId] = useState(db.faculty[0].id);
  const [ptmDate, setPtmDate] = useState('2026-12-24');
  const [ptmSlot, setPtmSlot] = useState('11:00 AM – 11:15 AM');
  const [ptmTopic, setPtmTopic] = useState('');
  const [counsellingMsg, setCounsellingMsg] = useState('');

  const child =
    linkedChildren.find((c) => c.id === selectedChildId) || linkedChildren[0] || db.students[0];
  const childCourse = db.courses.find((c) => c.id === child.courseId) || db.courses[0];
  const childBatch = db.batches.find((b) => b.id === child.batchId) || db.batches[0];
  const childAttendance = db.attendance.filter((a) => a.studentId === child.id);
  const childAbsences = childAttendance.filter((a) => a.status === 'Absent');
  const childInstallments = db.installments.filter((i) => i.studentId === child.id);
  const childPayments = db.payments.filter((p) => p.studentId === child.id);
  const childPerf = db.monthlyPerformance[child.id] || db.monthlyPerformance['stu-001'] || [];
  const childPtms = db.ptmRequests.filter((p) => p.studentId === child.id);

  const netFee = child.totalFee - child.discountAmount;
  const outstanding = Math.max(0, netFee - child.paidFee);

  const handleDownloadMonthlyReport = () => {
    const report = [
      `NEEV THE FOUNDATION — MONTHLY PARENT ACADEMIC REPORT (DEMO)`,
      `===========================================================`,
      `Parent: ${parent.name} (${parent.phone})`,
      `Student: ${child.name} (${child.studentCode})`,
      `Program: ${childCourse.title} · Batch: ${childBatch.name}`,
      `Attendance: ${child.attendancePercent}% (${childAbsences.length} recent absences recorded)`,
      `Latest Exam Score: ${child.latestScorePercent}% · Batch Rank: #${child.batchRank}`,
      `Fee Summary: Net ${formatINR(netFee)} | Paid ${formatINR(child.paidFee)} | Balance ${formatINR(outstanding)}`,
      ``,
      `Mentor Summary: Steady classroom participation. Continue weekly Error-Notebook review.`,
    ].join('\n');
    downloadTextFile(`${child.studentCode}-monthly-report.txt`, report);
    pushToast('Monthly report downloaded', child.name);
  };

  return (
    <PortalLayout
      requiredRole="parent"
      portalTitle="Parent Portal"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onOpenSearch={onOpenSearch}
      onOpenAI={onOpenAI}
    >
      {/* Linked Child Switcher Header */}
      <div className="mb-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-600 shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">
              Logged in as {parent.name} ({parent.relation})
            </p>
            <h1 className="font-display font-bold text-lg text-[#0B1739] dark:text-white">
              Monitoring: {child.name}{' '}
              <span className="text-xs font-normal text-slate-500">
                ({child.currentClass} · {childBatch.name})
              </span>
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {linkedChildren.length > 1 && (
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {linkedChildren.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedChildId(c.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    c.id === child.id
                      ? 'bg-[#0B1739] text-white dark:bg-[#2563EB]'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {c.name.split(' ')[0]} ({c.currentClass})
                </button>
              ))}
            </div>
          )}
          <button
            onClick={handleDownloadMonthlyReport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Download className="w-3.5 h-3.5" />
            Monthly Report
          </button>
        </div>
      </div>

      {/* OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <PortalStatCard
              label="Attendance Rate"
              value={`${child.attendancePercent}%`}
              sub={`${childAbsences.length} recorded absences`}
              tone="emerald"
            />
            <PortalStatCard
              label="Latest Exam Score"
              value={`${child.latestScorePercent}%`}
              sub={`Batch Rank #${child.batchRank} (Demo)`}
              tone="blue"
            />
            <PortalStatCard
              label="Fee Paid"
              value={formatINR(child.paidFee)}
              sub={`Net Fee: ${formatINR(netFee)}`}
            />
            <PortalStatCard
              label="Balance Due"
              value={formatINR(outstanding)}
              tone="amber"
              action={
                <button
                  onClick={() => setActiveTab('fees')}
                  className="font-semibold text-[#2563EB] hover:underline"
                >
                  {outstanding > 0 ? 'Pay installment →' : 'Cleared ✓'}
                </button>
              }
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <PortalCard
              title="Monthly Test Performance Trend"
              subtitle="Student percentage compared against batch mean"
              className="lg:col-span-7"
            >
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={childPerf}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar
                      dataKey="avgScorePercent"
                      name="Student Score %"
                      fill="#2563EB"
                      radius={[6, 6, 0, 0]}
                    />
                    <Bar
                      dataKey="batchAveragePercent"
                      name="Batch Avg %"
                      fill="#cbd5e1"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </PortalCard>

            <PortalCard title="Recent Absence Alerts" className="lg:col-span-5 space-y-3">
              {childAbsences.length === 0 ? (
                <p className="text-xs text-emerald-600 py-4">
                  100% attendance in recent recorded sessions.
                </p>
              ) : (
                <div className="space-y-2">
                  {childAbsences.slice(0, 4).map((ab) => (
                    <div
                      key={ab.id}
                      className="p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/40 text-xs flex justify-between"
                    >
                      <span className="font-semibold text-red-700 dark:text-red-300">
                        {ab.subjectName} Class Missed
                      </span>
                      <span className="font-mono-num text-red-600">{formatDateIN(ab.date)}</span>
                    </div>
                  ))}
                </div>
              )}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-500">Latest Teacher Feedback</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  “{child.name} shows strong conceptual grasp in Physics. Regular Sunday test attendance is recommended.”
                </p>
              </div>
            </PortalCard>
          </div>
        </div>
      )}

      {/* ATTENDANCE & MARKS */}
      {activeTab === 'academics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <PortalCard title="Recent Attendance Records">
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {childAttendance.slice(0, 15).map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between py-2.5 border-b border-slate-100 dark:border-slate-800 text-xs"
                >
                  <span className="font-mono-num">
                    {formatDateIN(r.date)} · {r.subjectName}
                  </span>
                  <span
                    className={`font-semibold ${
                      r.status === 'Present'
                        ? 'text-emerald-600'
                        : r.status === 'Late'
                        ? 'text-amber-600'
                        : 'text-red-600'
                    }`}
                  >
                    {r.status}
                  </span>
                </div>
              ))}
            </div>
          </PortalCard>

          <PortalCard title="Upcoming Examinations">
            <div className="space-y-3">
              {db.examinations
                .filter((e) => e.batchId === childBatch.id || e.isInteractiveSample)
                .slice(0, 5)
                .map((ex) => (
                  <div
                    key={ex.id}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs flex justify-between items-center"
                  >
                    <div>
                      <p className="font-bold">{ex.title}</p>
                      <p className="text-slate-500 mt-0.5">
                        {ex.mode} · {ex.totalMarks} Marks
                      </p>
                    </div>
                    <span className="font-mono-num font-semibold text-[#2563EB]">
                      {formatDateIN(ex.scheduledDate)}
                    </span>
                  </div>
                ))}
            </div>
          </PortalCard>
        </div>
      )}

      {/* FEES & RECEIPTS */}
      {activeTab === 'fees' && (
        <div className="space-y-6">
          <PortalCard
            title={`Fee Installments — ${child.name}`}
            rightSlot={
              <span className="font-mono-num text-sm font-bold text-amber-600">
                Outstanding: {formatINR(outstanding)}
              </span>
            }
          >
            <div className="space-y-3">
              {childInstallments.map((inst) => (
                <div
                  key={inst.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-sm">{inst.title}</p>
                    <p className="text-slate-500">Due Date: {formatDateIN(inst.dueDate)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono-num font-bold text-base">
                      {formatINR(inst.amount)}
                    </span>
                    {inst.status === 'Paid' ? (
                      <span className="text-emerald-600 font-semibold">Paid ✓</span>
                    ) : (
                      <button
                        onClick={() => {
                          setPayInstId(inst.id);
                          setPayAmount(inst.amount);
                          setPayTitle(inst.title);
                          setPayOpen(true);
                        }}
                        className="px-4 py-2 rounded-lg bg-[#2563EB] text-white font-semibold"
                      >
                        Pay Fee (Simulated)
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </PortalCard>

          <PortalCard title="Payment History & Receipts">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <tr>
                    <th className="py-2.5 pr-4">Receipt No</th>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Mode</th>
                    <th className="py-2.5 px-3">Amount</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {childPayments.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-3 pr-4 font-mono-num font-semibold">{tx.receiptNumber}</td>
                      <td className="py-3 px-3 font-mono-num">{formatDateIN(tx.date)}</td>
                      <td className="py-3 px-3">{tx.mode}</td>
                      <td className="py-3 px-3 font-mono-num font-bold">{formatINR(tx.amount)}</td>
                      <td className="py-3 px-3">{tx.status}</td>
                      <td className="py-3 px-3">
                        <button
                          onClick={() => setReceiptTx(tx)}
                          className="text-[#2563EB] font-semibold hover:underline"
                        >
                          Print Receipt
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </PortalCard>
        </div>
      )}

      {/* PTM & COUNSELLING */}
      {activeTab === 'ptm' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <PortalCard title="Schedule Parent-Teacher Meeting (PTM)">
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">Select Faculty Mentor</label>
                <select
                  value={ptmFacultyId}
                  onChange={(e) => setPtmFacultyId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  {db.faculty.slice(0, 6).map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({f.subject})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Preferred Date</label>
                  <input
                    type="date"
                    value={ptmDate}
                    onChange={(e) => setPtmDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Time Slot</label>
                  <select
                    value={ptmSlot}
                    onChange={(e) => setPtmSlot(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                  >
                    <option>10:30 AM – 10:45 AM</option>
                    <option>11:00 AM – 11:15 AM</option>
                    <option>4:30 PM – 4:45 PM</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-1">Discussion Topic</label>
                <input
                  value={ptmTopic}
                  onChange={(e) => setPtmTopic(e.target.value)}
                  placeholder="e.g., Monthly test strategy & study hours"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <button
                onClick={() => {
                  schedulePTM({
                    parentId: parent.id,
                    studentId: child.id,
                    facultyId: ptmFacultyId,
                    requestedDate: ptmDate,
                    slot: ptmSlot,
                    topic: ptmTopic || 'Academic progress review',
                  });
                  setPtmTopic('');
                }}
                className="w-full py-2.5 rounded-xl bg-[#0B1739] dark:bg-[#2563EB] text-white font-semibold"
              >
                Confirm PTM Slot
              </button>
            </div>
            {childPtms.length > 0 && (
              <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
                <p className="font-semibold text-slate-500">Scheduled PTMs</p>
                {childPtms.map((p) => (
                  <div
                    key={p.id}
                    className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 flex justify-between"
                  >
                    <span>{p.topic}</span>
                    <span className="font-mono-num text-emerald-600 font-semibold">
                      {formatDateIN(p.requestedDate)} · {p.slot}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </PortalCard>

          <PortalCard
            title="Request Academic Counselling"
            subtitle="Send a callback or stream-guidance request directly to our Sonipat counsellors"
            rightSlot={<MessageSquare className="w-4 h-4 text-[#2563EB]" />}
          >
            <div className="space-y-3">
              <textarea
                rows={4}
                value={counsellingMsg}
                onChange={(e) => setCounsellingMsg(e.target.value)}
                placeholder="Write your query regarding batch timings, scholarship, or board prep..."
                className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
              <button
                onClick={() => {
                  if (!counsellingMsg.trim()) return;
                  submitEnquiry({
                    studentName: child.name,
                    parentName: parent.name,
                    phone: parent.phone,
                    email: parent.email,
                    currentClass: child.currentClass,
                    interestedCourse: childCourse.title,
                    preferredTime: 'Parent Portal Callback',
                    message: counsellingMsg,
                    source: 'Phone Call',
                  });
                  pushToast('Counselling request sent', 'Assigned to NEEV Counselling Desk.');
                  setCounsellingMsg('');
                }}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
              >
                Send Counselling Request
              </button>
            </div>
          </PortalCard>
        </div>
      )}

      {/* NOTICES & FEEDBACK */}
      {activeTab === 'notices' && (
        <PortalCard title="Institute Announcements for Parents">
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {db.announcements.slice(0, 8).map((a) => (
              <div key={a.id} className="py-3 text-xs">
                <p className="font-semibold text-[#2563EB]">
                  {a.category} · {formatDateIN(a.publishedAt)}
                </p>
                <p className="font-bold text-sm mt-0.5">{a.title}</p>
                <p className="text-slate-600 dark:text-slate-400 mt-1">{a.content}</p>
              </div>
            ))}
          </div>
        </PortalCard>
      )}

      <SimulatedRazorpayModal
        isOpen={payOpen}
        onClose={() => setPayOpen(false)}
        title={payTitle}
        amount={payAmount}
        studentName={child.name}
        onComplete={(status, mode) => {
          recordPayment({
            studentId: child.id,
            installmentId: payInstId,
            amount: payAmount,
            mode,
            purpose: 'Installment',
            status,
            recordedBy: `${parent.name} (Parent Portal Demo)`,
          });
        }}
      />

      <ReceiptModal
        payment={receiptTx}
        student={child}
        courseName={childCourse.title}
        onClose={() => setReceiptTx(null)}
      />
    </PortalLayout>
  );
};
