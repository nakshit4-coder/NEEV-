import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowRight, BookOpen, GraduationCap, X } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { FacultyMember } from '../../types';

export const FacultyPage: React.FC = () => {
  const { db } = useStore();
  const [searchParams] = useSearchParams();
  const initialId = searchParams.get('id');

  const [dept, setDept] = useState('All');
  const [selected, setSelected] = useState<FacultyMember | null>(
    initialId ? db.faculty.find((f) => f.id === initialId) || null : null
  );

  const departments = ['All', ...Array.from(new Set(db.faculty.map((f) => f.department)))];
  const filtered = db.faculty.filter((f) => dept === 'All' || f.department === dept);

  return (
    <div>
      <section className="bg-[#0B1739] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#F5B942]">
            Illustrative Demonstration Profiles
          </p>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl mt-1">
            Academic Faculty & Mentors
          </h1>
          <p className="text-sm text-slate-300 mt-2 max-w-2xl">
            Dedicated subject specialists across Physics, Chemistry, Mathematics, Biology, Foundation, Commerce, and Law Entrance.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-wrap gap-1.5">
          {departments.map((d) => (
            <button
              key={d}
              onClick={() => setDept(d)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                dept === d
                  ? 'bg-[#0B1739] text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((fac) => (
            <div
              key={fac.id}
              className="rounded-2xl bg-white border border-slate-200 p-6 flex flex-col justify-between hover:border-[#2563EB]/50 transition-colors"
            >
              <div>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-[#0B1739] text-white font-display font-bold flex items-center justify-center text-sm shrink-0">
                    {fac.name
                      .split(' ')
                      .slice(-2)
                      .map((w) => w[0])
                      .join('')}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-[#2563EB] truncate">
                      {fac.subject} · {fac.department}
                    </p>
                    <p className="text-xs font-mono-num text-slate-500">
                      {fac.experienceYears} Years Teaching Exp.
                    </p>
                  </div>
                </div>
                <h2 className="font-display font-bold text-lg text-[#0B1739] mt-4">{fac.name}</h2>
                <p className="text-xs text-slate-500 mt-0.5">{fac.qualifications}</p>
                <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">
                  {fac.specialization}
                </p>
              </div>
              <button
                onClick={() => setSelected(fac)}
                className="mt-5 w-full inline-flex items-center justify-between py-2.5 px-4 rounded-xl border border-slate-200 hover:border-[#0B1739] text-xs font-bold text-[#0B1739] transition-colors"
              >
                <span>View Full Mentor Profile</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
              <div className="bg-[#0B1739] px-6 py-5 text-white flex items-start justify-between">
                <div>
                  <p className="text-xs text-[#F5B942] font-semibold">
                    {selected.department} · Demo Faculty Profile
                  </p>
                  <h3 className="font-display font-bold text-xl mt-1">{selected.name}</h3>
                  <p className="text-xs text-slate-300 mt-0.5">{selected.qualifications}</p>
                </div>
                <button onClick={() => setSelected(null)} aria-label="Close faculty profile">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 space-y-4 text-sm">
                <div className="flex items-center gap-4 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4 text-[#2563EB]" />{' '}
                    {selected.experienceYears} Years Teaching
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-[#2563EB]" /> {selected.employmentStatus}
                  </span>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">Specialization</p>
                  <p className="text-slate-800 mt-0.5">{selected.specialization}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">Teaching Approach</p>
                  <p className="text-slate-600 mt-0.5 leading-relaxed">{selected.bio}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500">Assigned Demo Batches</p>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {selected.assignedBatchIds.map((bid) => {
                      const batch = db.batches.find((b) => b.id === bid);
                      return (
                        <span
                          key={bid}
                          className="px-2.5 py-1 rounded bg-slate-100 text-xs font-medium text-slate-700"
                        >
                          {batch?.name || bid}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
