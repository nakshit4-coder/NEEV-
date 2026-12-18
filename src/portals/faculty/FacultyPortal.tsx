import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  ClipboardList,
  FilePlus2,
  LayoutDashboard,
  MessageSquare,
  Plane,
  Upload,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { PortalLayout, PortalNavItem } from '../../layouts/PortalLayout';
import { useAuth } from '../../contexts/AuthContext';
import { useStore } from '../../contexts/StoreContext';
import { formatDateIN, todayISO } from '../../utils/format';
import { PortalCard, PortalStatCard } from '../../components/portal/PortalUI';

interface Props {
  onOpenSearch: () => void;
  onOpenAI: () => void;
}

const NAV_ITEMS: PortalNavItem[] = [
  { id: 'overview', label: 'Faculty Dashboard', icon: <LayoutDashboard className="w-4 h-4" />, group: 'Teaching' },
  { id: 'attendance', label: 'Mark Attendance', icon: <CheckCircle2 className="w-4 h-4" />, group: 'Teaching' },
  { id: 'assignments', label: 'Assignments & Grading', icon: <ClipboardList className="w-4 h-4" />, group: 'Academics' },
  { id: 'materials', label: 'Study Materials', icon: <Upload className="w-4 h-4" />, group: 'Academics' },
  { id: 'exams', label: 'Examination Builder', icon: <FilePlus2 className="w-4 h-4" />, group: 'Assessments' },
  { id: 'analytics', label: 'Student Analytics', icon: <BarChart3 className="w-4 h-4" />, group: 'Assessments' },
  { id: 'doubts', label: 'Doubt Queue', icon: <MessageSquare className="w-4 h-4" />, group: 'Support' },
  { id: 'leaves', label: 'Leave Applications', icon: <Plane className="w-4 h-4" />, group: 'HR' },
];

