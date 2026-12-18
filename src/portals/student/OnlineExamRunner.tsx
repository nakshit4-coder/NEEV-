import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Eraser,
  LayoutGrid,
  Play,
  Send,
  XCircle,
} from 'lucide-react';
import { ExamAttempt, Examination } from '../../types';

interface Props {
  exam: Examination;
  studentId: string;
  onSubmitAttempt: (attempt: Omit<ExamAttempt, 'id' | 'submittedAt'>) => ExamAttempt;
  onExit: () => void;
}

export const OnlineExamRunner: React.FC<Props> = ({ exam, studentId, onSubmitAttempt, onExit }) => {
  const draftKey = `neev_exam_draft_${exam.id}_${studentId}`;
  const [phase, setPhase] = useState<'instructions' | 'active' | 'result'>('instructions');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem(draftKey);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [marked, setMarked] = useState<string[]>([]);
  const [visited, setVisited] = useState<string[]>([exam.questions[0]?.id || '']);
  const [secondsLeft, setSecondsLeft] = useState(exam.durationMinutes * 60);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [mobilePaletteOpen, setMobilePaletteOpen] = useState(false);
  const [completedAttempt, setCompletedAttempt] = useState<ExamAttempt | null>(null);

  const questions = exam.questions;
  const currentQ = questions[currentIndex];
  const sections = useMemo(() => Array.from(new Set(questions.map((q) => q.section))), [questions]);

  // Persist draft answers continuously
  useEffect(() => {
    try {
      localStorage.setItem(draftKey, JSON.stringify(answers));
    } catch {
      // ignore
    }
  }, [answers, draftKey]);

  const finishExam = React.useCallback(() => {
    let obtainedMarks = 0;
    let correctCount = 0;
    let incorrectCount = 0;
    let unattemptedCount = 0;

    const subjMap: Record<
      string,
      { subject: string; obtained: number; max: number; correct: number; incorrect: number; unattempted: number }
    > = {};

    questions.forEach((q) => {
      if (!subjMap[q.subjectName]) {
        subjMap[q.subjectName] = {
          subject: q.subjectName,
          obtained: 0,
          max: 0,
          correct: 0,
          incorrect: 0,
          unattempted: 0,
        };
      }
      subjMap[q.subjectName].max += q.positiveMarks;
      const ans = (answers[q.id] ?? '').trim();

      if (!ans) {
        unattemptedCount++;
        subjMap[q.subjectName].unattempted++;
        return;
      }

      let isCorrect = false;
      if (q.type === 'multi_mcq') {
        const normAns = ans.split(',').filter(Boolean).sort().join(',');
        const normKey = q.correctAnswer.split(',').filter(Boolean).sort().join(',');
        isCorrect = normAns === normKey;
      } else if (q.type === 'numerical') {
        isCorrect = Math.abs(parseFloat(ans) - parseFloat(q.correctAnswer)) < 0.01;
      } else {
        isCorrect = ans === q.correctAnswer;
      }

      if (isCorrect) {
        correctCount++;
        obtainedMarks += q.positiveMarks;
        subjMap[q.subjectName].correct++;
        subjMap[q.subjectName].obtained += q.positiveMarks;
      } else {
        incorrectCount++;
        const penalty = exam.negativeMarking ? q.negativeMarks : 0;
        obtainedMarks -= penalty;
        subjMap[q.subjectName].incorrect++;
        subjMap[q.subjectName].obtained -= penalty;
      }
    });

    const attempted = correctCount + incorrectCount;
    const accuracyPercent = attempted > 0 ? Math.round((correctCount / attempted) * 100) : 0;
    const totalMax = questions.reduce((acc, q) => acc + q.positiveMarks, 0);
    const pct = totalMax > 0 ? Math.max(0, obtainedMarks / totalMax) : 0;

    const saved = onSubmitAttempt({
      examId: exam.id,
      studentId,
      timeSpentSeconds: exam.durationMinutes * 60 - secondsLeft,
      answers,
      markedForReview: marked,
      totalMarks: totalMax,
      obtainedMarks,
      correctCount,
      incorrectCount,
      unattemptedCount,
      accuracyPercent,
      subjectBreakdown: Object.values(subjMap),
      illustrativeRank: Math.max(1, Math.round((1 - pct) * 28) + 1),
      illustrativePercentile: Number(Math.min(99.6, 55 + pct * 44.5).toFixed(1)),
    });

    try {
      localStorage.removeItem(draftKey);
    } catch {
      // ignore
    }
    setCompletedAttempt(saved);
    setConfirmOpen(false);
    setPhase('result');
  }, [answers, draftKey, exam, marked, onSubmitAttempt, questions, secondsLeft, studentId]);

  // Countdown timer with auto-submission
  useEffect(() => {
    if (phase !== 'active') return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          finishExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, finishExam]);

  const goToIndex = (idx: number) => {
    const q = questions[idx];
    if (!q) return;
    setCurrentIndex(idx);
    setVisited((prev) => (prev.includes(q.id) ? prev : [...prev, q.id]));
  };

  const toggleMultiOption = (qId: string, optIdx: number) => {
    const current = (answers[qId] || '').split(',').filter(Boolean);
    const str = String(optIdx);
    const next = current.includes(str) ? current.filter((x) => x !== str) : [...current, str];
    setAnswers((prev) => ({ ...prev, [qId]: next.sort().join(',') }));
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  if (phase === 'instructions') {
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 max-w-3xl mx-auto space-y-6">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <p className="text-xs font-semibold text-[#2563EB]">{exam.targetTrack} · {exam.examType}</p>
            <h2 className="font-display font-bold text-2xl text-[#0B1739] dark:text-white mt-1">{exam.title}</h2>
          </div>
          <button onClick={onExit} className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200">
            ← Back
          </button>
        </div>

        <div className="grid grid-cols-3 gap-4 text-center rounded-xl bg-slate-50 dark:bg-slate-800/70 p-4 text-xs">
          <div>
            <p className="text-slate-500 dark:text-slate-400">Questions</p>
            <p className="font-mono-num font-bold text-lg mt-0.5">{questions.length}</p>
          </div>
          <div>
            <p className="text-slate-500 dark:text-slate-400">Duration</p>
            <p className="font-mono-num font-bold text-lg mt-0.5">{exam.durationMinutes} mins</p>
          </div>
          <div>
            <p className="text-slate-500 dark:text-slate-400">Max Marks</p>
            <p className="font-mono-num font-bold text-lg mt-0.5">{questions.reduce((s, q) => s + q.positiveMarks, 0)}</p>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="font-display font-bold text-sm">Examination Instructions</h3>
          <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
            {exam.instructions.map((ins) => (
              <li key={ins}>{ins}</li>
            ))}
          </ul>
        </div>

        <button
          onClick={() => setPhase('active')}
          className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#0B1739] dark:bg-[#2563EB] hover:opacity-95 text-white text-sm font-semibold"
        >
          <Play className="w-4 h-4" />
          Start Online Examination Now
        </button>
      </div>
    );
  }

  if (phase === 'result' && completedAttempt) {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <p className="text-xs font-semibold text-emerald-600">Examination Evaluated</p>
              <h2 className="font-display font-bold text-2xl text-[#0B1739] dark:text-white">{exam.title}</h2>
            </div>
            <button
              onClick={onExit}
              className="px-4 py-2 rounded-lg bg-[#0B1739] dark:bg-[#2563EB] text-white text-xs font-semibold"
            >
              Return to Exams List
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <p className="text-xs text-slate-500">Calculated Score</p>
              <p className="font-mono-num font-extrabold text-2xl text-[#2563EB] mt-1">
                {completedAttempt.obtainedMarks} / {completedAttempt.totalMarks}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <p className="text-xs text-slate-500">Accuracy</p>
              <p className="font-mono-num font-extrabold text-2xl text-emerald-600 mt-1">{completedAttempt.accuracyPercent}%</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <p className="text-xs text-slate-500">Correct / Wrong</p>
              <p className="font-mono-num font-bold text-lg mt-1">
                <span className="text-emerald-600">{completedAttempt.correctCount}</span> /{' '}
                <span className="text-red-600">{completedAttempt.incorrectCount}</span>
              </p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <p className="text-xs text-slate-500">Unattempted</p>
              <p className="font-mono-num font-bold text-lg mt-1">{completedAttempt.unattemptedCount}</p>
            </div>
            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40">
              <p className="text-[11px] text-amber-800 dark:text-amber-300 font-semibold">Illustrative Cohort Est.</p>
              <p className="font-mono-num font-bold text-lg text-[#0B1739] dark:text-white mt-1">
                Rank #{completedAttempt.illustrativeRank} ({completedAttempt.illustrativePercentile}%ile)
              </p>
            </div>
          </div>

          {/* Subject-wise Breakdown */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <tr>
                  <th className="py-2 pr-4">Subject</th>
                  <th className="py-2 px-3">Marks Obtained</th>
                  <th className="py-2 px-3">Correct</th>
                  <th className="py-2 px-3">Incorrect</th>
                  <th className="py-2 px-3">Unattempted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {completedAttempt.subjectBreakdown.map((sb) => (
                  <tr key={sb.subject}>
                    <td className="py-2.5 pr-4 font-semibold">{sb.subject}</td>
                    <td className="py-2.5 px-3 font-mono-num font-bold">{sb.obtained} / {sb.max}</td>
                    <td className="py-2.5 px-3 font-mono-num text-emerald-600">{sb.correct}</td>
                    <td className="py-2.5 px-3 font-mono-num text-red-600">{sb.incorrect}</td>
                    <td className="py-2.5 px-3 font-mono-num">{sb.unattempted}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Question-wise Solutions */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <h3 className="font-display font-bold text-lg">Question-wise Solutions</h3>
          <div className="space-y-4">
            {questions.map((q, idx) => {
              const userAns = (completedAttempt.answers[q.id] ?? '').trim();
              const isAttempted = Boolean(userAns);
              const isCorrect =
                q.type === 'multi_mcq'
                  ? userAns.split(',').filter(Boolean).sort().join(',') === q.correctAnswer.split(',').sort().join(',')
                  : q.type === 'numerical'
                  ? isAttempted && Math.abs(parseFloat(userAns) - parseFloat(q.correctAnswer)) < 0.01
                  : userAns === q.correctAnswer;

              return (
                <div key={q.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-500">Q{idx + 1} · {q.subjectName} ({q.chapter})</span>
                    {!isAttempted ? (
                      <span className="text-slate-500 font-semibold">Unattempted</span>
                    ) : isCorrect ? (
                      <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Correct (+{q.positiveMarks})
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-red-600 font-semibold">
                        <XCircle className="w-3.5 h-3.5" /> Incorrect (-{exam.negativeMarking ? q.negativeMarks : 0})
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{q.prompt}</p>
                  <p className="text-slate-600 dark:text-slate-300">
                    <strong>Your Response:</strong>{' '}
                    {!isAttempted
                      ? 'None'
                      : q.options
                      ? userAns.split(',').map((i) => q.options![Number(i)]).join(', ')
                      : userAns}
                    {' · '}
                    <strong>Correct Answer:</strong>{' '}
                    {q.options ? q.correctAnswer.split(',').map((i) => q.options![Number(i)]).join(', ') : q.correctAnswer}
                  </p>
                  <p className="text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700">
                    <strong>Solution:</strong> {q.solution}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Active CBT Interface
  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="rounded-2xl bg-[#0B1739] text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-slate-300">{exam.title}</p>
          <div className="flex flex-wrap gap-1.5 mt-1.5">
            {sections.map((sec) => {
              const firstIdx = questions.findIndex((q) => q.section === sec);
              const isCurSec = currentQ?.section === sec;
              return (
                <button
                  key={sec}
                  onClick={() => goToIndex(firstIdx)}
                  className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
                    isCurSec
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {sec}
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobilePaletteOpen((v) => !v)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 text-xs font-semibold border border-slate-700"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-[#F5B942]" />
            Palette ({Object.keys(answers).filter((k) => answers[k]).length}/{questions.length})
          </button>
          <div
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono-num text-sm font-bold ${
              secondsLeft < 120 ? 'bg-red-600 text-white' : 'bg-slate-800 text-[#F5B942]'
            }`}
          >
            <Clock className="w-4 h-4" />
            {mins}:{secs}
          </div>
          <button
            onClick={() => setConfirmOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            Submit Test
          </button>
        </div>
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Question Canvas */}
        <div className="lg:col-span-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col justify-between min-h-[420px]">
          {currentQ && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800 text-xs">
                <span className="font-bold text-[#2563EB]">
                  Question {currentIndex + 1} of {questions.length} · {currentQ.section}
                </span>
                <span className="text-slate-500">
                  {currentQ.type === 'single_mcq'
                    ? 'Single Correct MCQ'
                    : currentQ.type === 'multi_mcq'
                    ? 'Multiple Correct MCQ'
                    : 'Numerical Answer'}{' '}
                  · <span className="font-mono-num">+{currentQ.positiveMarks} / -{exam.negativeMarking ? currentQ.negativeMarks : 0}</span>
                </span>
              </div>

              <p className="text-base font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                {currentQ.prompt}
              </p>

              {/* Options or Numerical Input */}
              {currentQ.type === 'numerical' ? (
                <div className="max-w-xs">
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                    Enter Numerical Value
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={answers[currentQ.id] || ''}
                    onChange={(e) =>
                      setAnswers((prev) => ({ ...prev, [currentQ.id]: e.target.value }))
                    }
                    placeholder="Type numeric answer..."
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num text-base focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
              ) : (
                <div className="space-y-2.5">
                  {currentQ.options?.map((opt, oi) => {
                    const isSelected =
                      currentQ.type === 'multi_mcq'
                        ? (answers[currentQ.id] || '').split(',').includes(String(oi))
                        : answers[currentQ.id] === String(oi);
                    return (
                      <button
                        key={oi}
                        type="button"
                        onClick={() =>
                          currentQ.type === 'multi_mcq'
                            ? toggleMultiOption(currentQ.id, oi)
                            : setAnswers((prev) => ({ ...prev, [currentQ.id]: String(oi) }))
                        }
                        className={`w-full text-left px-4 py-3 rounded-xl border text-sm flex items-center gap-3 transition-colors ${
                          isSelected
                            ? 'border-[#2563EB] bg-blue-50 dark:bg-blue-950/40 text-[#0B1739] dark:text-white font-semibold'
                            : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-bold shrink-0 ${
                            isSelected
                              ? 'bg-[#2563EB] text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {String.fromCharCode(65 + oi)}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Action Controls */}
          <div className="pt-6 mt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => goToIndex(Math.max(0, currentIndex - 1))}
                disabled={currentIndex === 0}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold disabled:opacity-40"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Previous
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = { ...answers };
                  delete next[currentQ.id];
                  setAnswers(next);
                }}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                <Eraser className="w-3.5 h-3.5" />
                Clear
              </button>
              <button
                type="button"
                onClick={() => {
                  setMarked((prev) =>
                    prev.includes(currentQ.id)
                      ? prev.filter((id) => id !== currentQ.id)
                      : [...prev, currentQ.id]
                  );
                  if (currentIndex < questions.length - 1) goToIndex(currentIndex + 1);
                }}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-amber-300 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 text-xs font-semibold"
              >
                <Bookmark className="w-3.5 h-3.5" />
                Mark for Review & Next
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                if (currentIndex < questions.length - 1) goToIndex(currentIndex + 1);
                else setConfirmOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B1739] dark:bg-[#2563EB] text-white text-xs font-semibold"
            >
              {currentIndex < questions.length - 1 ? 'Save & Next' : 'Review & Submit'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Question Palette (Always visible on desktop, toggleable on mobile) */}
        <div
          className={`lg:col-span-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4 ${
            mobilePaletteOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-sm">Question Navigation Palette</h3>
            <button
              type="button"
              onClick={() => setMobilePaletteOpen(false)}
              className="lg:hidden text-xs font-semibold text-[#2563EB]"
            >
              Hide
            </button>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {questions.map((q, idx) => {
              const isAns = Boolean((answers[q.id] ?? '').trim());
              const isMarked = marked.includes(q.id);
              const isVis = visited.includes(q.id);
              const isCurrent = idx === currentIndex;

              let style =
                'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700';
              if (isMarked) style = 'bg-amber-500 text-white border-amber-600';
              else if (isAns) style = 'bg-emerald-600 text-white border-emerald-700';
              else if (isVis)
                style =
                  'bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800';

              return (
                <button
                  key={q.id}
                  onClick={() => {
                    goToIndex(idx);
                    setMobilePaletteOpen(false);
                  }}
                  className={`h-10 rounded-lg border font-mono-num text-xs font-bold transition-transform ${style} ${
                    isCurrent ? 'ring-2 ring-[#2563EB] ring-offset-1' : ''
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-emerald-600 inline-block" /> Answered (
              {Object.keys(answers).filter((k) => answers[k]).length})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-amber-500 inline-block" /> Marked ({marked.length})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-red-200 inline-block" /> Not Answered
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-slate-200 inline-block" /> Not Visited
            </span>
          </div>
        </div>
      </div>

      {/* Submit Confirmation Dialog */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-w-sm w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <AlertTriangle className="w-8 h-8 text-amber-500" />
            <h3 className="font-display font-bold text-lg">Submit Examination?</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              You have answered {Object.keys(answers).filter((k) => answers[k]).length} out of {questions.length} questions. Marks and solutions will be calculated immediately.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirmOpen(false)}
                className="flex-1 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold"
              >
                Continue Test
              </button>
              <button
                onClick={finishExam}
                className="flex-1 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
              >
                Confirm Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
