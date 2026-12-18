import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, LayoutGrid, List, Scale, Search, X } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { Course, CourseCategory } from '../../types';
import { formatINR } from '../../utils/format';

const CATEGORIES: ('All' | CourseCategory)[] = [
  'All',
  'IIT-JEE',
  'NEET UG',
  'Foundation',
  'Dropper Batches',
  'School Academics',
  'Other Entrance Exams',
];

export const CoursesPage: React.FC = () => {
  const { db } = useStore();
  const [searchParams] = useSearchParams();
  const initialCat = (searchParams.get('category') as CourseCategory) || 'All';

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>(
    CATEGORIES.includes(initialCat) ? initialCat : 'All'
  );
  const [classFilter, setClassFilter] = useState('All');
  const [batchType, setBatchType] = useState('All');
  const [sortBy, setSortBy] = useState<'popular' | 'fee_asc' | 'fee_desc'>('popular');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = db.courses.filter((c) => {
      if (!c.published || c.archived) return false;
      if (category !== 'All' && c.category !== category) return false;
      if (classFilter !== 'All' && !c.eligibleClasses.includes(classFilter)) return false;
      if (batchType !== 'All' && c.batchType !== batchType) return false;
      if (
        q &&
        !c.title.toLowerCase().includes(q) &&
        !c.targetExam.toLowerCase().includes(q) &&
        !c.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
    if (sortBy === 'fee_asc') return [...list].sort((a, b) => a.feeTotal - b.feeTotal);
    if (sortBy === 'fee_desc') return [...list].sort((a, b) => b.feeTotal - a.feeTotal);
    return [...list].sort((a, b) => b.enrolledCount - a.enrolledCount);
  }, [db.courses, query, category, classFilter, batchType, sortBy]);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length >= 3 ? prev : [...prev, id]
    );
  };

  const compareCourses: Course[] = db.courses.filter((c) => compareIds.includes(c.id));

  return (
    <div>
      {/* Page Hero Banner */}
      <section className="bg-[#0B1739] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#F5B942]">
              Sonipat Classroom Directory · 2026–27
            </p>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl mt-1">
              Academic Courses & Batches
            </h1>
            <p className="text-sm text-slate-300 mt-2 max-w-2xl">
              Compare JEE, NEET UG, Foundation (Classes 6–10), Dropper, CUET, IPMAT & CA Foundation programs. Select up to 3 courses for side-by-side comparison.
            </p>
          </div>
          {compareIds.length > 0 && (
            <button
              onClick={() => setShowCompare(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F5B942] hover:bg-amber-400 text-[#0B1739] text-xs font-bold transition-colors shrink-0"
            >
              <Scale className="w-4 h-4" />
              Compare Selected ({compareIds.length}/3)
            </button>
          )}
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Filters Toolbar */}
        <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  category === cat
                    ? 'bg-[#0B1739] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="lg:col-span-2 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search course, exam (JEE, NEET, CLAT)..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium bg-white"
            >
              <option value="All">All Eligible Classes</option>
              {[
                'Class 6',
                'Class 7',
                'Class 8',
                'Class 9',
                'Class 10',
                'Class 11',
                'Class 12',
                '12th Pass / Dropper',
              ].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={batchType}
              onChange={(e) => setBatchType(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium bg-white"
            >
              <option value="All">All Batch Modes</option>
              <option value="Classroom Offline">Classroom Offline</option>
              <option value="Hybrid Classroom">Hybrid Classroom</option>
              <option value="Weekend + Test Series">Weekend + Test Series</option>
            </select>

            <div className="flex items-center gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'popular' | 'fee_asc' | 'fee_desc')}
                className="flex-1 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium bg-white"
              >
                <option value="popular">Sort: Popularity</option>
                <option value="fee_asc">Fee: Low to High</option>
                <option value="fee_desc">Fee: High to Low</option>
              </select>
              <div className="flex items-center border border-slate-200 rounded-lg p-0.5 bg-slate-50">
                <button
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  className={`p-1.5 rounded ${
                    viewMode === 'grid' ? 'bg-white shadow-xs text-[#0B1739]' : 'text-slate-400'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  className={`p-1.5 rounded ${
                    viewMode === 'list' ? 'bg-white shadow-xs text-[#0B1739]' : 'text-slate-400'
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>
            Showing <strong className="text-[#0B1739] font-mono-num">{filtered.length}</strong> active courses
          </span>
          {(category !== 'All' || classFilter !== 'All' || batchType !== 'All' || query) && (
            <button
              onClick={() => {
                setQuery('');
                setCategory('All');
                setClassFilter('All');
                setBatchType('All');
              }}
              className="text-[#2563EB] font-semibold hover:underline"
            >
              Reset all filters
            </button>
          )}
        </div>

        {/* Results Grid / List */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center space-y-3">
            <p className="font-display font-bold text-lg text-[#0B1739]">
              No courses match those filters
            </p>
            <p className="text-sm text-slate-500">
              Reset filters to view all published NEEV programs.
            </p>
            <button
              onClick={() => {
                setQuery('');
                setCategory('All');
                setClassFilter('All');
                setBatchType('All');
              }}
              className="px-4 py-2 rounded-lg bg-[#0B1739] text-white text-xs font-semibold"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div
            className={
              viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5' : 'space-y-4'
            }
          >
            {filtered.map((course) => {
              const isCompared = compareIds.includes(course.id);
              return (
                <div
                  key={course.id}
                  className={`rounded-2xl bg-white border border-slate-200 hover:border-[#2563EB]/50 transition-colors p-6 flex ${
                    viewMode === 'list'
                      ? 'flex-col md:flex-row md:items-center justify-between gap-6'
                      : 'flex-col justify-between'
                  }`}
                >
                  <div className="flex-1">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 mb-2">
                      <span className="text-[#2563EB] uppercase tracking-wider">
                        {course.category} · {course.batchType}
                      </span>
                      <span className="font-mono-num">{course.duration}</span>
                    </div>
                    <Link
                      to={`/courses/${course.slug}`}
                      className="font-display font-bold text-lg text-[#0B1739] hover:text-[#2563EB] transition-colors block"
                    >
                      {course.title}
                    </Link>
                    <p className="text-xs text-slate-500 mt-1">
                      Target: {course.targetExam} · {course.eligibleClasses.join(', ')}
                    </p>
                    <p className="text-sm text-slate-600 mt-2.5 line-clamp-2 leading-relaxed">
                      {course.description}
                    </p>
                    <div className="mt-4 space-y-1.5">
                      {course.highlights.slice(0, 3).map((h) => (
                        <div key={h} className="flex items-center gap-2 text-xs text-slate-700">
                          <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{h}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div
                    className={`${
                      viewMode === 'list'
                        ? 'md:w-64 shrink-0 md:border-l md:border-slate-100 md:pl-6'
                        : 'mt-5 pt-4 border-t border-slate-100'
                    }`}
                  >
                    <div className="flex items-baseline justify-between mb-3">
                      <div>
                        <p className="text-[11px] text-slate-500">Demo Tuition Fee</p>
                        <p className="font-mono-num font-extrabold text-xl text-[#0B1739]">
                          {formatINR(course.feeTotal)}
                        </p>
                      </div>
                      <button
                        onClick={() => toggleCompare(course.id)}
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors ${
                          isCompared
                            ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {isCompared ? 'Comparing ✓' : '+ Compare'}
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/courses/${course.slug}`}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#0B1739] hover:bg-[#162961] text-white text-xs font-semibold transition-colors"
                      >
                        View Details
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      <Link
                        to={`/apply?course=${course.id}`}
                        className="py-2.5 px-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#0B1739] transition-colors"
                      >
                        Apply
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Course Comparison Modal */}
        {showCompare && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
            <div className="w-full max-w-4xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
              <div className="px-6 py-4 bg-[#0B1739] text-white flex items-center justify-between">
                <h2 className="font-display font-bold text-base">
                  Course Comparison ({compareCourses.length})
                </h2>
                <button onClick={() => setShowCompare(false)} aria-label="Close comparison">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="py-2 pr-4 text-slate-500">Attribute</th>
                      {compareCourses.map((c) => (
                        <th key={c.id} className="py-2 px-3 font-display font-bold text-sm text-[#0B1739]">
                          {c.title}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-slate-600">Target Exam</td>
                      {compareCourses.map((c) => (
                        <td key={c.id} className="py-3 px-3">{c.targetExam}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-slate-600">Eligibility</td>
                      {compareCourses.map((c) => (
                        <td key={c.id} className="py-3 px-3">{c.eligibleClasses.join(', ')}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-slate-600">Duration</td>
                      {compareCourses.map((c) => (
                        <td key={c.id} className="py-3 px-3 font-mono-num">{c.duration}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-slate-600">Subjects</td>
                      {compareCourses.map((c) => (
                        <td key={c.id} className="py-3 px-3">{c.subjects.join(', ')}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-slate-600">Fee (Demo)</td>
                      {compareCourses.map((c) => (
                        <td key={c.id} className="py-3 px-3 font-mono-num font-bold text-[#0B1739]">
                          {formatINR(c.feeTotal)}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-slate-600">Schedule</td>
                      {compareCourses.map((c) => (
                        <td key={c.id} className="py-3 px-3">{c.scheduleSummary}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold text-slate-600">Action</td>
                      {compareCourses.map((c) => (
                        <td key={c.id} className="py-3 px-3">
                          <Link
                            to={`/apply?course=${c.id}`}
                            onClick={() => setShowCompare(false)}
                            className="inline-block px-3 py-1.5 rounded-lg bg-[#0B1739] text-white font-semibold"
                          >
                            Apply Now →
                          </Link>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
