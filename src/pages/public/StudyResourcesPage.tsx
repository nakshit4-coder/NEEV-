import React, { useState } from 'react';
import { Download, FileText, Search } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { downloadTextFile, formatDateIN } from '../../utils/format';

export const StudyResourcesPage: React.FC = () => {
  const { db, pushToast } = useStore();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');

  const publicMats = db.studyMaterials.filter((m) => m.isPublicResource);
  const categories = ['All', ...Array.from(new Set(publicMats.map((m) => m.category)))];

  const filtered = publicMats.filter((m) => {
    if (cat !== 'All' && m.category !== cat) return false;
    if (
      query.trim() &&
      !m.title.toLowerCase().includes(query.toLowerCase()) &&
      !m.subjectName.toLowerCase().includes(query.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <div>
      <section className="bg-[#0B1739] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#F5B942]">
            Open Academic Library
          </p>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl mt-1">
            Free Study Resources & Sample Modules
          </h1>
          <p className="text-sm text-slate-300 mt-2 max-w-2xl">
            Download sample formula sheets, NCERT Biology notes, JEE PYQ archives, and Foundation modules curated by NEEV faculty.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="flex flex-col sm:flex-row gap-3 justify-between">
          <div className="flex flex-wrap gap-1.5">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  cat === c
                    ? 'bg-[#0B1739] text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search notes, PYQs, subject..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((mat) => (
            <div
              key={mat.id}
              className="rounded-2xl bg-white border border-slate-200 p-6 flex flex-col justify-between hover:border-[#2563EB]/50 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
                  <span className="text-[#2563EB] uppercase tracking-wider">
                    {mat.category} · {mat.subjectName}
                  </span>
                  <span className="font-mono-num">{mat.fileSize}</span>
                </div>
                <h2 className="font-display font-bold text-base text-[#0B1739] mt-2">
                  {mat.title}
                </h2>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">{mat.summary}</p>
                <p className="text-[11px] text-slate-400 mt-3">
                  By {mat.uploadedBy} · {formatDateIN(mat.uploadedAt)}
                </p>
              </div>
              <button
                onClick={() => {
                  downloadTextFile(
                    `${mat.id}-sample.txt`,
                    `NEEV THE FOUNDATION — SAMPLE STUDY RESOURCE\nTitle: ${mat.title}\nSubject: ${mat.subjectName}\nAuthor: ${mat.uploadedBy}\n\nSummary:\n${mat.summary}\n\n(Demonstration file placeholder)`
                  );
                  pushToast('Resource downloaded', mat.title);
                }}
                className="mt-5 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#0B1739] hover:bg-[#162961] text-white text-xs font-semibold transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Download Sample Resource
              </button>
            </div>
          ))}
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <FileText className="w-5 h-5 text-[#2563EB]" />
            <h2 className="font-display font-bold text-lg text-[#0B1739]">
              Daily Study Tips from NEEV Mentors
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-600">
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
              <p className="font-bold text-[#0B1739] mb-1">Maintain an Error Notebook</p>
              <p>
                Write down every wrong mock question and revisit it 48 hours before the next test.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
              <p className="font-bold text-[#0B1739] mb-1">NCERT First Rule</p>
              <p>
                Complete every NCERT solved example and back exercise before touching advanced reference books.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200">
              <p className="font-bold text-[#0B1739] mb-1">Timed 45-Minute Sprints</p>
              <p>
                Practice DPPs with a strict stopwatch to build exam-hall speed without panic.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
