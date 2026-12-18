import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  Download,
  FileSpreadsheet,
  Globe,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Megaphone,
  Plus,
  Search,
  Settings,
  Users,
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
import { useStore } from '../../contexts/StoreContext';
import { Course, Student } from '../../types';
import { downloadCSV, downloadTextFile, formatDateIN, formatINR } from '../../utils/format';
import { PortalCard, PortalPageHeader, PortalStatCard } from '../../components/portal/PortalUI';

interface Props {
  onOpenSearch: () => void;
  onOpenAI: () => void;
}

const NAV_ITEMS: PortalNavItem[] = [
  { id: 'overview', label: 'Executive Dashboard', icon: <LayoutDashboard className="w-4 h-4" />, group: 'Executive' },
  { id: 'students', label: 'Student Management', icon: <GraduationCap className="w-4 h-4" />, group: 'People' },
  { id: 'faculty', label: 'Faculty & Leaves', icon: <Users className="w-4 h-4" />, group: 'People' },
  { id: 'courses', label: 'Courses & Public Visibility', icon: <BookOpen className="w-4 h-4" />, group: 'Academics' },
  { id: 'batches', label: 'Batches & Classrooms', icon: <Layers className="w-4 h-4" />, group: 'Academics' },
  { id: 'timetable', label: 'Timetable Builder', icon: <Calendar className="w-4 h-4" />, group: 'Academics' },
  { id: 'scholarships', label: 'Scholarships & Exams', icon: <Award className="w-4 h-4" />, group: 'Operations' },
  { id: 'cms', label: 'Website CMS & Notices', icon: <Globe className="w-4 h-4" />, group: 'Operations' },
  { id: 'settings', label: 'Settings & Backup', icon: <Settings className="w-4 h-4" />, group: 'System' },
];

