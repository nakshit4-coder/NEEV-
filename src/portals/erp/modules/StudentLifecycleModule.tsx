import React, { useMemo, useState } from 'react';
import { Download, Eye, FileSpreadsheet, Plus, Search, Upload, X } from 'lucide-react';
import { PortalCard, PortalPageHeader, PortalStatCard } from '../../../components/portal/PortalUI';
import { useAuth } from '../../../contexts/AuthContext';
import { useStore } from '../../../contexts/StoreContext';
import { Student, StudentLifecycleStage } from '../../../types';
import { downloadCSV, formatDateIN, formatINR } from '../../../utils/format';
import { ErpModuleProps } from '../erpTypes';

const LIFECYCLE_STAGES: StudentLifecycleStage[] = [
  'Enquiry',
  'Application',
  'Admission',
  'Enrollment',
  'Active Student',
  'Course Completion',
  'Alumni',
  'Withdrawn',
];

export const StudentLifecycleModule: React.FC<ErpModuleProps> = ({ branchId, can }) => {
  const { user } = useAuth();
  const { db, createStudent, updateStudentLifecycle, bulkImportStudentsCSV, pushToast } = useStore();

  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState<string>('all');
  const [batchFilter, setBatchFilter] = useState<string>('all');

  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [drawerTab, setDrawerTab] = useState<'overview' | 'academics' | 'fees' | 'lifecycle'>('overview');

  // Lifecycle transition form inside drawer
  const [actionType, setActionType] = useState<
    'Promotion' | 'Batch Transfer' | 'Course Transfer' | 'Branch Transfer' | 'Disciplinary' | 'Counselling' | 'Withdrawal' | 'Re-enrollment'
  >('Batch Transfer');
  const [targetBatchId, setTargetBatchId] = useState('');
  const [targetCourseId, setTargetCourseId] = useState('');
  const [targetBranchId, setTargetBranchId] = useState('');
  const [eventNotes, setEventNotes] = useState('');

  // New Student modal
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [newStu, setNewStu] = useState({
    name: '',
    gender: 'Male' as 'Male' | 'Female',
    currentClass: 'Class 11',
    courseId: db.courses[0]?.id || '',
    batchId: db.batches[0]?.id || '',
    parentName: '',
    parentPhone: '',
    email: '',
    phone: '',
    scholarshipPercent: 0,
  });

  // Bulk CSV Import Modal
  const [showImportModal, setShowImportModal] = useState(false);
  const [csvText, setCsvText] = useState(
    'name,gender,currentClass,courseId,batchId,parentName,parentPhone,email,phone\nAarav Bansal,Male,Class 11,crs-jee-2yr,bat-jee11-a,Rajesh Bansal,+91 98120 44551,aarav.b@example.com,+91 98120 44552'
  );

  const students = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.students.filter((s) => {
      if (branchId !== 'all' && (s.branchId || 'br-sonipat-main') !== branchId) return false;
      const stage = s.lifecycleStage || (s.status === 'Archived' ? 'Withdrawn' : 'Active Student');
      if (stageFilter !== 'all' && stage !== stageFilter) return false;
      if (batchFilter !== 'all' && s.batchId !== batchFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.studentCode.toLowerCase().includes(q) ||
        s.phone.includes(q)
      );
    });
  }, [db.students, branchId, stageFilter, batchFilter, search]);

  const activeStudentRecord = useMemo(
    () => (selectedStudent ? db.students.find((s) => s.id === selectedStudent.id) || selectedStudent : null),
    [selectedStudent, db.students]
  );

  const handleExportCSV = () => {
    downloadCSV(
      `neev-students-${branchId}.csv`,
      students.map((s) => ({
        StudentCode: s.studentCode,
        Name: s.name,
        Class: s.currentClass,
        Batch: db.batches.find((b) => b.id === s.batchId)?.name || s.batchId,
        Course: db.courses.find((c) => c.id === s.courseId)?.shortCode || s.courseId,
        LifecycleStage: s.lifecycleStage || 'Active Student',
        AttendancePercent: s.attendancePercent,
        LatestScorePercent: s.latestScorePercent,
        NetFeeINR: s.totalFee - s.discountAmount,
        PaidFeeINR: s.paidFee,
        DueFeeINR: Math.max(0, s.totalFee - s.discountAmount - s.paidFee),
      }))
    );
  };

  const handleParseAndImportCSV = () => {
    const lines = csvText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) {
      pushToast('Invalid CSV', 'Provide a header row plus at least one student row.', 'error');
      return;
    }
    const rows = lines.slice(1).map((line) => {
      const cols = line.split(',').map((c) => c.trim());
      return {
        name: cols[0] || 'Student',
        gender: (cols[1] === 'Female' ? 'Female' : 'Male') as 'Male' | 'Female',
        currentClass: cols[2] || 'Class 11',
        courseId: cols[3] || db.courses[0]?.id || '',
        batchId: cols[4] || db.batches[0]?.id || '',
        parentName: cols[5] || 'Guardian',
        parentPhone: cols[6] || '+91 98000 00000',
        email: cols[7] || 'student@neev.demo',
        phone: cols[8] || '+91 98000 00001',
      };
    });
    bulkImportStudentsCSV(rows);
    setShowImportModal(false);
  };

  return (
    <div className="space-y-6">
      <PortalPageHeader
        kicker="Student Information System (SIS)"
        title="Student Lifecycle & 360° Records"
        subtitle="Full enrollment lifecycle from admission to alumni, batch/branch transfers, bulk CSV import/export, and integrated fee & academic profiles."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {can('export') && (
              <button
                onClick={handleExportCSV}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
            )}
            {can('create') && (
              <>
                <button
                  onClick={() => setShowImportModal(true)}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
                >
                  <Upload className="w-3.5 h-3.5" /> Bulk CSV Import
                </button>
                <button
                  onClick={() => setShowEnrollModal(true)}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#0B1739] hover:bg-[#162961] text-white text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" /> Enroll Student
                </button>
              </>
            )}
          </div>
        }
      />

      {/* Lifecycle Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <PortalStatCard label="Filtered Students" value={students.length} tone="blue" />
        <PortalStatCard
          label="Active Students"
          value={students.filter((s) => (s.lifecycleStage || 'Active Student') === 'Active Student').length}
          tone="emerald"
        />
        <PortalStatCard
          label="Withdrawn / Archived"
          value={students.filter((s) => s.lifecycleStage === 'Withdrawn' || s.status === 'Archived').length}
          tone="rose"
        />
        <PortalStatCard
          label="Avg Attendance"
          value={
            students.length
              ? `${Math.round(students.reduce((s, st) => s + st.attendancePercent, 0) / students.length)}%`
              : '0%'
          }
        />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-auto sm:flex-1 sm:min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, code (NEEV-26-...) or phone"
            className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
          />
        </div>
        <select
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
          className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
        >
          <option value="all">All Lifecycle Stages</option>
          {LIFECYCLE_STAGES.map((st) => (
            <option key={st} value={st}>{st}</option>
          ))}
        </select>
        <select
          value={batchFilter}
          onChange={(e) => setBatchFilter(e.target.value)}
          className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
        >
          <option value="all">All Batches</option>
          {db.batches.map((b) => (
            <option key={b.id} value={b.id}>{b.name}</option>
          ))}
        </select>
      </div>

      {/* Directory Table */}
      <PortalCard title="Master Student Directory">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2.5 pr-3 font-semibold">Code & Student</th>
                <th className="py-2.5 px-3 font-semibold">Course & Batch</th>
                <th className="py-2.5 px-3 font-semibold">Stage</th>
                <th className="py-2.5 px-3 font-semibold text-right">Attendance</th>
                <th className="py-2.5 px-3 font-semibold text-right">Latest Score</th>
                <th className="py-2.5 px-3 font-semibold text-right">Fee Balance</th>
                <th className="py-2.5 pl-3 font-semibold text-right">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {students.slice(0, 60).map((stu) => {
                const course = db.courses.find((c) => c.id === stu.courseId);
                const batch = db.batches.find((b) => b.id === stu.batchId);
                const due = Math.max(0, stu.totalFee - stu.discountAmount - stu.paidFee);
                const stage = stu.lifecycleStage || (stu.status === 'Archived' ? 'Withdrawn' : 'Active Student');
                return (
                  <tr key={stu.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 pr-3">
                      <p className="font-semibold text-slate-900 dark:text-white">{stu.name}</p>
                      <p className="font-mono-num text-[11px] text-slate-400">
                        {stu.studentCode} · {stu.currentClass}
                      </p>
                    </td>
                    <td className="py-2.5 px-3">
                      <p className="text-slate-700 dark:text-slate-200">{course?.shortCode || stu.courseId}</p>
                      <p className="text-[11px] text-slate-400">{batch?.name || stu.batchId}</p>
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`text-[11px] font-semibold ${
                          stage === 'Withdrawn'
                            ? 'text-rose-600'
                            : stage === 'Active Student'
                            ? 'text-emerald-600'
                            : 'text-[#2563EB]'
                        }`}
                      >
                        {stage}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono-num">{stu.attendancePercent}%</td>
                    <td className="py-2.5 px-3 text-right font-mono-num">{stu.latestScorePercent}%</td>
                    <td className="py-2.5 px-3 text-right font-mono-num font-semibold text-amber-600">
                      {due > 0 ? formatINR(due) : 'Cleared'}
                    </td>
                    <td className="py-2.5 pl-3 text-right">
                      <button
                        onClick={() => {
                          setSelectedStudent(stu);
                          setTargetBatchId(stu.batchId);
                          setTargetCourseId(stu.courseId);
                          setTargetBranchId(stu.branchId || 'br-sonipat-main');
                          setDrawerTab('overview');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold"
                      >
                        <Eye className="w-3.5 h-3.5" /> 360° View
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {students.length > 60 && (
            <p className="text-[11px] text-slate-400 pt-3">
              Showing first 60 of {students.length} matching records. Refine filters or export full CSV.
            </p>
          )}
        </div>
      </PortalCard>

      {/* Slide-over Student 360° Detail Drawer */}
      {activeStudentRecord && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/60">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 h-full overflow-y-auto p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <p className="font-mono-num text-xs font-semibold text-[#2563EB]">{activeStudentRecord.studentCode}</p>
                <h2 className="font-display font-bold text-xl text-[#0B1739] dark:text-white">
                  {activeStudentRecord.name}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {activeStudentRecord.currentClass} · {activeStudentRecord.lifecycleStage || 'Active Student'} ·{' '}
                  {db.branches.find((br) => br.id === (activeStudentRecord.branchId || 'br-sonipat-main'))?.name}
                </p>
              </div>
              <button onClick={() => setSelectedStudent(null)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3 text-xs">
              {(['overview', 'academics', 'fees', 'lifecycle'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setDrawerTab(tab)}
                  className={`px-3 py-1.5 rounded-lg font-semibold capitalize ${
                    drawerTab === tab
                      ? 'bg-[#0B1739] text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {tab === 'lifecycle' ? 'Transfers & Lifecycle' : tab}
                </button>
              ))}
            </div>

            {drawerTab === 'overview' && (
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <div>
                    <span className="text-slate-400 block">Email</span>
                    <span className="font-medium">{activeStudentRecord.email}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Phone</span>
                    <span className="font-medium">{activeStudentRecord.phone}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Parent / Guardian</span>
                    <span className="font-medium">
                      {db.parents.find((p) => p.id === activeStudentRecord.parentId)?.name || 'Parent Linked'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Enrollment Date</span>
                    <span className="font-medium">{formatDateIN(activeStudentRecord.enrollmentDate)}</span>
                  </div>
                </div>
                <div>
                  <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-2">Study Material Issues & Library</h4>
                  <p className="text-slate-500">
                    Study Material Kits Issued:{' '}
                    <strong className="font-mono-num text-slate-800 dark:text-white">
                      {db.materialIssues.filter((m) => m.studentId === activeStudentRecord.id).length}
                    </strong>{' '}
                    · Library Borrowings:{' '}
                    <strong className="font-mono-num text-slate-800 dark:text-white">
                      {db.libraryTransactions.filter((l) => l.studentId === activeStudentRecord.id).length}
                    </strong>
                  </p>
                </div>
              </div>
            )}

            {drawerTab === 'academics' && (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-400 block">Attendance</span>
                    <span className="font-mono-num text-lg font-bold">{activeStudentRecord.attendancePercent}%</span>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-400 block">Latest Exam</span>
                    <span className="font-mono-num text-lg font-bold">{activeStudentRecord.latestScorePercent}%</span>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-400 block">Batch Rank</span>
                    <span className="font-mono-num text-lg font-bold">#{activeStudentRecord.batchRank}</span>
                  </div>
                </div>
                <h4 className="font-bold pt-2">Recent Exam Attempts</h4>
                {db.examAttempts.filter((a) => a.studentId === activeStudentRecord.id).length === 0 ? (
                  <p className="text-slate-500">No CBT attempts recorded yet for this student.</p>
                ) : (
                  db.examAttempts
                    .filter((a) => a.studentId === activeStudentRecord.id)
                    .map((a) => (
                      <div key={a.id} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex justify-between">
                        <span>{db.examinations.find((e) => e.id === a.examId)?.title || a.examId}</span>
                        <span className="font-mono-num font-bold">
                          {a.obtainedMarks}/{a.totalMarks} ({a.accuracyPercent}%)
                        </span>
                      </div>
                    ))
                )}
              </div>
            )}

            {drawerTab === 'fees' && (
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-400 block">Net Tuition</span>
                    <span className="font-mono-num text-base font-bold">
                      {formatINR(activeStudentRecord.totalFee - activeStudentRecord.discountAmount)}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-400 block">Paid</span>
                    <span className="font-mono-num text-base font-bold text-emerald-600">
                      {formatINR(activeStudentRecord.paidFee)}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-400 block">Outstanding</span>
                    <span className="font-mono-num text-base font-bold text-amber-600">
                      {formatINR(
                        Math.max(0, activeStudentRecord.totalFee - activeStudentRecord.discountAmount - activeStudentRecord.paidFee)
                      )}
                    </span>
                  </div>
                </div>
                <h4 className="font-bold pt-2">Installment Schedule</h4>
                {db.installments
                  .filter((i) => i.studentId === activeStudentRecord.id)
                  .map((i) => (
                    <div key={i.id} className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 flex justify-between">
                      <span>
                        {i.title} (Due {formatDateIN(i.dueDate)})
                      </span>
                      <span className="font-mono-num font-semibold">
                        {formatINR(i.amount)} · {i.status}
                      </span>
                    </div>
                  ))}
              </div>
            )}

            {drawerTab === 'lifecycle' && (
              <div className="space-y-4 text-xs">
                {can('edit') && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      updateStudentLifecycle(activeStudentRecord.id, {
                        eventType: actionType,
                        newStage:
                          actionType === 'Withdrawal'
                            ? 'Withdrawn'
                            : actionType === 'Re-enrollment'
                            ? 'Active Student'
                            : actionType === 'Promotion'
                            ? 'Course Completion'
                            : undefined,
                        newBatchId: actionType === 'Batch Transfer' ? targetBatchId : undefined,
                        newCourseId: actionType === 'Course Transfer' ? targetCourseId : undefined,
                        newBranchId: actionType === 'Branch Transfer' ? targetBranchId : undefined,
                        notes: eventNotes || `${actionType} processed via ERP`,
                        actorName: user?.name || 'Admin',
                      });
                      setEventNotes('');
                    }}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3"
                  >
                    <p className="font-bold text-slate-900 dark:text-white">Execute Lifecycle / Transfer Action</p>
                    <select
                      value={actionType}
                      onChange={(e) => setActionType(e.target.value as typeof actionType)}
                      className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                    >
                      <option value="Batch Transfer">Batch Transfer</option>
                      <option value="Course Transfer">Course Transfer</option>
                      <option value="Branch Transfer">Branch Transfer</option>
                      <option value="Promotion">Academic Promotion / Completion</option>
                      <option value="Counselling">Log Counselling Session</option>
                      <option value="Disciplinary">Log Disciplinary Note</option>
                      <option value="Withdrawal">Withdraw & Archive Student</option>
                      <option value="Re-enrollment">Re-enroll Student</option>
                    </select>
                    {actionType === 'Batch Transfer' && (
                      <select
                        value={targetBatchId}
                        onChange={(e) => setTargetBatchId(e.target.value)}
                        className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                      >
                        {db.batches.map((b) => (
                          <option key={b.id} value={b.id}>{b.name}</option>
                        ))}
                      </select>
                    )}
                    {actionType === 'Course Transfer' && (
                      <select
                        value={targetCourseId}
                        onChange={(e) => setTargetCourseId(e.target.value)}
                        className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                      >
                        {db.courses.map((c) => (
                          <option key={c.id} value={c.id}>{c.title}</option>
                        ))}
                      </select>
                    )}
                    {actionType === 'Branch Transfer' && (
                      <select
                        value={targetBranchId}
                        onChange={(e) => setTargetBranchId(e.target.value)}
                        className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                      >
                        {db.branches.map((br) => (
                          <option key={br.id} value={br.id}>{br.name}</option>
                        ))}
                      </select>
                    )}
                    <input
                      required
                      placeholder="Official remarks / reason..."
                      value={eventNotes}
                      onChange={(e) => setEventNotes(e.target.value)}
                      className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                    />
                    <button type="submit" className="h-9 px-4 rounded-lg bg-[#0B1739] text-white font-semibold">
                      Record Lifecycle Update
                    </button>
                  </form>
                )}

                <div className="space-y-2">
                  <h4 className="font-bold">Lifecycle & Counselling Timeline</h4>
                  {db.lifecycleEvents
                    .filter((ev) => ev.studentId === activeStudentRecord.id)
                    .map((ev) => (
                      <div key={ev.id} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                        <div className="flex justify-between">
                          <span className="font-semibold text-[#0B1739] dark:text-white">{ev.title}</span>
                          <span className="text-[11px] text-slate-400">{formatDateIN(ev.date)}</span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-300 mt-1">{ev.notes}</p>
                        <p className="text-[10px] text-slate-400 mt-1">By {ev.actorName}</p>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* New Student Enroll Modal */}
      {showEnrollModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-[#0B1739] dark:text-white">Direct Student Enrollment</h3>
              <button onClick={() => setShowEnrollModal(false)} className="text-slate-400"><X className="w-4 h-4" /></button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                createStudent({ ...newStu, branchId: branchId === 'all' ? 'br-sonipat-main' : branchId });
                setShowEnrollModal(false);
              }}
              className="space-y-3 text-xs"
            >
              <input
                required
                placeholder="Student Full Name"
                value={newStu.name}
                onChange={(e) => setNewStu({ ...newStu, name: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  required
                  placeholder="Parent Name"
                  value={newStu.parentName}
                  onChange={(e) => setNewStu({ ...newStu, parentName: e.target.value })}
                  className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
                <input
                  required
                  placeholder="Student Phone"
                  value={newStu.phone}
                  onChange={(e) => setNewStu({ ...newStu, phone: e.target.value })}
                  className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={newStu.courseId}
                  onChange={(e) => setNewStu({ ...newStu, courseId: e.target.value })}
                  className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  {db.courses.map((c) => (
                    <option key={c.id} value={c.id}>{c.shortCode}</option>
                  ))}
                </select>
                <select
                  value={newStu.batchId}
                  onChange={(e) => setNewStu({ ...newStu, batchId: e.target.value })}
                  className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  {db.batches.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>
              <button type="submit" className="w-full h-9 rounded-lg bg-[#0B1739] text-white font-semibold">
                Enroll & Post Invoice to GL
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Bulk CSV Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-[#0B1739] dark:text-white flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-[#2563EB]" /> Bulk Student CSV Import
              </h3>
              <button onClick={() => setShowImportModal(false)} className="text-slate-400"><X className="w-4 h-4" /></button>
            </div>
            <p className="text-xs text-slate-500">
              Columns: <code>name,gender,currentClass,courseId,batchId,parentName,parentPhone,email,phone</code>
            </p>
            <textarea
              rows={6}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num text-xs"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowImportModal(false)}
                className="h-9 px-4 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleParseAndImportCSV}
                className="h-9 px-4 rounded-lg bg-[#0B1739] text-white text-xs font-semibold"
              >
                Import Students
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
