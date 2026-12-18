import React, { useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  BookMarked,
  BookOpen,
  Bookmark,
  Calendar,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Download,
  FileCheck2,
  HelpCircle,
  IdCard,
  LayoutDashboard,
  MessageSquarePlus,
  Printer,
  Settings,
  Upload,
} from 'lucide-react';
import {
  Area,
  AreaChart,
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
import { OnlineExamRunner } from './OnlineExamRunner';
import { SimulatedRazorpayModal } from '../../components/SimulatedRazorpayModal';
import { ReceiptModal } from '../../components/ReceiptModal';
import { Assignment, Examination, PaymentTransaction } from '../../types';
import { downloadTextFile, formatDateIN, formatINR } from '../../utils/format';
import { PortalCard, PortalPageHeader, PortalStatCard } from '../../components/portal/PortalUI';

interface Props {
  onOpenSearch: () => void;
  onOpenAI: () => void;
}

const NAV_ITEMS: PortalNavItem[] = [
  { id: 'overview', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" />, group: 'Academic' },
  { id: 'courses', label: 'My Courses', icon: <BookOpen className="w-4 h-4" />, group: 'Academic' },
  { id: 'timetable', label: 'Timetable', icon: <Calendar className="w-4 h-4" />, group: 'Academic' },
  { id: 'attendance', label: 'Attendance', icon: <CheckCircle2 className="w-4 h-4" />, group: 'Academic' },
  { id: 'resources', label: 'Learning Resources', icon: <BookMarked className="w-4 h-4" />, group: 'Learning' },
  { id: 'assignments', label: 'Assignments', icon: <ClipboardList className="w-4 h-4" />, group: 'Learning' },
  { id: 'exams', label: 'Online Exams & Results', icon: <FileCheck2 className="w-4 h-4" />, group: 'Assessments' },
  { id: 'analytics', label: 'Performance Analytics', icon: <BarChart3 className="w-4 h-4" />, group: 'Assessments' },
  { id: 'doubts', label: 'Doubt Support', icon: <MessageSquarePlus className="w-4 h-4" />, group: 'Support' },
  { id: 'fees', label: 'Fees & Receipts', icon: <CreditCard className="w-4 h-4" />, group: 'Account' },
  { id: 'idcard', label: 'ID Card & Settings', icon: <IdCard className="w-4 h-4" />, group: 'Account' },
];

export const StudentPortal: React.FC<Props> = ({ onOpenSearch, onOpenAI }) => {
  const { user } = useAuth();
  const {
    db,
    submitAssignment,
    submitExamAttempt,
    submitDoubt,
    recordPayment,
    toggleBookmarkMaterial,
    pushToast,
  } = useStore();

  const [activeTab, setActiveTab] = useState('overview');
  const [activeExam, setActiveExam] = useState<Examination | null>(null);
  const [ttView, setTtView] = useState<'Daily' | 'Weekly' | 'Monthly'>('Weekly');
  const [resCat, setResCat] = useState('All');
  const [resQuery, setResQuery] = useState('');
  const [asgFilter, setAsgFilter] = useState<'All' | 'Pending' | 'Submitted' | 'Evaluated'>('All');
  const [submitModalAsg, setSubmitModalAsg] = useState<Assignment | null>(null);
  const [submitFileName, setSubmitFileName] = useState('Solution_Scan_2026.pdf');
  const [submitNotes, setSubmitNotes] = useState('');

  // Doubt state
  const [doubtSubject, setDoubtSubject] = useState('Physics');
  const [doubtChapter, setDoubtChapter] = useState('Rotational Dynamics');
  const [doubtQuestion, setDoubtQuestion] = useState('');

  // Fee checkout & receipt
  const [payInstallmentId, setPayInstallmentId] = useState<string | undefined>();
  const [payAmount, setPayAmount] = useState(0);
  const [payTitle, setPayTitle] = useState('');
  const [payOpen, setPayOpen] = useState(false);
  const [receiptTx, setReceiptTx] = useState<PaymentTransaction | null>(null);

  const student = db.students.find((s) => s.id === user?.linkedEntityId) || db.students[0];
  const course = db.courses.find((c) => c.id === student.courseId) || db.courses[0];
  const batch = db.batches.find((b) => b.id === student.batchId) || db.batches[0];

  const batchTimetable = db.timetable.filter((t) => t.batchId === batch.id);
  const studentAttendance = db.attendance.filter((a) => a.studentId === student.id);
  const presentCount = studentAttendance.filter((a) => a.status === 'Present').length;
  const lateCount = studentAttendance.filter((a) => a.status === 'Late').length;
  const absentCount = studentAttendance.filter((a) => a.status === 'Absent').length;

  const batchAssignments = db.assignments.filter((a) => a.batchId === batch.id || a.courseId === course.id);
  const studentSubmissions = db.submissions.filter((s) => s.studentId === student.id);
  const pendingAssignments = batchAssignments.filter((a) => !studentSubmissions.some((s) => s.assignmentId === a.id));

  const studentExams = db.examinations.filter((e) => e.status === 'Published' && (e.batchId === batch.id || e.isInteractiveSample));
  const studentAttempts = db.examAttempts.filter((a) => a.studentId === student.id);
  const perfData = db.monthlyPerformance[student.id] || db.monthlyPerformance['stu-001'] || [];

  const studentInstallments = db.installments.filter((i) => i.studentId === student.id);
  const studentPayments = db.payments.filter((p) => p.studentId === student.id);
  const netFee = student.totalFee - student.discountAmount;
  const outstandingFee = Math.max(0, netFee - student.paidFee);

  const studentDoubts = db.doubts.filter((d) => d.studentId === student.id);

  const filteredMaterials = useMemo(() => {
    return db.studyMaterials.filter((m) => {
      if (resCat !== 'All' && m.category !== resCat) return false;
      if (resQuery.trim() && !m.title.toLowerCase().includes(resQuery.toLowerCase()) && !m.subjectName.toLowerCase().includes(resQuery.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [db.studyMaterials, resCat, resQuery]);

  const subjectPerfData = [
    { subject: 'Physics', score: 84, target: 88 },
    { subject: 'Chemistry', score: 86, target: 85 },
    { subject: 'Mathematics', score: 74, target: 85 },
  ];

  return (
    <PortalLayout
      requiredRole="student"
      portalTitle="Student Portal"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onSelectTab={(t) => {
        setActiveTab(t);
        setActiveExam(null);
      }}
      onOpenSearch={onOpenSearch}
      onOpenAI={onOpenAI}
    >
      {/* OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="rounded-2xl bg-[#0B1739] text-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-xs text-[#F5B942] font-semibold">{student.studentCode} · {batch.name}</p>
              <h1 className="font-display font-bold text-2xl mt-1">Welcome back, {student.name}</h1>
              <p className="text-xs text-slate-300 mt-1">{course.title} · {batch.schedule} ({batch.timing})</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => {
                  setActiveTab('exams');
                  setActiveExam(db.examinations[0]);
                }}
                className="px-4 py-2 rounded-xl bg-[#F5B942] text-[#0B1739] text-xs font-bold hover:bg-amber-400"
              >
                Take Live Mock Test →
              </button>
              <button
                onClick={() => setActiveTab('doubts')}
                className="px-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-semibold hover:bg-slate-700"
              >
                Ask a Doubt
              </button>
            </div>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <PortalStatCard
              label="Attendance"
              value={`${student.attendancePercent}%`}
              tone="emerald"
              sub={`${presentCount} Present · ${absentCount} Absent`}
            />
            <PortalStatCard
              label="Latest Test Score"
              value={`${student.latestScorePercent}%`}
              tone="blue"
              sub={`Batch Rank #${student.batchRank} (Demo)`}
            />
            <PortalStatCard
              label="Pending Assignments"
              value={pendingAssignments.length}
              tone="amber"
              action={
                <button onClick={() => setActiveTab('assignments')} className="text-[#2563EB] dark:text-blue-400 font-semibold hover:underline">
                  View tasks →
                </button>
              }
            />
            <PortalStatCard
              label="Upcoming Tests"
              value={studentExams.length}
              action={
                <button onClick={() => setActiveTab('exams')} className="text-[#2563EB] dark:text-blue-400 font-semibold hover:underline">
                  Open exam hall →
                </button>
              }
            />
            <PortalStatCard
              label="Fee Outstanding"
              value={formatINR(outstandingFee)}
              className="col-span-2 lg:col-span-1"
              action={
                <button onClick={() => setActiveTab('fees')} className="text-[#2563EB] dark:text-blue-400 font-semibold hover:underline">
                  {outstandingFee > 0 ? 'Pay installment →' : 'All dues cleared ✓'}
                </button>
              }
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <PortalCard
              className="lg:col-span-7"
              title="6-Month Academic Progress"
              rightSlot={<span className="text-xs text-slate-500 dark:text-slate-400">Score % vs Batch Avg</span>}
            >
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={perfData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis domain={[40, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Area type="monotone" dataKey="avgScorePercent" name="Your Score %" stroke="#2563EB" fill="#2563EB" fillOpacity={0.14} strokeWidth={2} />
                    <Area type="monotone" dataKey="batchAveragePercent" name="Batch Avg %" stroke="#94a3b8" fill="transparent" strokeDasharray="4 4" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </PortalCard>

            <PortalCard className="lg:col-span-5" title="Recent Announcements">
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {db.announcements.slice(0, 4).map((a) => (
                  <div key={a.id} className="py-2.5 first:pt-0 last:pb-0">
                    <p className="text-[11px] font-semibold text-[#2563EB] dark:text-blue-400">{a.category} · {formatDateIN(a.publishedAt)}</p>
                    <p className="text-xs font-semibold text-[#0B1739] dark:text-white mt-0.5">{a.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">{a.content}</p>
                  </div>
                ))}
              </div>
            </PortalCard>
          </div>
        </div>
      )}

      {/* MY COURSES */}
      {activeTab === 'courses' && (
        <div className="space-y-6">
          <PortalPageHeader
            kicker={`${course.shortCode} · ${batch.name}`}
            title={course.title}
            subtitle={course.description}
          />
          <PortalCard title="Module-Wise Syllabus Completion">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {course.curriculum.map((mod, idx) => {
                const pct = Math.max(25, 90 - idx * 20);
                return (
                  <div key={mod.module} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#0B1739] dark:text-white">{mod.module}</span>
                      <span className="font-mono-num text-[#2563EB] dark:text-blue-400 font-semibold">{pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                      <div className="h-full bg-[#2563EB]" style={{ width: `${pct}%` }} />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{mod.topics.join(' · ')}</p>
                  </div>
                );
              })}
            </div>
          </PortalCard>
        </div>
      )}

      {/* TIMETABLE */}
      {activeTab === 'timetable' && (
        <div className="space-y-6">
          <PortalPageHeader
            kicker={batch.name}
            title="Class Timetable"
            subtitle="Classroom & faculty schedule at Sector-14 Campus"
            actions={
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                {(['Daily', 'Weekly', 'Monthly'] as const).map((v) => (
                  <button
                    key={v}
                    onClick={() => setTtView(v)}
                    className={`px-3 py-1 rounded-md text-xs font-semibold ${
                      ttView === v ? 'bg-white dark:bg-slate-900 shadow-xs text-[#0B1739] dark:text-white' : 'text-slate-500'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            }
          />
          <PortalCard>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <tr>
                    <th className="py-2.5 pr-4">Day</th>
                    <th className="py-2.5 px-3">Timing</th>
                    <th className="py-2.5 px-3">Subject</th>
                    <th className="py-2.5 px-3">Faculty</th>
                    <th className="py-2.5 px-3">Room</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {(ttView === 'Daily' ? batchTimetable.slice(0, 3) : batchTimetable).map((slot) => {
                    const fac = db.faculty.find((f) => f.id === slot.facultyId);
                    const room = db.classrooms.find((r) => r.id === slot.classroomId);
                    return (
                      <tr key={slot.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="py-3 pr-4 font-bold">{slot.dayOfWeek}</td>
                        <td className="py-3 px-3 font-mono-num">{slot.startTime} – {slot.endTime}</td>
                        <td className="py-3 px-3 font-semibold">{slot.subjectName}</td>
                        <td className="py-3 px-3">{fac?.name}</td>
                        <td className="py-3 px-3">{room?.name}</td>
                        <td className="py-3 px-3">
                          <span className={slot.status === 'Rescheduled' ? 'text-amber-600 font-semibold' : 'text-emerald-600 font-semibold'}>
                            {slot.status}{slot.note ? ` (${slot.note})` : ''}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </PortalCard>
        </div>
      )}

      {/* ATTENDANCE */}
      {activeTab === 'attendance' && (
        <div className="space-y-6">
          <PortalPageHeader
            kicker={batch.name}
            title="Attendance Record"
            subtitle="Daily classroom presence and punctuality log"
          />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <PortalStatCard label="Overall Attendance" value={`${student.attendancePercent}%`} tone="emerald" />
            <PortalStatCard label="Present Days" value={presentCount} />
            <PortalStatCard label="Late Arrivals" value={lateCount} tone="amber" />
            <PortalStatCard label="Absences" value={absentCount} tone="rose" />
          </div>

          <PortalCard title="Recent Attendance Calendar Log">
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
              {studentAttendance.slice(0, 24).map((rec) => (
                <div
                  key={rec.id}
                  className={`p-2.5 rounded-xl border text-xs ${
                    rec.status === 'Present'
                      ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/40 text-emerald-800 dark:text-emerald-300'
                      : rec.status === 'Late'
                      ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/40 text-amber-800 dark:text-amber-300'
                      : 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800/40 text-red-800 dark:text-red-300'
                  }`}
                >
                  <p className="font-mono-num font-semibold">{formatDateIN(rec.date)}</p>
                  <p className="mt-0.5 font-bold">{rec.status} · {rec.subjectName}</p>
                </div>
              ))}
            </div>
          </PortalCard>
        </div>
      )}

      {/* LEARNING RESOURCES */}
      {activeTab === 'resources' && (
        <div className="space-y-5">
          <PortalPageHeader
            kicker="Digital Library"
            title="Learning Resources"
            subtitle="Class notes, DPPs, worksheets, and formula sheets for your course"
          />
          <div className="flex flex-col sm:flex-row gap-3 justify-between">
            <div className="flex flex-wrap gap-1.5">
              {['All', 'Class Notes', 'DPP', 'Worksheet', 'Lecture Recording', 'Formula Sheet', 'Previous Year Questions'].map((c) => (
                <button
                  key={c}
                  onClick={() => setResCat(c)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    resCat === c ? 'bg-[#0B1739] dark:bg-[#2563EB] text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <input
              value={resQuery}
              onChange={(e) => setResQuery(e.target.value)}
              placeholder="Search DPPs, notes..."
              className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMaterials.map((mat) => {
              const bookmarked = db.bookmarkedMaterialIds.includes(mat.id);
              return (
                <PortalCard key={mat.id} className="flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>{mat.category} · {mat.subjectName}</span>
                      <button onClick={() => toggleBookmarkMaterial(mat.id)} aria-label="Bookmark">
                        <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-[#F5B942] text-[#F5B942]' : 'text-slate-400'}`} />
                      </button>
                    </div>
                    <h3 className="font-display font-bold text-sm text-[#0B1739] dark:text-white mt-2">{mat.title}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">{mat.summary}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-400">{mat.fileSize}</span>
                    <button
                      onClick={() => {
                        downloadTextFile(`${mat.id}.txt`, `${mat.title}\n${mat.summary}`);
                        pushToast('Downloaded', mat.title);
                      }}
                      className="inline-flex items-center gap-1 font-semibold text-[#2563EB] dark:text-blue-400"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download
                    </button>
                  </div>
                </PortalCard>
              );
            })}
          </div>
        </div>
      )}

      {/* ASSIGNMENTS */}
      {activeTab === 'assignments' && (
        <div className="space-y-5">
          <PortalPageHeader
            kicker={batch.name}
            title="Assignments & Submissions"
            subtitle="Submit homework sheets and review faculty evaluation marks"
          />
          <div className="flex flex-wrap gap-1.5">
            {(['All', 'Pending', 'Submitted', 'Evaluated'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setAsgFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  asgFilter === f ? 'bg-[#0B1739] dark:bg-[#2563EB] text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {batchAssignments
              .filter((a) => {
                const sub = studentSubmissions.find((s) => s.assignmentId === a.id);
                if (asgFilter === 'Pending') return !sub;
                if (asgFilter === 'Submitted') return sub?.status === 'Submitted';
                if (asgFilter === 'Evaluated') return sub?.status === 'Evaluated';
                return true;
              })
              .map((asg) => {
                const sub = studentSubmissions.find((s) => s.assignmentId === asg.id);
                return (
                  <PortalCard key={asg.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold text-[#2563EB] dark:text-blue-400">{asg.subjectName} · Due {formatDateIN(asg.dueDate)} · Max {asg.maxMarks} Marks</p>
                      <h3 className="font-display font-bold text-base text-[#0B1739] dark:text-white mt-0.5">{asg.title}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{asg.description}</p>
                      {sub && (
                        <div className="mt-2 p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 text-xs">
                          <span className="font-semibold text-emerald-600">{sub.status}</span> · File: {sub.fileName}
                          {typeof sub.marksObtained === 'number' && (
                            <span className="ml-2 font-mono-num font-bold">· Score: {sub.marksObtained}/{asg.maxMarks} ({sub.feedback})</span>
                          )}
                        </div>
                      )}
                    </div>
                    {!sub && (
                      <button
                        onClick={() => setSubmitModalAsg(asg)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B1739] dark:bg-[#2563EB] text-white text-xs font-semibold shrink-0"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        Submit Work
                      </button>
                    )}
                  </PortalCard>
                );
              })}
          </div>

          {submitModalAsg && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
              <div className="max-w-md w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
                <h3 className="font-display font-bold text-lg">Submit Assignment</h3>
                <p className="text-xs text-slate-500">{submitModalAsg.title}</p>
                <div>
                  <label className="block text-xs font-semibold mb-1">Select / Name Solution PDF</label>
                  <input
                    value={submitFileName}
                    onChange={(e) => setSubmitFileName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Notes for Faculty</label>
                  <textarea
                    rows={3}
                    value={submitNotes}
                    onChange={(e) => setSubmitNotes(e.target.value)}
                    placeholder="Any question numbers needing review..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                  />
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setSubmitModalAsg(null)} className="flex-1 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold">
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      submitAssignment(submitModalAsg.id, student.id, submitFileName, submitNotes);
                      setSubmitModalAsg(null);
                    }}
                    className="flex-1 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold"
                  >
                    Confirm Submission
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ONLINE EXAMS & RESULTS */}
      {activeTab === 'exams' && (
        <div className="space-y-6">
          {activeExam ? (
            <OnlineExamRunner
              exam={activeExam}
              studentId={student.id}
              onSubmitAttempt={submitExamAttempt}
              onExit={() => setActiveExam(null)}
            />
          ) : (
            <>
              <PortalPageHeader
                kicker="CBT Assessment Hall"
                title="Online Exams & Results"
                subtitle="Launch NTA-pattern computer-based tests and inspect attempt scores"
              />
              <PortalCard title="Available Online Examinations">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {studentExams.map((ex) => (
                    <div key={ex.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-col justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold text-[#2563EB] dark:text-blue-400">{ex.targetTrack} · {ex.mode}</p>
                        <h3 className="font-display font-bold text-base text-[#0B1739] dark:text-white mt-0.5">{ex.title}</h3>
                        <p className="text-xs text-slate-500 mt-1">
                          {ex.questions.length} Qs · {ex.durationMinutes} mins · Scheduled {formatDateIN(ex.scheduledDate)}
                        </p>
                      </div>
                      <button
                        onClick={() => setActiveExam(ex)}
                        className="w-full py-2.5 rounded-lg bg-[#0B1739] dark:bg-[#2563EB] text-white text-xs font-semibold"
                      >
                        Launch CBT Exam Interface →
                      </button>
                    </div>
                  ))}
                </div>
              </PortalCard>

              <PortalCard title="Completed Exam Attempts & Scores">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                      <tr>
                        <th className="py-2 pr-4">Exam</th>
                        <th className="py-2 px-3">Date</th>
                        <th className="py-2 px-3">Calculated Score</th>
                        <th className="py-2 px-3">Accuracy</th>
                        <th className="py-2 px-3">Illustrative Percentile</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {studentAttempts.map((att) => {
                        const ex = db.examinations.find((e) => e.id === att.examId);
                        return (
                          <tr key={att.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                            <td className="py-3 pr-4 font-semibold">{ex?.title || att.examId}</td>
                            <td className="py-3 px-3 font-mono-num">{formatDateIN(att.submittedAt)}</td>
                            <td className="py-3 px-3 font-mono-num font-bold text-[#2563EB] dark:text-blue-400">{att.obtainedMarks} / {att.totalMarks}</td>
                            <td className="py-3 px-3 font-mono-num">{att.accuracyPercent}%</td>
                            <td className="py-3 px-3 font-mono-num">{att.illustrativePercentile}%ile (Rank #{att.illustrativeRank})</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </PortalCard>
            </>
          )}
        </div>
      )}

      {/* PERFORMANCE ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <PortalPageHeader
            kicker="Diagnostic Breakdown"
            title="Performance Analytics"
            subtitle="Subject-wise target gap and chapter mastery tracker"
          />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <PortalCard title="Subject-Wise Achieved vs Target (%)">
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={subjectPerfData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="subject" tick={{ fontSize: 12 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="score" name="Achieved %" fill="#2563EB" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="target" name="Target %" fill="#F5B942" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </PortalCard>

            <PortalCard title="Chapter Strengths & Focus Areas">
              <div className="space-y-3 text-xs">
                {[
                  { ch: 'Electrostatics & Gauss Law', acc: 92, tag: 'Strong' },
                  { ch: 'Chemical Bonding & VSEPR', acc: 89, tag: 'Strong' },
                  { ch: 'Rotational Dynamics', acc: 68, tag: 'Needs Practice' },
                  { ch: 'Definite Integration', acc: 64, tag: 'Priority Revision' },
                ].map((c) => (
                  <div key={c.ch} className="space-y-1">
                    <div className="flex justify-between">
                      <span className="font-semibold">{c.ch}</span>
                      <span className="font-mono-num">{c.acc}% · {c.tag}</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div className={`h-full ${c.acc >= 80 ? 'bg-emerald-600' : 'bg-amber-500'}`} style={{ width: `${c.acc}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </PortalCard>
          </div>
        </div>
      )}

      {/* DOUBT SUPPORT */}
      {activeTab === 'doubts' && (
        <div className="space-y-6">
          <PortalPageHeader
            kicker="1-on-1 Faculty Desk"
            title="Doubt Support"
            subtitle="Submit chapter-specific questions directly to your batch faculty"
          />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <PortalCard className="lg:col-span-5" title="Ask a Subject Doubt">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Subject</label>
                  <select
                    value={doubtSubject}
                    onChange={(e) => setDoubtSubject(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                  >
                    {course.subjects.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Chapter / Topic</label>
                  <input
                    value={doubtChapter}
                    onChange={(e) => setDoubtChapter(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Your Question</label>
                  <textarea
                    rows={4}
                    value={doubtQuestion}
                    onChange={(e) => setDoubtQuestion(e.target.value)}
                    placeholder="Describe your doubt or formula question..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                  />
                </div>
                <button
                  onClick={() => {
                    if (!doubtQuestion.trim()) return;
                    submitDoubt({ studentId: student.id, subjectName: doubtSubject, chapter: doubtChapter, question: doubtQuestion });
                    setDoubtQuestion('');
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#0B1739] dark:bg-[#2563EB] text-white text-xs font-semibold"
                >
                  Submit Doubt to Faculty
                </button>
              </div>
            </PortalCard>

            <div className="lg:col-span-7 space-y-3">
              {studentDoubts.map((d) => (
                <PortalCard key={d.id} className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="font-semibold text-[#2563EB] dark:text-blue-400">{d.subjectName} · {d.chapter}</span>
                    <span className={`font-semibold ${d.status === 'Resolved' ? 'text-emerald-600' : 'text-amber-600'}`}>{d.status}</span>
                  </div>
                  <p className="text-sm font-medium text-[#0B1739] dark:text-white">{d.question}</p>
                  {d.response && (
                    <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40">
                      <p className="font-semibold text-emerald-800 dark:text-emerald-300">Faculty Reply ({d.response.facultyName}):</p>
                      <p className="mt-1">{d.response.answer}</p>
                    </div>
                  )}
                </PortalCard>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* FEES & RECEIPTS */}
      {activeTab === 'fees' && (
        <div className="space-y-6">
          <PortalPageHeader
            kicker={student.studentCode}
            title="Fees & Printable Receipts"
            subtitle="Track installment due dates and download official receipts"
          />
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <PortalStatCard label="Total Program Fee" value={formatINR(student.totalFee)} />
            <PortalStatCard label="Scholarship Waiver" value={formatINR(student.discountAmount)} tone="emerald" />
            <PortalStatCard label="Amount Paid" value={formatINR(student.paidFee)} tone="blue" />
            <PortalStatCard label="Outstanding" value={formatINR(outstandingFee)} tone="amber" />
          </div>

          <PortalCard title="Installment Schedule">
            <div className="space-y-3">
              {studentInstallments.map((inst) => (
                <div key={inst.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-bold text-sm text-[#0B1739] dark:text-white">{inst.title}</p>
                    <p className="text-slate-500">Due: {formatDateIN(inst.dueDate)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono-num font-bold text-base">{formatINR(inst.amount)}</span>
                    {inst.status === 'Paid' ? (
                      <span className="text-emerald-600 font-semibold">Paid ✓</span>
                    ) : (
                      <button
                        onClick={() => {
                          setPayInstallmentId(inst.id);
                          setPayAmount(inst.amount);
                          setPayTitle(inst.title);
                          setPayOpen(true);
                        }}
                        className="px-3.5 py-2 rounded-lg bg-[#2563EB] text-white font-semibold"
                      >
                        Pay Now (Simulated)
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </PortalCard>

          <PortalCard title="Payment History & Printable Receipts">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <tr>
                    <th className="py-2 pr-4">Receipt No</th>
                    <th className="py-2 px-3">Date</th>
                    <th className="py-2 px-3">Mode</th>
                    <th className="py-2 px-3">Amount</th>
                    <th className="py-2 px-3">Status</th>
                    <th className="py-2 px-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {studentPayments.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 pr-4 font-mono-num font-semibold">{tx.receiptNumber}</td>
                      <td className="py-2.5 px-3 font-mono-num">{formatDateIN(tx.date)}</td>
                      <td className="py-2.5 px-3">{tx.mode}</td>
                      <td className="py-2.5 px-3 font-mono-num font-bold">{formatINR(tx.amount)}</td>
                      <td className="py-2.5 px-3 font-semibold">{tx.status}</td>
                      <td className="py-2.5 px-3">
                        <button onClick={() => setReceiptTx(tx)} className="text-[#2563EB] dark:text-blue-400 font-semibold hover:underline">
                          View Receipt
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

      {/* ID CARD & SETTINGS */}
      {activeTab === 'idcard' && (
        <div className="space-y-6">
          <PortalPageHeader
            kicker={student.studentCode}
            title="ID Card & Settings"
            subtitle="Digital campus identity pass and academic desk support"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <PortalCard
              title="Digital Student ID Card"
              rightSlot={
                <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] dark:text-blue-400 no-print">
                  <Printer className="w-4 h-4" /> Print ID
                </button>
              }
            >
              <div className="rounded-2xl bg-[#0B1739] text-white p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-700 pb-3">
                  <div>
                    <p className="font-display font-bold text-base">NEEV The Foundation</p>
                    <p className="text-[11px] text-[#F5B942]">Sector-14, Sonipat · Session 2026–27</p>
                  </div>
                  <Award className="w-6 h-6 text-[#F5B942]" />
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="text-slate-400">Student Name</p>
                    <p className="font-bold text-sm mt-0.5">{student.name}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">ID Number</p>
                    <p className="font-mono-num font-bold text-sm mt-0.5">{student.studentCode}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">Batch</p>
                    <p className="font-semibold mt-0.5">{batch.name}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">Class</p>
                    <p className="font-semibold mt-0.5">{student.currentClass}</p>
                  </div>
                </div>
              </div>
            </PortalCard>

            <PortalCard title="Help & Academic Support">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0B1739] dark:text-white">
                  <Settings className="w-4 h-4 text-[#2563EB]" />
                  <span>Campus Desk Support</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  For batch transfers, missed test rescheduling, or ID replacement, visit the Academic Desk at 1st Floor, Bharat Hospital Complex, Sector-14, Sonipat or call +91 83548 57000.
                </p>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-[#2563EB]" />
                  <span>Email: {student.email}</span>
                </div>
              </div>
            </PortalCard>
          </div>
        </div>
      )}

      <SimulatedRazorpayModal
        isOpen={payOpen}
        onClose={() => setPayOpen(false)}
        title={payTitle}
        amount={payAmount}
        studentName={student.name}
        onComplete={(status, mode) => {
          recordPayment({
            studentId: student.id,
            installmentId: payInstallmentId,
            amount: payAmount,
            mode,
            purpose: 'Installment',
            status,
            recordedBy: 'Student Portal (Simulated)',
          });
        }}
      />

      <ReceiptModal
        payment={receiptTx}
        student={student}
        courseName={course.title}
        onClose={() => setReceiptTx(null)}
      />
    </PortalLayout>
  );
};