export const AdminPortal: React.FC<Props> = ({ onOpenSearch, onOpenAI }) => {
  const {
    db,
    createStudent,
    updateStudentBatch,
    archiveStudent,
    upsertCourse,
    toggleCoursePublish,
    addBatch,
    addTimetableSlot,
    publishAnnouncement,
    updateSettings,
    updateScholarshipConfig,
    updateLeaveStatus,
    pushToast,
  } = useStore();

  const [activeTab, setActiveTab] = useState('overview');
  const [stuQuery, setStuQuery] = useState('');
  const [stuBatchFilter, setStuBatchFilter] = useState('All');
  const [addStudentOpen, setAddStudentOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  // New Student Form
  const [nsName, setNsName] = useState('');
  const [nsGender, setNsGender] = useState<'Male' | 'Female'>('Male');
  const [nsClass, setNsClass] = useState('Class 11');
  const [nsCourseId, setNsCourseId] = useState(db.courses[0].id);
  const [nsBatchId, setNsBatchId] = useState(db.batches[0].id);
  const [nsParent, setNsParent] = useState('');
  const [nsParentPhone, setNsParentPhone] = useState('+91 98120 ');
  const [nsEmail, setNsEmail] = useState('');
  const [nsPhone, setNsPhone] = useState('+91 98960 ');
  const [nsSchol, setNsSchol] = useState(0);

  // Course Editor
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  // New Batch Form
  const [nbName, setNbName] = useState('');
  const [nbCode, setNbCode] = useState('');
  const [nbCourseId, setNbCourseId] = useState(db.courses[0].id);
  const [nbFacultyId, setNbFacultyId] = useState(db.faculty[0].id);
  const [nbRoomId, setNbRoomId] = useState(db.classrooms[0].id);

  // Timetable Builder
  const [ttBatch, setTtBatch] = useState(db.batches[0].id);
  const [ttDay, setTtDay] = useState<'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat'>('Thu');
  const [ttStart, setTtStart] = useState('15:45');
  const [ttEnd, setTtEnd] = useState('17:15');
  const [ttSubj, setTtSubj] = useState('Physics');
  const [ttFac, setTtFac] = useState(db.faculty[0].id);
  const [ttRoom, setTtRoom] = useState(db.classrooms[0].id);
  const [ttConflictMsg, setTtConflictMsg] = useState('');

  // CMS & Announcements
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annAud, setAnnAud] = useState<'All' | 'Students' | 'Parents' | 'Public'>('All');
  const [cmsHeadline, setCmsHeadline] = useState(db.settings.heroHeadline);
  const [cmsBanner, setCmsBanner] = useState(db.settings.topBannerText);
  const [schDate, setSchDate] = useState(db.scholarshipConfig.examDate);

  const activeStudents = db.students.filter((s) => s.status === 'Active');
  const totalRevenue = db.payments.filter((p) => p.status === 'Success').reduce((a, b) => a + b.amount, 0);
  const totalOutstanding = db.students.reduce((a, s) => a + Math.max(0, s.totalFee - s.discountAmount - s.paidFee), 0);
  const avgAttendance = Math.round(activeStudents.reduce((a, s) => a + s.attendancePercent, 0) / Math.max(1, activeStudents.length));
  const enrolledEnq = db.enquiries.filter((e) => e.stage === 'Enrolled').length;
  const conversionRate = Math.round((enrolledEnq / Math.max(1, db.enquiries.length)) * 100);

  const revenueChartData = [
    { month: 'Jul', collected: 420000, admissions: 18 },
    { month: 'Aug', collected: 510000, admissions: 22 },
    { month: 'Sep', collected: 390000, admissions: 14 },
    { month: 'Oct', collected: 465000, admissions: 19 },
    { month: 'Nov', collected: 540000, admissions: 24 },
    { month: 'Dec', collected: 615000, admissions: 28 },
  ];

  const courseDistData = db.courses.slice(0, 6).map((c) => ({
    name: c.shortCode,
    students: db.students.filter((s) => s.courseId === c.id).length,
  }));

  const filteredStudents = useMemo(() => {
    const q = stuQuery.trim().toLowerCase();
    return db.students.filter((s) => {
      if (stuBatchFilter !== 'All' && s.batchId !== stuBatchFilter) return false;
      if (q && !s.name.toLowerCase().includes(q) && !s.studentCode.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [db.students, stuQuery, stuBatchFilter]);

  return (
    <PortalLayout
      requiredRole="institute_admin"
      portalTitle="Institute Admin ERP"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onOpenSearch={onOpenSearch}
      onOpenAI={onOpenAI}
    >
      {/* EXECUTIVE DASHBOARD */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <PortalPageHeader
            kicker="Sector-14, Sonipat · Session 2026–27"
            title="Institute Executive Overview"
            subtitle="Live student enrollment, revenue collection, attendance, and CRM conversion metrics"
          />
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <PortalStatCard
              label="Active Students"
              value={activeStudents.length}
              sub={`${db.batches.length} Active Batches`}
            />
            <PortalStatCard
              label="Verified Revenue"
              value={formatINR(totalRevenue)}
              tone="emerald"
              sub={`${db.payments.length} transactions`}
            />
            <PortalStatCard
              label="Outstanding Fees"
              value={formatINR(totalOutstanding)}
              tone="amber"
              sub="Across active cohorts"
            />
            <PortalStatCard
              label="Avg Attendance"
              value={`${avgAttendance}%`}
              tone="blue"
              sub={`${db.faculty.length} Faculty Members`}
            />
            <PortalStatCard
              label="CRM Conversion"
              value={`${conversionRate}%`}
              sub={`${db.enquiries.length} Total Enquiries`}
              className="col-span-2 lg:col-span-1"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <PortalCard className="lg:col-span-7" title="Monthly Fee Collection Trend (Demo INR)">
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Area type="monotone" dataKey="collected" name="Collected (INR)" stroke="#2563EB" fill="#2563EB" fillOpacity={0.14} strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </PortalCard>
            <PortalCard className="lg:col-span-5" title="Course Enrollment Distribution">
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={courseDistData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="students" name="Enrolled Students" fill="#0B1739" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </PortalCard>
          </div>
        </div>
      )}

      {/* STUDENT MANAGEMENT */}
      {activeTab === 'students' && (
        <div className="space-y-5">
          <PortalPageHeader
            kicker={`${db.students.length} Records`}
            title="Student Directory & Admissions"
            subtitle="Search enrollees, reassign batches, export CSV rosters, or enroll new students"
            actions={
              <>
                <button
                  onClick={() => {
                    downloadCSV(
                      'neev-students-directory.csv',
                      filteredStudents.map((s) => ({
                        Code: s.studentCode,
                        Name: s.name,
                        Class: s.currentClass,
                        Attendance: `${s.attendancePercent}%`,
                        PaidFee: s.paidFee,
                        Status: s.status,
                      }))
                    );
                    pushToast('Students CSV exported');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" /> Export CSV
                </button>
                <button
                  onClick={() => setAddStudentOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B1739] dark:bg-[#2563EB] text-white text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Student
                </button>
              </>
            }
          />
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input value={stuQuery} onChange={(e) => setStuQuery(e.target.value)} placeholder="Search student or NEEV ID..." className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs" />
            </div>
            <select value={stuBatchFilter} onChange={(e) => setStuBatchFilter(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs">
              <option value="All">All 15 Batches</option>
              {db.batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>

          <PortalCard>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <tr>
                    <th className="py-2 pr-4">ID</th>
                    <th className="py-2 px-3">Student</th>
                    <th className="py-2 px-3">Batch</th>
                    <th className="py-2 px-3">Attendance</th>
                    <th className="py-2 px-3">Paid / Net</th>
                    <th className="py-2 px-3">Status</th>
                    <th className="py-2 px-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredStudents.slice(0, 35).map((s) => {
                    const batch = db.batches.find((b) => b.id === s.batchId);
                    return (
                      <tr key={s.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="py-2.5 pr-4 font-mono-num">{s.studentCode}</td>
                        <td className="py-2.5 px-3 font-semibold">{s.name} ({s.currentClass})</td>
                        <td className="py-2.5 px-3">{batch?.name}</td>
                        <td className="py-2.5 px-3 font-mono-num">{s.attendancePercent}%</td>
                        <td className="py-2.5 px-3 font-mono-num">{formatINR(s.paidFee)} / {formatINR(s.totalFee - s.discountAmount)}</td>
                        <td className="py-2.5 px-3">
                          <span className={s.status === 'Active' ? 'text-emerald-600 font-semibold' : 'text-slate-400'}>{s.status}</span>
                        </td>
                        <td className="py-2.5 px-3 flex items-center gap-2">
                          <button onClick={() => setSelectedStudent(s)} className="text-[#2563EB] dark:text-blue-400 font-semibold">Manage</button>
                          <button onClick={() => archiveStudent(s.id)} className="text-slate-500 hover:text-red-600">
                            {s.status === 'Archived' ? 'Restore' : 'Archive'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </PortalCard>

          {/* Add Student Modal */}
          {addStudentOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
              <div className="max-w-lg w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 text-xs">
                <h3 className="font-display font-bold text-lg">Enroll New Student & Assign Batch</h3>
                <div className="grid grid-cols-2 gap-3">
                  <input value={nsName} onChange={(e) => setNsName(e.target.value)} placeholder="Student Full Name" className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
                  <select value={nsGender} onChange={(e) => setNsGender(e.target.value as 'Male' | 'Female')} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                  <select value={nsClass} onChange={(e) => setNsClass(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
                    {['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12', '12th Pass'].map((c) => <option key={c}>{c}</option>)}
                  </select>
                  <select value={nsCourseId} onChange={(e) => setNsCourseId(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
                    {db.courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                  </select>
                  <select value={nsBatchId} onChange={(e) => setNsBatchId(e.target.value)} className="col-span-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
                    {db.batches.map((b) => <option key={b.id} value={b.id}>{b.name} ({b.code})</option>)}
                  </select>
                  <input value={nsParent} onChange={(e) => setNsParent(e.target.value)} placeholder="Parent Name" className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
                  <input value={nsParentPhone} onChange={(e) => setNsParentPhone(e.target.value)} placeholder="Parent Phone" className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
                  <input value={nsEmail} onChange={(e) => setNsEmail(e.target.value)} placeholder="Student Email" className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
                  <input type="number" value={nsSchol} onChange={(e) => setNsSchol(Number(e.target.value))} placeholder="Scholarship %" className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
                </div>
                <div className="flex gap-2 pt-2">
                  <button onClick={() => setAddStudentOpen(false)} className="flex-1 py-2 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold">Cancel</button>
                  <button
                    onClick={() => {
                      if (!nsName.trim()) return;
                      createStudent({
                        name: nsName,
                        gender: nsGender,
                        currentClass: nsClass,
                        courseId: nsCourseId,
                        batchId: nsBatchId,
                        parentName: nsParent || 'Guardian',
                        parentPhone: nsParentPhone,
                        email: nsEmail || `${nsName.toLowerCase().replace(/\s+/g, '.')}@demo.neevfoundation.in`,
                        phone: nsPhone,
                        scholarshipPercent: nsSchol,
                      });
                      setAddStudentOpen(false);
                      setNsName('');
                    }}
                    className="flex-1 py-2 rounded-lg bg-[#2563EB] text-white font-semibold"
                  >
                    Save & Assign Batch
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Student Manage Drawer */}
          {selectedStudent && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
              <div className="max-w-md w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 text-xs">
                <h3 className="font-display font-bold text-lg">{selectedStudent.name} ({selectedStudent.studentCode})</h3>
                <p>Current Attendance: {selectedStudent.attendancePercent}% · Score: {selectedStudent.latestScorePercent}%</p>
                <div>
                  <label className="block font-semibold mb-1">Reassign Batch</label>
                  <select
                    defaultValue={selectedStudent.batchId}
                    onChange={(e) => {
                      updateStudentBatch(selectedStudent.id, e.target.value);
                      setSelectedStudent(null);
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                  >
                    {db.batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </div>
                <button onClick={() => setSelectedStudent(null)} className="w-full py-2 rounded-lg bg-[#0B1739] text-white font-semibold">
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* FACULTY & LEAVES */}
      {activeTab === 'faculty' && (
        <div className="space-y-6">
          <PortalPageHeader
            kicker={`${db.faculty.length} Educators`}
            title="Faculty Roster & Leave Desk"
            subtitle="Department allocation, assigned cohorts, and leave approvals"
          />
          <PortalCard title={`Faculty Roster (${db.faculty.length})`}>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <tr>
                    <th className="py-2 pr-4">Name</th>
                    <th className="py-2 px-3">Department</th>
                    <th className="py-2 px-3">Qualifications</th>
                    <th className="py-2 px-3">Batches</th>
                    <th className="py-2 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {db.faculty.map((f) => (
                    <tr key={f.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 pr-4 font-semibold">{f.name}</td>
                      <td className="py-2.5 px-3">{f.department}</td>
                      <td className="py-2.5 px-3">{f.qualifications}</td>
                      <td className="py-2.5 px-3 font-mono-num">{f.assignedBatchIds.length}</td>
                      <td className="py-2.5 px-3">{f.employmentStatus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </PortalCard>

          <PortalCard title="Pending Leave Requests">
            <div className="space-y-2.5">
              {db.leaveRequests.map((lv) => {
                const fac = db.faculty.find((f) => f.id === lv.facultyId);
                return (
                  <div key={lv.id} className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div>
                      <p className="font-bold">{fac?.name} · {formatDateIN(lv.fromDate)} to {formatDateIN(lv.toDate)}</p>
                      <p className="text-slate-500">{lv.reason}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{lv.status}</span>
                      {lv.status === 'Pending' && (
                        <>
                          <button onClick={() => updateLeaveStatus(lv.id, 'Approved')} className="px-2.5 py-1 rounded bg-emerald-600 text-white font-semibold">Approve</button>
                          <button onClick={() => updateLeaveStatus(lv.id, 'Rejected')} className="px-2.5 py-1 rounded bg-red-600 text-white font-semibold">Reject</button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </PortalCard>
        </div>
      )}

      {/* COURSE MANAGEMENT */}
      {activeTab === 'courses' && (
        <div className="space-y-5">
          <PortalPageHeader
            kicker="Live Catalog Sync"
            title="Course Catalog & Public Visibility"
            subtitle="Editing a course or toggling publish updates the public Courses page immediately"
          />
          <PortalCard>
            <div className="space-y-3">
              {db.courses.map((c) => (
                <div key={c.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-4 text-xs">
                  <div>
                    <p className="font-bold text-sm text-[#0B1739] dark:text-white">{c.title} ({c.shortCode})</p>
                    <p className="text-slate-500">{c.category} · Fee: <span className="font-mono-num font-semibold">{formatINR(c.feeTotal)}</span> · {c.duration}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleCoursePublish(c.id)}
                      className={`px-3 py-1.5 rounded-lg font-semibold ${c.published ? 'bg-emerald-600 text-white' : 'bg-slate-200 dark:bg-slate-700'}`}
                    >
                      {c.published ? 'Published' : 'Unpublished'}
                    </button>
                    <button onClick={() => setEditingCourse(c)} className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold">
                      Edit Course
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </PortalCard>

          {editingCourse && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
              <div className="max-w-lg w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 text-xs">
                <h3 className="font-display font-bold text-lg">Edit Course — {editingCourse.shortCode}</h3>
                <input
                  value={editingCourse.title}
                  onChange={(e) => setEditingCourse({ ...editingCourse, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
                <input
                  type="number"
                  value={editingCourse.feeTotal}
                  onChange={(e) => setEditingCourse({ ...editingCourse, feeTotal: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num"
                />
                <textarea
                  rows={3}
                  value={editingCourse.description}
                  onChange={(e) => setEditingCourse({ ...editingCourse, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
                <div className="flex gap-2">
                  <button onClick={() => setEditingCourse(null)} className="flex-1 py-2 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold">Cancel</button>
                  <button
                    onClick={() => {
                      upsertCourse(editingCourse);
                      setEditingCourse(null);
                    }}
                    className="flex-1 py-2 rounded-lg bg-[#2563EB] text-white font-semibold"
                  >
                    Save & Sync Website
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* BATCHES */}
      {activeTab === 'batches' && (
        <div className="space-y-6">
          <PortalPageHeader
            kicker="Classroom Allocation"
            title="Batches & Classrooms"
            subtitle="Provision new student cohorts and assign lead faculty and rooms"
          />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <PortalCard className="lg:col-span-4" title="Create New Batch">
              <div className="space-y-3 text-xs">
                <input value={nbName} onChange={(e) => setNbName(e.target.value)} placeholder="Batch Name" className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
                <input value={nbCode} onChange={(e) => setNbCode(e.target.value)} placeholder="Batch Code (e.g. JEE-26C)" className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
                <select value={nbCourseId} onChange={(e) => setNbCourseId(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
                  {db.courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
                <select value={nbFacultyId} onChange={(e) => setNbFacultyId(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
                  {db.faculty.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select>
                <select value={nbRoomId} onChange={(e) => setNbRoomId(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
                  {db.classrooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
                <button
                  onClick={() => {
                    if (!nbName.trim()) return;
                    addBatch({
                      name: nbName,
                      code: nbCode || 'BATCH-NEW',
                      courseId: nbCourseId,
                      academicSession: '2026–27',
                      capacity: 40,
                      leadFacultyId: nbFacultyId,
                      classroomId: nbRoomId,
                      schedule: 'Mon–Fri',
                      timing: '4:00 PM – 6:30 PM',
                      status: 'Active',
                    });
                    setNbName('');
                    setNbCode('');
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#0B1739] dark:bg-[#2563EB] text-white font-semibold"
                >
                  Create Batch
                </button>
              </div>
            </PortalCard>
            <PortalCard className="lg:col-span-8" title={`Active Batches (${db.batches.length})`}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {db.batches.map((b) => (
                  <div key={b.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
                    <p className="font-bold text-sm text-[#0B1739] dark:text-white">{b.name} ({b.code})</p>
                    <p className="text-slate-500 mt-0.5">{b.schedule} · {b.timing}</p>
                    <p className="font-mono-num text-[#2563EB] dark:text-blue-400 font-semibold mt-1">{b.enrolledCount}/{b.capacity} Enrolled · {b.status}</p>
                  </div>
                ))}
              </div>
            </PortalCard>
          </div>
        </div>
      )}

      {/* TIMETABLE BUILDER WITH CONFLICT DETECTION */}
      {activeTab === 'timetable' && (
        <div className="space-y-6">
          <PortalPageHeader
            kicker="Auto Conflict Detection"
            title="Timetable Builder"
            subtitle="Schedule batch lectures with automatic faculty and classroom overlap checks"
          />
          <PortalCard>
            <div className="space-y-5">
              {ttConflictMsg && <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/40 text-xs text-red-700 dark:text-red-300 font-semibold">{ttConflictMsg}</div>}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 text-xs">
                <select value={ttBatch} onChange={(e) => setTtBatch(e.target.value)} className="px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
                  {db.batches.map((b) => <option key={b.id} value={b.id}>{b.code}</option>)}
                </select>
                <select value={ttDay} onChange={(e) => setTtDay(e.target.value as 'Mon')} className="px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <option key={d}>{d}</option>)}
                </select>
                <input value={ttStart} onChange={(e) => setTtStart(e.target.value)} className="px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num" />
                <input value={ttEnd} onChange={(e) => setTtEnd(e.target.value)} className="px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num" />
                <input value={ttSubj} onChange={(e) => setTtSubj(e.target.value)} className="px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
                <select value={ttFac} onChange={(e) => setTtFac(e.target.value)} className="px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
                  {db.faculty.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select>
                <select value={ttRoom} onChange={(e) => setTtRoom(e.target.value)} className="px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
                  {db.classrooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </div>
              <button
                onClick={() => {
                  const res = addTimetableSlot({
                    batchId: ttBatch,
                    dayOfWeek: ttDay,
                    startTime: ttStart,
                    endTime: ttEnd,
                    subjectName: ttSubj,
                    facultyId: ttFac,
                    classroomId: ttRoom,
                    status: 'Scheduled',
                  });
                  setTtConflictMsg(res.ok ? '' : res.conflict || 'Conflict detected');
                }}
                className="px-5 py-2 rounded-xl bg-[#0B1739] dark:bg-[#2563EB] text-white text-xs font-semibold"
              >
                Add Lecture Slot
              </button>

              <div className="overflow-x-auto pt-2">
                <table className="w-full text-xs text-left">
                  <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <tr>
                      <th className="py-2 pr-3">Day</th>
                      <th className="py-2 px-3">Time</th>
                      <th className="py-2 px-3">Batch</th>
                      <th className="py-2 px-3">Subject</th>
                      <th className="py-2 px-3">Faculty</th>
                      <th className="py-2 px-3">Room</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {db.timetable.map((t) => (
                      <tr key={t.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="py-2 pr-3 font-bold">{t.dayOfWeek}</td>
                        <td className="py-2 px-3 font-mono-num">{t.startTime}–{t.endTime}</td>
                        <td className="py-2 px-3">{db.batches.find((b) => b.id === t.batchId)?.name}</td>
                        <td className="py-2 px-3">{t.subjectName}</td>
                        <td className="py-2 px-3">{db.faculty.find((f) => f.id === t.facultyId)?.name}</td>
                        <td className="py-2 px-3">{db.classrooms.find((r) => r.id === t.classroomId)?.name}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </PortalCard>
        </div>
      )}

      {/* SCHOLARSHIPS */}
      {activeTab === 'scholarships' && (
        <div className="space-y-6">
          <PortalPageHeader
            kicker="NEEV-TSE Portal Sync"
            title="Scholarships & Exams"
            subtitle="Configure scholarship test date and monitor admit-card registrations"
          />
          <PortalCard title="NEEV-TSE Scholarship Configuration">
            <div className="space-y-4">
              <div className="flex flex-wrap items-end gap-3 text-xs">
                <div>
                  <label className="block font-semibold mb-1">Exam Date (Updates Public Countdown)</label>
                  <input type="date" value={schDate} onChange={(e) => setSchDate(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
                </div>
                <button onClick={() => updateScholarshipConfig({ examDate: schDate })} className="px-4 py-2 rounded-lg bg-[#2563EB] text-white font-semibold">
                  Save Exam Date
                </button>
              </div>
              <div className="pt-3">
                <p className="text-xs font-semibold mb-2">Registered Applicants ({db.scholarshipApplications.length})</p>
                {db.scholarshipApplications.map((a) => (
                  <div key={a.id} className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs flex justify-between mb-2">
                    <span><strong>{a.studentName}</strong> ({a.rollNumber}) · {a.currentClass} · {a.targetTrack}</span>
                    <span className="font-mono-num text-emerald-600 font-semibold">{a.paymentStatus}</span>
                  </div>
                ))}
              </div>
            </div>
          </PortalCard>
        </div>
      )}

      {/* WEBSITE CMS & ANNOUNCEMENTS */}
      {activeTab === 'cms' && (
        <div className="space-y-6">
          <PortalPageHeader
            kicker="Live Storefront Sync"
            title="Website CMS & Notices"
            subtitle="Publish institute-wide notices and edit homepage headline & announcement bar copy"
          />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <PortalCard>
              <div className="space-y-4 text-xs">
                <div className="flex items-center gap-2">
                  <Megaphone className="w-4 h-4 text-[#2563EB]" />
                  <h2 className="font-display font-bold text-lg text-[#0B1739] dark:text-white">Publish Announcement</h2>
                </div>
                <input value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} placeholder="Announcement Title" className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
                <select value={annAud} onChange={(e) => setAnnAud(e.target.value as 'All')} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950">
                  <option value="All">All Portals & Public</option>
                  <option value="Students">Students Only</option>
                  <option value="Parents">Parents Only</option>
                  <option value="Public">Public Notice Board</option>
                </select>
                <textarea rows={3} value={annContent} onChange={(e) => setAnnContent(e.target.value)} placeholder="Notice details..." className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
                <button
                  onClick={() => {
                    if (!annTitle.trim()) return;
                    publishAnnouncement({
                      title: annTitle,
                      content: annContent || 'Please check updated portal schedule.',
                      category: 'Academic',
                      targetAudience: annAud,
                      authorName: 'Meenakshi Deswal (Admin)',
                      pinned: true,
                    });
                    setAnnTitle('');
                    setAnnContent('');
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#0B1739] dark:bg-[#2563EB] text-white font-semibold"
                >
                  Publish & Notify Users
                </button>
              </div>
            </PortalCard>

            <PortalCard title="Homepage CMS Content">
              <div className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold mb-1">Top Announcement Bar Text</label>
                  <input value={cmsBanner} onChange={(e) => setCmsBanner(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Hero Headline</label>
                  <input value={cmsHeadline} onChange={(e) => setCmsHeadline(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950" />
                </div>
                <button
                  onClick={() => updateSettings({ topBannerText: cmsBanner, heroHeadline: cmsHeadline })}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-semibold"
                >
                  Update Live Public Website
                </button>
              </div>
            </PortalCard>
          </div>
        </div>
      )}

      {/* SETTINGS & BACKUP */}
      {activeTab === 'settings' && (
        <div className="space-y-6">
          <PortalPageHeader
            kicker="Local Demo State"
            title="Settings & Backup"
            subtitle="Export complete demonstration JSON snapshots for offline archival"
          />
          <PortalCard className="max-w-2xl" title="Institute Backup & Data Export">
            <div className="space-y-4 text-xs">
              <p className="text-slate-500">Export the complete demonstration JSON state (120 students, 80 parents, 100 payments, 40 enquiries, and CMS data).</p>
              <button
                onClick={() => {
                  downloadTextFile('neev-demo-backup.json', JSON.stringify(db, null, 2), 'application/json');
                  pushToast('JSON Backup Downloaded');
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B1739] dark:bg-[#2563EB] text-white font-semibold"
              >
                <Download className="w-4 h-4" />
                Download Full JSON Backup
              </button>
            </div>
          </PortalCard>
        </div>
      )}
    </PortalLayout>
  );
};
