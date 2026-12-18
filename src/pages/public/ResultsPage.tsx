import React, { useState } from 'react';
import { Award, TrendingUp } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { CAMPUS_IMAGES } from '../../data/demoAccounts';
import { SafeImage } from '../../components/SafeImage';

export const ResultsPage: React.FC = () => {
  const { db } = useStore();
  const [examFilter, setExamFilter] = useState<'All' | 'IIT-JEE' | 'NEET UG' | 'Foundation'>('All');
  const [yearFilter, setYearFilter] = useState<'All' | '2026' | '2025'>('All');

  const items = db.resultsShowcase.filter(
    (r) =>
      (examFilter === 'All' || r.exam === examFilter) &&
      (yearFilter === 'All' || r.year === yearFilter)
  );

  return (
    <div>
      <section className="bg-[#0B1739] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#F5B942]">
              Illustrative Demonstration Results
            </p>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl mt-1">
              Academic Outcomes & Rank Showcase
            </h1>
            <p className="text-sm text-slate-300 mt-2 max-w-2xl">
              All achievement cards below are sample demonstration profiles showing how verified NEEV topper records are published.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-700 rounded-xl">
              {(['All', 'IIT-JEE', 'NEET UG', 'Foundation'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setExamFilter(tab)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    examFilter === tab ? 'bg-[#F5B942] text-[#0B1739]' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value as 'All' | '2026' | '2025')}
              className="px-3 py-1.5 rounded-xl border border-slate-700 bg-slate-900 text-white text-xs font-semibold"
            >
              <option value="All">All Sessions</option>
              <option value="2026">2026</option>
              <option value="2025">2025</option>
            </select>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        {/* Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              title: 'Structured Test Consistency',
              value: '24+ Tests/Yr',
              desc: 'Scheduled OMR and NTA-pattern CBT evaluations across batches.',
            },
            {
              title: 'Target Accuracy Focus',
              value: '85%+ Benchmark',
              desc: 'Negative-marking discipline and structured error-log mentoring.',
            },
            {
              title: 'Transparent Parent Reviews',
              value: 'Monthly PTMs',
              desc: 'Direct mentor feedback shared with parents after every major test.',
            },
          ].map((h) => (
            <div key={h.title} className="p-6 rounded-2xl bg-white border border-slate-200">
              <TrendingUp className="w-5 h-5 text-[#2563EB] mb-2" />
              <p className="font-mono-num font-extrabold text-2xl text-[#0B1739]">{h.value}</p>
              <p className="font-display font-bold text-sm text-[#0B1739] mt-1">{h.title}</p>
              <p className="text-xs text-slate-600 mt-1">{h.desc}</p>
            </div>
          ))}
        </div>

        {/* Achievement Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl bg-white border border-slate-200 p-6 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-medium text-slate-500">
                    {item.exam} · {item.year} · Demo Profile
                  </p>
                  <h2 className="font-display font-bold text-lg text-[#0B1739] mt-1">
                    {item.studentName}
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">{item.program}</p>
                </div>
                <Award className="w-6 h-6 text-[#F5B942] shrink-0" />
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-baseline justify-between">
                <span className="font-mono-num font-extrabold text-xl text-[#2563EB]">
                  {item.scoreText}
                </span>
                <span className="text-xs font-semibold text-slate-600">{item.rankText}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Gallery */}
        <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
          <h2 className="font-display font-bold text-xl text-[#0B1739]">
            Academic & Campus Highlights
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl overflow-hidden border border-slate-200 aspect-[4/3]">
              <SafeImage
                src={CAMPUS_IMAGES.heroClassroom}
                alt="Interactive Classroom"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="rounded-xl overflow-hidden border border-slate-200 aspect-[4/3]">
              <SafeImage
                src={CAMPUS_IMAGES.facultyMentorship}
                alt="Doubt Mentoring"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="rounded-xl overflow-hidden border border-slate-200 aspect-[4/3]">
              <SafeImage
                src={CAMPUS_IMAGES.scienceLab}
                alt="Exam Readiness Practice"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
