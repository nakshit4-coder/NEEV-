import React, { useMemo, useState } from 'react';
import { AlertTriangle, Award, CheckCircle2, FileSpreadsheet, Printer, X } from 'lucide-react';
import { PortalCard, PortalPageHeader, PortalStatCard } from '../../../components/portal/PortalUI';
import { useAuth } from '../../../contexts/AuthContext';
import { useStore } from '../../../contexts/StoreContext';
import { formatDateIN } from '../../../utils/format';
import { ErpModuleProps } from '../erpTypes';

export const ExaminationsErpModule: React.FC<ErpModuleProps> = ({ branchId, can }) => {
  const { user } = useAuth();
  const { db, createExamination, publishExamResult, resolveRecheckRequest, submitExamAttempt, pushToast } = useStore();

  const [tab, setTab] = useState<'exams' | 'seating' | 'omr' | 'interventions'>('exams');
  const [printPreviewExamId, setPrintPreviewExamId] = useState<string | null>(null);

  // Create exam form
  const [examForm, setExamForm] = useState({
    title: '',
    examType: 'Major Test' as const,
    targetTrack: 'IIT-JEE' as const,
    courseId: db.courses[0]?.id || '',
    batchId: db.batches[0]?.id || '',
    scheduledDate: '2026-12-28',
    durationMinutes: 180,
    totalMarks: 300,
    mode: 'Offline OMR' as 'Online' | 'Offline OMR',
  });

  // OMR / Bulk Marks Import CSV
  const [omrExamId, setOmrExamId] = useState(db.examinations[0]?.id || '');
  const [omrCsv, setOmrCsv] = useState(
    'studentCode,obtainedMarks,correctCount,incorrectCount\nNEEV-26-1001,248,64,8\nNEEV-26-1002,216,58,16'
  );

  const interventions = useMemo(() => {
    return db.students
      .filter((s) => (branchId === 'all' || (s.branchId || 'br-sonipat-main') === branchId) && s.status === 'Active')
      .filter((s) => s.latestScorePercent < 65 || s.attendancePercent < 75);
  }, [db.students, branchId]);

  const handleOmrImport = () => {
    const exam = db.examinations.find((e) => e.id === omrExamId);
    if (!exam) return;
    const lines = omrCsv.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) {
      pushToast('Empty OMR CSV', 'Provide header + at least 1 student row.', 'error');
      return;
    }
    let imported = 0;
    for (const line of lines.slice(1)) {
      const [code, marksStr, corrStr, incStr] = line.split(',').map((s) => s.trim());
      const stu = db.students.find((s) => s.studentCode === code);
      if (!stu) continue;
      const obtained = Number(marksStr) || 0;
      const correctCount = Number(corrStr) || 0;
      const incorrectCount = Number(incStr) || 0;
      const attempted = correctCount + incorrectCount;
      submitExamAttempt({
        examId: exam.id,
        studentId: stu.id,
        timeSpentSeconds: exam.durationMinutes * 50,
        answers: {},
        markedForReview: [],
        totalMarks: exam.totalMarks,
        obtainedMarks: obtained,
        correctCount,
        incorrectCount,
        unattemptedCount: Math.max(0, 75 - attempted),
        accuracyPercent: attempted ? Math.round((correctCount / attempted) * 100) : 0,
        subjectBreakdown: [
          {
            subject: 'Combined OMR',
            obtained,
            max: exam.totalMarks,
            correct: correctCount,
            incorrect: incorrectCount,
            unattempted: Math.max(0, 75 - attempted),
          },
        ],
        illustrativeRank: Math.max(1, Math.round((1 - obtained / Math.max(1, exam.totalMarks)) * 45)),
        illustrativePercentile: Math.min(99.9, Math.round((obtained / Math.max(1, exam.totalMarks)) * 1000) / 10),
      });
      imported += 1;
    }
    pushToast('OMR Marks Imported', `${imported} OMR evaluation sheets processed into student scorecards.`);
  };

  const previewExam = db.examinations.find((e) => e.id === printPreviewExamId);

  return (
    <div className="space-y-6">
      <PortalPageHeader
        kicker="Assessment & Testing Governance"
        title="Examination Controller, Hall Plans & OMR Import"
        subtitle="Schedule CBT and Offline OMR tests, manage hall seating plans, approve result publication, resolve rechecks, and identify academic interventions."
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <PortalStatCard label="Scheduled & Active Exams" value={db.examinations.length} tone="blue" />
        <PortalStatCard label="Evaluated Attempts" value={db.examAttempts.length} tone="emerald" />
        <PortalStatCard
          label="Open Recheck Tickets"
          value={db.examHallPlans.reduce(
            (s, p) => s + p.recheckRequests.filter((r) => r.status === 'Pending').length,
            0
          )}
          tone="amber"
        />
        <PortalStatCard label="Intervention Flagged" value={interventions.length} sub="Score <65% or Att <75%" tone="rose" />
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3 text-xs">
        {(
          [
            { id: 'exams', label: 'Exam Schedule & Publication' },
            { id: 'seating', label: 'Hall Seating & Rechecks' },
            { id: 'omr', label: 'OMR / Bulk Marks Import' },
            { id: 'interventions', label: `Academic Interventions (${interventions.length})` },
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

      {tab === 'exams' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <PortalCard title="Examination Calendar" className="lg:col-span-8">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2 pr-3">Examination</th>
                    <th className="py-2 px-3">Date & Mode</th>
                    <th className="py-2 px-3 text-right">Marks</th>
                    <th className="py-2 px-3">Status</th>
                    <th className="py-2 pl-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {db.examinations.map((ex) => (
                    <tr key={ex.id}>
                      <td className="py-2.5 pr-3">
                        <p className="font-semibold text-slate-900 dark:text-white">{ex.title}</p>
                        <p className="text-[11px] text-slate-500">{ex.targetTrack} · {ex.examType}</p>
                      </td>
                      <td className="py-2.5 px-3 font-mono-num">
                        {formatDateIN(ex.scheduledDate)} · {ex.mode}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num">{ex.totalMarks}</td>
                      <td className="py-2.5 px-3 font-semibold text-[#2563EB]">{ex.status}</td>
                      <td className="py-2.5 pl-3 text-right space-x-1.5">
                        <button
                          onClick={() => setPrintPreviewExamId(ex.id)}
                          className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold inline-flex items-center gap-1"
                        >
                          <Printer className="w-3 h-3" /> Admit/Paper
                        </button>
                        {ex.status !== 'Completed' && can('publish') && (
                          <button
                            onClick={() => publishExamResult(ex.id, user?.name || 'Controller')}
                            className="px-2 py-1 rounded bg-emerald-600 text-white text-[11px] font-semibold inline-flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3 h-3" /> Publish Results
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </PortalCard>

          <PortalCard title="Schedule New Examination" className="lg:col-span-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!examForm.title.trim()) return;
                createExamination({
                  ...examForm,
                  negativeMarking: true,
                  status: 'Draft',
                  instructions: ['Carry printed Admit Card & valid NEEV Student ID.', 'Black/Blue ballpoint pen for OMR.'],
                  questions: [],
                  isInteractiveSample: false,
                });
                setExamForm({ ...examForm, title: '' });
              }}
              className="space-y-3 text-xs"
            >
              <input
                required
                placeholder="Exam Title (e.g. AITS Major Test 04)"
                value={examForm.title}
                onChange={(e) => setExamForm({ ...examForm, title: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={examForm.targetTrack}
                  onChange={(e) => setExamForm({ ...examForm, targetTrack: e.target.value as 'IIT-JEE' })}
                  className="h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value="IIT-JEE">IIT-JEE</option>
                  <option value="NEET UG">NEET UG</option>
                  <option value="Foundation">Foundation</option>
                </select>
                <select
                  value={examForm.mode}
                  onChange={(e) => setExamForm({ ...examForm, mode: e.target.value as 'Online' | 'Offline OMR' })}
                  className="h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value="Offline OMR">Offline OMR</option>
                  <option value="Online">Online CBT</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="date"
                  value={examForm.scheduledDate}
                  onChange={(e) => setExamForm({ ...examForm, scheduledDate: e.target.value })}
                  className="h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
                <input
                  type="number"
                  placeholder="Max Marks"
                  value={examForm.totalMarks}
                  onChange={(e) => setExamForm({ ...examForm, totalMarks: Number(e.target.value) })}
                  className="h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <button
                type="submit"
                disabled={!can('create')}
                className="w-full h-9 rounded-lg bg-[#0B1739] text-white font-semibold"
              >
                Create Exam Schedule
              </button>
            </form>
          </PortalCard>
        </div>
      )}

      {tab === 'seating' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <PortalCard title="Hall Allocation & Invigilation Roster">
            <div className="space-y-3 text-xs">
              {db.examHallPlans.map((plan) => {
                const exam = db.examinations.find((e) => e.id === plan.examId);
                const room = db.classrooms.find((r) => r.id === plan.classroomId);
                const invig = db.faculty.find((f) => f.id === plan.invigilatorFacultyId);
                return (
                  <div key={plan.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="flex justify-between">
                      <span className="font-bold text-[#0B1739] dark:text-white">{exam?.title || plan.examId}</span>
                      <span className="font-mono-num text-[#2563EB] font-semibold">{room?.name || plan.classroomId}</span>
                    </div>
                    <p className="text-slate-500">
                      Seats: <strong className="font-mono-num">{plan.seatRange}</strong> · Invigilator: {invig?.name || plan.invigilatorFacultyId}
                    </p>
                  </div>
                );
              })}
            </div>
          </PortalCard>

          <PortalCard title="Marks Verification & Recheck Queue">
            <div className="space-y-3 text-xs">
              {db.examHallPlans.flatMap((plan) =>
                plan.recheckRequests.map((req) => (
                  <div key={`${plan.id}-${req.studentId}-${req.questionNo}`} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="flex justify-between">
                      <span className="font-semibold">
                        {db.students.find((s) => s.id === req.studentId)?.name || req.studentId} · Q#{req.questionNo}
                      </span>
                      <span className="font-bold text-amber-600">{req.status}</span>
                    </div>
                    <p className="text-slate-500">{req.reason}</p>
                    {req.status === 'Pending' && can('approve') && (
                      <div className="flex gap-2 pt-1">
                        <button
                          onClick={() => resolveRecheckRequest(plan.id, req.studentId, req.questionNo, 'Revised')}
                          className="px-2.5 py-1 rounded bg-emerald-600 text-white font-semibold"
                        >
                          Award Grace / Revise
                        </button>
                        <button
                          onClick={() => resolveRecheckRequest(plan.id, req.studentId, req.questionNo, 'No Change')}
                          className="px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700 font-semibold"
                        >
                          Confirm Key (No Change)
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </PortalCard>
        </div>
      )}

      {tab === 'omr' && (
        <PortalCard title="OMR Scanner CSV Import" subtitle="Parse bulk evaluated OMR sheets directly into student exam attempts">
          <div className="space-y-3 max-w-2xl text-xs">
            <div>
              <label className="block font-medium mb-1">Target Examination</label>
              <select
                value={omrExamId}
                onChange={(e) => setOmrExamId(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                {db.examinations.map((e) => (
                  <option key={e.id} value={e.id}>{e.title} ({e.totalMarks} Marks)</option>
                ))}
              </select>
            </div>
            <textarea
              rows={6}
              value={omrCsv}
              onChange={(e) => setOmrCsv(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num"
            />
            <button
              onClick={handleOmrImport}
              disabled={!can('create')}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#0B1739] text-white font-semibold"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" /> Process OMR Results
            </button>
          </div>
        </PortalCard>
      )}

      {tab === 'interventions' && (
        <PortalCard title="Automatic Academic Intervention Watchlist" subtitle="Students scoring below 65% or attendance under 75%">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2 pr-3">Student</th>
                  <th className="py-2 px-3">Batch</th>
                  <th className="py-2 px-3 text-right">Attendance</th>
                  <th className="py-2 px-3 text-right">Latest Score</th>
                  <th className="py-2 pl-3">Risk Signal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {interventions.map((s) => (
                  <tr key={s.id}>
                    <td className="py-2.5 pr-3 font-semibold">{s.name} ({s.studentCode})</td>
                    <td className="py-2.5 px-3 text-slate-500">{db.batches.find((b) => b.id === s.batchId)?.name}</td>
                    <td className={`py-2.5 px-3 text-right font-mono-num ${s.attendancePercent < 75 ? 'text-rose-600 font-bold' : ''}`}>
                      {s.attendancePercent}%
                    </td>
                    <td className={`py-2.5 px-3 text-right font-mono-num ${s.latestScorePercent < 65 ? 'text-rose-600 font-bold' : ''}`}>
                      {s.latestScorePercent}%
                    </td>
                    <td className="py-2.5 pl-3 text-amber-600 font-medium inline-flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" /> Schedule remedial mentoring / PTM
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </PortalCard>
      )}

      {previewExam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-[#2563EB]" />
                <h3 className="font-display font-bold text-base">Admit Card & Question Header Preview</h3>
              </div>
              <button onClick={() => setPrintPreviewExamId(null)}><X className="w-4 h-4" /></button>
            </div>
            <div className="p-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 space-y-2 text-xs">
              <p className="font-bold text-sm text-[#0B1739] dark:text-white">NEEV THE FOUNDATION · EXAMINATION CELL</p>
              <p className="font-semibold">{previewExam.title}</p>
              <p className="text-slate-500">
                Date: {formatDateIN(previewExam.scheduledDate)} · Duration: {previewExam.durationMinutes} min · Max Marks: {previewExam.totalMarks}
              </p>
              <p className="text-[11px] text-slate-500 pt-2">Instructions: {previewExam.instructions.join(' ')}</p>
            </div>
            <button
              onClick={() => window.print()}
              className="w-full h-9 rounded-lg bg-[#0B1739] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" /> Print Preview
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
