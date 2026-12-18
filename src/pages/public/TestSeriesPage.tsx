import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, FileCheck2, PlayCircle } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { useAuth } from '../../contexts/AuthContext';
import { formatDateIN } from '../../utils/format';

export const TestSeriesPage: React.FC = () => {
  const { db } = useStore();
  const { loginAsRole } = useAuth();

  const publishedTests = db.examinations.filter((e) => e.status === 'Published').slice(0, 8);

  return (
    <div>
      <section className="bg-[#0B1739] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#F5B942]">
              OMR & NTA-Pattern CBT
            </p>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl mt-1">
              NEEV All-India Pattern Test Series
            </h1>
            <p className="text-sm text-slate-300 mt-2 max-w-2xl">
              Simulated Computer-Based Tests & Offline OMR series for IIT-JEE, NEET UG, and Foundation with automated accuracy & error diagnostics.
            </p>
          </div>
          <Link
            to="/portal/student"
            onClick={() => loginAsRole('student')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#F5B942] hover:bg-amber-400 text-[#0B1739] text-xs font-bold whitespace-nowrap shrink-0 transition-colors"
          >
            <PlayCircle className="w-4 h-4" />
            Launch Interactive Sample Mock Test
          </Link>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              track: 'Sankalp JEE CBT Series',
              pattern: '90 Qs · 300 Marks · +4/-1 · Physics, Chem, Math',
              freq: 'Every Alternate Sunday',
            },
            {
              track: 'Arogya NEET OMR Series',
              pattern: '200 Qs · 720 Marks · +4/-1 · NCERT Bio, Phy, Chem',
              freq: 'Every Sunday Morning',
            },
            {
              track: 'Udaan Foundation & NTSE',
              pattern: '100 Qs · 120 Marks · No Negative · Science, Math, MAT',
              freq: 'Monthly Cumulative',
            },
          ].map((series) => (
            <div
              key={series.track}
              className="rounded-2xl bg-white border border-slate-200 p-6 space-y-2"
            >
              <FileCheck2 className="w-6 h-6 text-[#2563EB]" />
              <h2 className="font-display font-bold text-lg text-[#0B1739]">{series.track}</h2>
              <p className="text-xs text-slate-600">{series.pattern}</p>
              <p className="text-xs font-semibold text-emerald-700 pt-1">{series.freq}</p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-[#0B1739]">
              Upcoming & Sample Test Schedule
            </h2>
            <span className="text-xs text-slate-500">Demo Timetable</span>
          </div>
          <div className="divide-y divide-slate-100">
            {publishedTests.map((ex) => (
              <div
                key={ex.id}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
              >
                <div>
                  <p className="text-xs text-[#2563EB] font-semibold">
                    {ex.targetTrack} · {ex.mode}
                  </p>
                  <h3 className="font-display font-bold text-sm text-[#0B1739] mt-0.5">
                    {ex.title}
                  </h3>
                  <div className="flex items-center gap-4 text-xs text-slate-500 mt-1">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> {formatDateIN(ex.scheduledDate)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {ex.durationMinutes} mins
                    </span>
                    <span className="font-mono-num">{ex.totalMarks} Marks</span>
                  </div>
                </div>
                <Link
                  to="/portal/student"
                  onClick={() => loginAsRole('student')}
                  className="px-4 py-2 rounded-lg bg-[#0B1739] text-white text-xs font-semibold hover:bg-[#162961] whitespace-nowrap text-center transition-colors"
                >
                  {ex.isInteractiveSample ? 'Attempt Interactive Test →' : 'View in Student Portal'}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