export const FacultyPortal: React.FC<Props> = ({ onOpenSearch, onOpenAI }) => {
  const { user } = useAuth();
  const {
    db,
    markBatchAttendance,
    createAssignment,
    evaluateSubmission,
    addStudyMaterial,
    createExamination,
    resolveDoubt,
    submitLeaveRequest,
  } = useStore();

  const [activeTab, setActiveTab] = useState('overview');
  const faculty = db.faculty.find((f) => f.id === user?.linkedEntityId) || db.faculty[0];
  const assignedBatches = db.batches.filter((b) => faculty.assignedBatchIds.includes(b.id));

  // Attendance state
  const [attBatchId, setAttBatchId] = useState(assignedBatches[0]?.id || db.batches[0].id);
  const [attDate, setAttDate] = useState(todayISO());
  const batchStudents = useMemo(
    () => db.students.filter((s) => s.batchId === attBatchId && s.status === 'Active'),
    [db.students, attBatchId]
  );
  const [attStatuses, setAttStatuses] = useState<Record<string, 'Present' | 'Absent' | 'Late'>>({});

  const getStudentAttStatus = (stuId: string) => attStatuses[stuId] || 'Present';

  // Assignment form
  const [asgTitle, setAsgTitle] = useState('');
  const [asgBatchId, setAsgBatchId] = useState(assignedBatches[0]?.id || db.batches[0].id);
  const [asgDueDate, setAsgDueDate] = useState(todayISO());
  const [asgMarks, setAsgMarks] = useState(40);
  const [asgDesc, setAsgDesc] = useState('');
  const [gradeInputs, setGradeInputs] = useState<Record<string, { marks: string; feedback: string }>>({});

  // Study material form
  const [matTitle, setMatTitle] = useState('');
  const [matCat, setMatCat] = useState<'Class Notes' | 'DPP' | 'Worksheet' | 'Formula Sheet'>('DPP');
  const [matSummary, setMatSummary] = useState('');

  // Exam builder form
  const [examTitle, setExamTitle] = useState('');
  const [examBatchId, setExamBatchId] = useState(assignedBatches[0]?.id || db.batches[0].id);
  const [examDuration, setExamDuration] = useState(45);
  const [examDate, setExamDate] = useState(todayISO());
  const [examStatus, setExamStatus] = useState<'Published' | 'Draft'>('Published');
  const [customQPrompt, setCustomQPrompt] = useState('');
  const [customQAns, setCustomQAns] = useState('0');

  // Student analytics filter
  const [stuSeg, setStuSeg] = useState<'All' | 'Low Attendance' | 'Struggling' | 'High Performers'>('All');

  // Doubt answer
  const [doubtAnswers, setDoubtAnswers] = useState<Record<string, string>>({});

  // Leave form
  const [leaveFrom, setLeaveFrom] = useState(todayISO());
  const [leaveTo, setLeaveTo] = useState(todayISO());
  const [leaveReason, setLeaveReason] = useState('');

  const todaySchedule = db.timetable.filter((t) => t.facultyId === faculty.id);

  const analyzedStudents = useMemo(() => {
    const myBatchIds = new Set(assignedBatches.map((b) => b.id));
    const cohort = db.students.filter((s) => myBatchIds.has(s.batchId));
    if (stuSeg === 'Low Attendance') return cohort.filter((s) => s.attendancePercent < 80);
    if (stuSeg === 'Struggling') return cohort.filter((s) => s.latestScorePercent < 65);
    if (stuSeg === 'High Performers') return cohort.filter((s) => s.latestScorePercent >= 85);
    return cohort;
  }, [db.students, assignedBatches, stuSeg]);

  const pendingSubCount = db.submissions.filter((s) => s.status === 'Submitted').length;
  const openDoubtCount = db.doubts.filter((d) => d.status !== 'Resolved').length;

  return (
    <PortalLayout
      requiredRole="faculty"
      portalTitle="Faculty Workspace"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onOpenSearch={onOpenSearch}
      onOpenAI={onOpenAI}
    >
      {/* OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="rounded-2xl bg-[#0B1739] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs text-[#F5B942] font-semibold">
                {faculty.department} · {faculty.qualifications}
              </p>
              <h1 className="font-display font-bold text-2xl mt-1">{faculty.name}</h1>
              <p className="text-xs text-slate-300 mt-1">
                {assignedBatches.length} Assigned Batches · Attendance {faculty.attendancePercent}%
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setActiveTab('attendance')}
                className="px-4 py-2 rounded-xl bg-[#F5B942] text-[#0B1739] text-xs font-bold hover:bg-amber-400"
              >
                Mark Today's Attendance
              </button>
              <button
                onClick={() => setActiveTab('assignments')}
                className="px-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs font-semibold hover:bg-slate-700"
              >
                Publish Assignment
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <PortalStatCard
              label="Assigned Batches"
              value={assignedBatches.length}
              sub="Active teaching cohorts"
            />
            <PortalStatCard
              label="Pending Submissions"
              value={pendingSubCount}
              tone="blue"
              action={
                <button
                  onClick={() => setActiveTab('assignments')}
                  className="font-semibold text-[#2563EB] hover:underline"
                >
                  Grade now →
                </button>
              }
            />
            <PortalStatCard
              label="Open Doubts"
              value={openDoubtCount}
              tone="amber"
              action={
                <button
                  onClick={() => setActiveTab('doubts')}
                  className="font-semibold text-[#2563EB] hover:underline"
                >
                  Resolve →
                </button>
              }
            />
            <PortalStatCard
              label="Scheduled Classes"
              value={todaySchedule.length}
              sub="Weekly timetable slots"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <PortalCard
              title="Weekly Lecture Schedule"
              rightSlot={<Calendar className="w-4 h-4 text-[#2563EB]" />}
            >
              <div className="space-y-2 text-xs">
                {todaySchedule.map((slot) => {
                  const batch = db.batches.find((b) => b.id === slot.batchId);
                  return (
                    <div
                      key={slot.id}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex justify-between"
                    >
                      <div>
                        <p className="font-bold">
                          {slot.dayOfWeek} · {slot.subjectName}
                        </p>
                        <p className="text-slate-500">{batch?.name}</p>
                      </div>
                      <span className="font-mono-num font-semibold text-[#2563EB]">
                        {slot.startTime}–{slot.endTime}
                      </span>
                    </div>
                  );
                })}
              </div>
            </PortalCard>

            <PortalCard title="Assigned Batches">
              <div className="space-y-2 text-xs">
                {assignedBatches.map((b) => (
                  <div
                    key={b.id}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-bold text-sm">
                        {b.name} ({b.code})
                      </p>
                      <p className="text-slate-500">
                        {b.schedule} · {b.timing}
                      </p>
                    </div>
                    <span className="font-mono-num font-semibold">{b.enrolledCount} Students</span>
                  </div>
                ))}
              </div>
            </PortalCard>
          </div>
        </div>
      )}

      {/* MARK ATTENDANCE */}
      {activeTab === 'attendance' && (
        <PortalCard
          title="Classroom Attendance Register"
          subtitle="Saving attendance immediately updates Student and Parent portals"
          rightSlot={
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={attBatchId}
                onChange={(e) => setAttBatchId(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-semibold"
              >
                {db.batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={attDate}
                onChange={(e) => setAttDate(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono-num"
              />
              <button
                onClick={() => {
                  const allPresent: Record<string, 'Present'> = {};
                  batchStudents.forEach((s) => (allPresent[s.id] = 'Present'));
                  setAttStatuses(allPresent);
                }}
                className="px-3 py-2 rounded-lg border border-emerald-300 text-emerald-700 dark:text-emerald-300 text-xs font-semibold"
              >
                Mark All Present
              </button>
            </div>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <tr>
                  <th className="py-2.5 pr-4">Student Code</th>
                  <th className="py-2.5 px-3">Student Name</th>
                  <th className="py-2.5 px-3">Current %</th>
                  <th className="py-2.5 px-3">Today's Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {batchStudents.map((st) => {
                  const status = getStudentAttStatus(st.id);
                  return (
                    <tr key={st.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-3 pr-4 font-mono-num">{st.studentCode}</td>
                      <td className="py-3 px-3 font-semibold">{st.name}</td>
                      <td className="py-3 px-3 font-mono-num">{st.attendancePercent}%</td>
                      <td className="py-3 px-3">
                        <div className="inline-flex gap-1">
                          {(['Present', 'Absent', 'Late'] as const).map((opt) => (
                            <button
                              key={opt}
                              onClick={() => setAttStatuses((prev) => ({ ...prev, [st.id]: opt }))}
                              className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                                status === opt
                                  ? opt === 'Present'
                                    ? 'bg-emerald-600 text-white'
                                    : opt === 'Absent'
                                    ? 'bg-red-600 text-white'
                                    : 'bg-amber-500 text-white'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-5">
            <button
              onClick={() => {
                const payload: Record<string, 'Present' | 'Absent' | 'Late'> = {};
                batchStudents.forEach((s) => (payload[s.id] = getStudentAttStatus(s.id)));
                markBatchAttendance(attBatchId, attDate, faculty.subject, faculty.id, payload);
              }}
              className="px-6 py-2.5 rounded-xl bg-[#0B1739] dark:bg-[#2563EB] text-white text-xs font-semibold"
            >
              Save Attendance Register
            </button>
          </div>
        </PortalCard>
      )}

      {/* ASSIGNMENTS & GRADING */}
      {activeTab === 'assignments' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <PortalCard title="Publish New Assignment" className="lg:col-span-5">
            <div className="space-y-3 text-xs">
              <input
                value={asgTitle}
                onChange={(e) => setAsgTitle(e.target.value)}
                placeholder="Assignment Title (e.g., Gauss Law Sheet #08)"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <select
                value={asgBatchId}
                onChange={(e) => setAsgBatchId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                {db.batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="date"
                  value={asgDueDate}
                  onChange={(e) => setAsgDueDate(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
                <input
                  type="number"
                  value={asgMarks}
                  onChange={(e) => setAsgMarks(Number(e.target.value))}
                  placeholder="Max Marks"
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <textarea
                rows={3}
                value={asgDesc}
                onChange={(e) => setAsgDesc(e.target.value)}
                placeholder="Instructions for students..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <button
                onClick={() => {
                  if (!asgTitle.trim()) return;
                  const batch = db.batches.find((b) => b.id === asgBatchId) || db.batches[0];
                  createAssignment({
                    title: asgTitle,
                    subjectName: faculty.subject,
                    courseId: batch.courseId,
                    batchId: asgBatchId,
                    facultyId: faculty.id,
                    dueDate: asgDueDate,
                    maxMarks: asgMarks,
                    description: asgDesc || 'Solve all questions neatly and upload PDF.',
                  });
                  setAsgTitle('');
                  setAsgDesc('');
                }}
                className="w-full py-2.5 rounded-xl bg-[#0B1739] dark:bg-[#2563EB] text-white font-semibold"
              >
                Publish to Batch Students
              </button>
            </div>
          </PortalCard>

          <PortalCard title="Student Submissions Queue" className="lg:col-span-7">
            <div className="space-y-3">
              {db.submissions.map((sub) => {
                const asg = db.assignments.find((a) => a.id === sub.assignmentId);
                const stu = db.students.find((s) => s.id === sub.studentId);
                const g = gradeInputs[sub.id] || {
                  marks: String(sub.marksObtained ?? 35),
                  feedback: sub.feedback || '',
                };
                return (
                  <div
                    key={sub.id}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs space-y-2"
                  >
                    <div className="flex justify-between">
                      <span className="font-bold text-sm">
                        {stu?.name} · {asg?.title}
                      </span>
                      <span className="font-semibold text-[#2563EB]">{sub.status}</span>
                    </div>
                    <p className="text-slate-500">
                      File: {sub.fileName} · Submitted {formatDateIN(sub.submittedAt)}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <input
                        type="number"
                        value={g.marks}
                        onChange={(e) =>
                          setGradeInputs((p) => ({
                            ...p,
                            [sub.id]: { ...g, marks: e.target.value },
                          }))
                        }
                        className="w-20 px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num"
                        placeholder="Marks"
                      />
                      <input
                        value={g.feedback}
                        onChange={(e) =>
                          setGradeInputs((p) => ({
                            ...p,
                            [sub.id]: { ...g, feedback: e.target.value },
                          }))
                        }
                        className="flex-1 px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                        placeholder="Feedback comment..."
                      />
                      <button
                        onClick={() =>
                          evaluateSubmission(sub.id, Number(g.marks) || 0, g.feedback || 'Evaluated.')
                        }
                        className="px-3 py-1.5 rounded bg-emerald-600 text-white font-semibold"
                      >
                        Save Grade
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </PortalCard>
        </div>
      )}

      {/* STUDY MATERIALS */}
      {activeTab === 'materials' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <PortalCard title="Upload Study Material" className="lg:col-span-5">
            <div className="space-y-3 text-xs">
              <input
                value={matTitle}
                onChange={(e) => setMatTitle(e.target.value)}
                placeholder="Resource Title"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <select
                value={matCat}
                onChange={(e) => setMatCat(e.target.value as 'DPP')}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="DPP">DPP</option>
                <option value="Class Notes">Class Notes</option>
                <option value="Worksheet">Worksheet</option>
                <option value="Formula Sheet">Formula Sheet</option>
              </select>
              <textarea
                rows={3}
                value={matSummary}
                onChange={(e) => setMatSummary(e.target.value)}
                placeholder="Topic summary..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <button
                onClick={() => {
                  if (!matTitle.trim()) return;
                  addStudyMaterial({
                    title: matTitle,
                    category: matCat,
                    subjectName: faculty.subject,
                    courseId: 'crs-jee-1y',
                    uploadedBy: faculty.name,
                    fileSize: '1.8 MB PDF',
                    isPublicResource: false,
                    summary: matSummary || 'Batch study resource uploaded by faculty.',
                  });
                  setMatTitle('');
                  setMatSummary('');
                }}
                className="w-full py-2.5 rounded-xl bg-[#0B1739] dark:bg-[#2563EB] text-white font-semibold"
              >
                Upload to Student Portal
              </button>
            </div>
          </PortalCard>

          <PortalCard
            title={`Published Resources (${db.studyMaterials.length})`}
            className="lg:col-span-7"
          >
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {db.studyMaterials.map((m) => (
                <div key={m.id} className="py-2.5 flex justify-between">
                  <div>
                    <p className="font-bold">{m.title}</p>
                    <p className="text-slate-500">
                      {m.category} · {m.subjectName}
                    </p>
                  </div>
                  <span className="font-mono-num text-slate-400">{m.fileSize}</span>
                </div>
              ))}
            </div>
          </PortalCard>
        </div>
      )}

      {/* EXAMINATION BUILDER */}
      {activeTab === 'exams' && (
        <PortalCard title="Examination & Question Builder" className="max-w-3xl">
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <input
                value={examTitle}
                onChange={(e) => setExamTitle(e.target.value)}
                placeholder="Examination Title"
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <select
                value={examBatchId}
                onChange={(e) => setExamBatchId(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                {db.batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <input
                type="number"
                value={examDuration}
                onChange={(e) => setExamDuration(Number(e.target.value))}
                placeholder="Duration (mins)"
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <textarea
              rows={2}
              value={customQPrompt}
              onChange={(e) => setCustomQPrompt(e.target.value)}
              placeholder="Add sample question prompt (optional — uses Physics question bank if left blank)..."
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            />
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <select
                value={examStatus}
                onChange={(e) => setExamStatus(e.target.value as 'Published' | 'Draft')}
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="Published">Status: Published</option>
                <option value="Draft">Status: Draft</option>
              </select>
              <input
                value={customQAns}
                onChange={(e) => setCustomQAns(e.target.value)}
                placeholder="Answer Key Index (0-3)"
                className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 w-40"
              />
              <button
                onClick={() => {
                  if (!examTitle.trim()) return;
                  const batch = db.batches.find((b) => b.id === examBatchId) || db.batches[0];
                  const sampleBank = db.examinations[0].questions.slice(0, 3);
                  createExamination({
                    title: examTitle,
                    examType: 'Unit Test',
                    targetTrack: 'IIT-JEE',
                    courseId: batch.courseId,
                    batchId: examBatchId,
                    scheduledDate: examDate,
                    durationMinutes: examDuration,
                    totalMarks: 12,
                    negativeMarking: true,
                    mode: 'Online',
                    status: examStatus,
                    instructions: ['Answer carefully. +4/-1 marking scheme applies.'],
                    questions: customQPrompt.trim()
                      ? [
                          {
                            id: `q-custom-${Date.now()}`,
                            section: faculty.subject,
                            subjectName: faculty.subject,
                            chapter: 'Core Topic',
                            type: 'single_mcq',
                            prompt: customQPrompt,
                            options: ['Option A', 'Option B', 'Option C', 'Option D'],
                            correctAnswer: customQAns,
                            positiveMarks: 4,
                            negativeMarks: 1,
                            solution: 'Faculty authored question solution.',
                            difficulty: 'Moderate',
                          },
                          ...sampleBank.slice(0, 2),
                        ]
                      : sampleBank,
                    isInteractiveSample: true,
                  });
                  setExamTitle('');
                  setCustomQPrompt('');
                }}
                className="px-5 py-2 rounded-xl bg-[#0B1739] dark:bg-[#2563EB] text-white font-semibold"
              >
                Save Examination
              </button>
            </div>
          </div>
        </PortalCard>
      )}

      {/* STUDENT ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-1.5">
            {(['All', 'Low Attendance', 'Struggling', 'High Performers'] as const).map((seg) => (
              <button
                key={seg}
                onClick={() => setStuSeg(seg)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  stuSeg === seg
                    ? 'bg-[#0B1739] dark:bg-[#2563EB] text-white'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
                }`}
              >
                {seg}
              </button>
            ))}
          </div>

          <PortalCard title={`Batch Performance Distribution (${analyzedStudents.length} Students)`}>
            <div className="h-56 mb-6">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analyzedStudents.slice(0, 12)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="latestScorePercent" name="Score %" fill="#2563EB" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="attendancePercent" name="Attendance %" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <tr>
                    <th className="py-2.5 pr-4">Student</th>
                    <th className="py-2.5 px-3">Code</th>
                    <th className="py-2.5 px-3">Attendance</th>
                    <th className="py-2.5 px-3">Latest Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {analyzedStudents.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 pr-4 font-semibold">{s.name}</td>
                      <td className="py-2.5 px-3 font-mono-num">{s.studentCode}</td>
                      <td
                        className={`py-2.5 px-3 font-mono-num font-bold ${
                          s.attendancePercent < 80 ? 'text-red-600' : 'text-emerald-600'
                        }`}
                      >
                        {s.attendancePercent}%
                      </td>
                      <td className="py-2.5 px-3 font-mono-num font-bold">{s.latestScorePercent}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </PortalCard>
        </div>
      )}

      {/* DOUBTS */}
      {activeTab === 'doubts' && (
        <div className="space-y-4">
          {db.doubts.map((d) => {
            const stu = db.students.find((s) => s.id === d.studentId);
            return (
              <div
                key={d.id}
                className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 space-y-3 text-xs"
              >
                <div className="flex justify-between">
                  <span className="font-bold text-sm">
                    {stu?.name} · {d.subjectName} ({d.chapter})
                  </span>
                  <span
                    className={
                      d.status === 'Resolved'
                        ? 'text-emerald-600 font-semibold'
                        : 'text-amber-600 font-semibold'
                    }
                  >
                    {d.status}
                  </span>
                </div>
                <p className="text-sm">{d.question}</p>
                {d.response ? (
                  <p className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300">
                    <strong>Replied:</strong> {d.response.answer}
                  </p>
                ) : (
                  <div className="flex gap-2">
                    <input
                      value={doubtAnswers[d.id] || ''}
                      onChange={(e) => setDoubtAnswers((p) => ({ ...p, [d.id]: e.target.value }))}
                      placeholder="Write step-by-step explanation..."
                      className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                    />
                    <button
                      onClick={() => {
                        if (!doubtAnswers[d.id]?.trim()) return;
                        resolveDoubt(d.id, faculty.name, doubtAnswers[d.id]);
                      }}
                      className="px-4 py-2 rounded-lg bg-[#2563EB] text-white font-semibold"
                    >
                      Send Reply
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* LEAVES */}
      {activeTab === 'leaves' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <PortalCard title="Apply for Faculty Leave">
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="date"
                  value={leaveFrom}
                  onChange={(e) => setLeaveFrom(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
                <input
                  type="date"
                  value={leaveTo}
                  onChange={(e) => setLeaveTo(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <textarea
                rows={3}
                value={leaveReason}
                onChange={(e) => setLeaveReason(e.target.value)}
                placeholder="Reason & substitute faculty arrangement..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <button
                onClick={() => {
                  if (!leaveReason.trim()) return;
                  submitLeaveRequest({
                    facultyId: faculty.id,
                    fromDate: leaveFrom,
                    toDate: leaveTo,
                    reason: leaveReason,
                  });
                  setLeaveReason('');
                }}
                className="w-full py-2.5 rounded-xl bg-[#0B1739] dark:bg-[#2563EB] text-white font-semibold"
              >
                Submit Leave Request
              </button>
            </div>
          </PortalCard>
          <PortalCard title="Leave History">
            <div className="space-y-2.5 text-xs">
              {db.leaveRequests.map((lv) => (
                <div
                  key={lv.id}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 flex justify-between"
                >
                  <div>
                    <p className="font-semibold">
                      {formatDateIN(lv.fromDate)} → {formatDateIN(lv.toDate)}
                    </p>
                    <p className="text-slate-500 mt-0.5">{lv.reason}</p>
                  </div>
                  <span className="font-semibold text-[#2563EB]">{lv.status}</span>
                </div>
              ))}
            </div>
          </PortalCard>
        </div>
      )}
    </PortalLayout>
  );
};
