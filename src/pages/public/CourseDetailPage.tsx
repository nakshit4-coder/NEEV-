import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  Download,
  FileText,
  GraduationCap,
} from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { downloadTextFile, formatINR } from '../../utils/format';
import { CounsellingForm } from '../../components/CounsellingForm';

export const CourseDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { db, pushToast } = useStore();
  const course = db.courses.find((c) => c.slug === slug) || db.courses[0];

  const batches = db.batches.filter((b) => b.courseId === course.id);
  const faculty = db.faculty.filter((f) => course.subjects.includes(f.subject));

  const [openModuleIdx, setOpenModuleIdx] = useState<number | null>(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const totalCurriculumHours = course.curriculum.reduce((acc, m) => acc + m.hours, 0);
  const installmentAmount = Math.round(course.feeTotal / Math.max(1, course.installmentCount));

  const handleBrochureDownload = () => {
    const content = [
      `NEEV THE FOUNDATION — COURSE BROCHURE (DEMO)`,
      `===============================================`,
      `Course: ${course.title} (${course.shortCode})`,
      `Category: ${course.category}`,
      `Target Exam: ${course.targetExam}`,
      `Eligibility: ${course.eligibleClasses.join(', ')}`,
      `Duration: ${course.duration}`,
      `Schedule: ${course.scheduleSummary}`,
      `Program Fee (Demo): ${formatINR(course.feeTotal)} (${course.installmentCount} installments available)`,
      ``,
      `Overview:`,
      course.description,
      ``,
      `Curriculum Modules:`,
      ...course.curriculum.map((m) => `- ${m.module} (${m.hours} hrs): ${m.topics.join(', ')}`),
      ``,
      `Campus: ${db.settings.address}`,
      `Phones: ${db.settings.phones.join(' / ')}`,
    ].join('\n');
    downloadTextFile(`${course.slug}-brochure.txt`, content);
    pushToast('Brochure downloaded', `${course.shortCode} summary downloaded.`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div>
        <Link
          to="/courses"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0B1739]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to All Courses
        </Link>
      </div>

      {/* Header Banner */}
      <div className="rounded-3xl bg-[#0B1739] text-white p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-8 space-y-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#F5B942]">
            {course.category} · {course.batchType} · {course.shortCode}
          </p>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-balance">
            {course.title}
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
            {course.description}
          </p>
          <div className="flex flex-wrap gap-4 pt-2 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-[#F5B942]" /> Eligibility:{' '}
              {course.eligibleClasses.join(', ')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#F5B942]" /> Duration: {course.duration}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[#F5B942]" /> Target: {course.targetExam}
            </span>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl bg-slate-900/95 border border-slate-700 p-6 space-y-4">
          <div>
            <p className="text-xs text-slate-400">Configurable Demo Tuition Fee</p>
            <p className="font-mono-num font-extrabold text-3xl text-white mt-0.5">
              {formatINR(course.feeTotal)}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {course.installmentCount} installments (~{formatINR(installmentAmount)}/each) · Up to 100% NEEV-TSE Scholarship
            </p>
          </div>
          <div className="space-y-2">
            <Link
              to={`/apply?course=${course.id}`}
              className="w-full block text-center py-3 px-4 rounded-xl bg-[#F5B942] hover:bg-amber-400 text-[#0B1739] text-sm font-bold transition-colors"
            >
              Apply Now
            </Link>
            <button
              onClick={handleBrochureDownload}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-slate-600 text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
            >
              <Download className="w-4 h-4" />
              Download Brochure
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          {/* Key Highlights */}
          <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
            <h2 className="font-display font-bold text-xl text-[#0B1739]">
              Program Highlights & Study Material
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {course.highlights.map((h) => (
                <div key={h} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{h}</span>
                </div>
              ))}
            </div>
            <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-600">
              <div>
                <p className="font-semibold text-[#0B1739]">Testing Frequency</p>
                <p className="mt-1">{course.examFrequency}</p>
              </div>
              <div>
                <p className="font-semibold text-[#0B1739]">Study Material Kit</p>
                <p className="mt-1">{course.studyMaterialSummary}</p>
              </div>
            </div>
          </section>

          {/* Interactive Curriculum Roadmap */}
          <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display font-bold text-xl text-[#0B1739]">
                  Structured Curriculum Roadmap
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {course.curriculum.length} academic modules ·{' '}
                  <span className="font-mono-num font-semibold text-[#2563EB]">
                    {totalCurriculumHours} classroom hours
                  </span>
                </p>
              </div>
            </div>
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
              {course.curriculum.map((mod, idx) => {
                const isOpen = openModuleIdx === idx;
                return (
                  <div key={mod.module} className="bg-white">
                    <button
                      type="button"
                      onClick={() => setOpenModuleIdx(isOpen ? null : idx)}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-mono-num text-xs font-bold text-[#2563EB]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="font-display font-bold text-sm text-[#0B1739] truncate">
                          {mod.module}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs font-mono-num text-slate-500">{mod.hours} hrs</span>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-400 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </div>
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 pt-1 bg-[#F8FAFC] border-t border-slate-100">
                        <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-700 pt-2">
                          {mod.topics.map((topic) => (
                            <span key={topic} className="inline-flex items-center gap-1.5">
                              <span className="w-1 h-1 rounded-full bg-[#2563EB]" />
                              {topic}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Fee Installment Breakdown */}
          <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display font-bold text-xl text-[#0B1739]">
                Fee & Installment Structure (Demo)
              </h2>
              <Link to="/scholarships" className="text-xs font-bold text-[#2563EB] hover:underline">
                Calculate NEEV-TSE Waiver →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-4">Stage</th>
                    <th className="py-2 px-3">Schedule</th>
                    <th className="py-2 pl-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {Array.from({ length: course.installmentCount }).map((_, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 pr-4 font-semibold text-[#0B1739]">
                        Installment {idx + 1}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">
                        {idx === 0 ? 'At Enrollment Confirmation' : `Month ${idx * 3} Due Date`}
                      </td>
                      <td className="py-2.5 pl-3 text-right font-mono-num font-bold text-[#0B1739]">
                        {formatINR(installmentAmount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Active Batches & Faculty */}
          <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
            <h2 className="font-display font-bold text-xl text-[#0B1739]">
              Batch Schedule & Assigned Faculty
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {batches.map((b) => (
                <div key={b.id} className="p-4 rounded-xl border border-slate-200 bg-[#F8FAFC] text-xs space-y-1">
                  <p className="font-bold text-sm text-[#0B1739]">
                    {b.name} ({b.code})
                  </p>
                  <p className="text-slate-600">
                    {b.schedule} · {b.timing}
                  </p>
                  <p className="text-slate-500 font-mono-num">
                    Session {b.academicSession} · {b.enrolledCount}/{b.capacity} seats filled
                  </p>
                </div>
              ))}
            </div>
            <div className="pt-2">
              <p className="text-xs font-semibold text-slate-500 mb-2">Core Subject Mentors (Demo)</p>
              <div className="flex flex-wrap gap-2">
                {faculty.slice(0, 4).map((f) => (
                  <Link
                    key={f.id}
                    to={`/faculty?id=${f.id}`}
                    className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-[#0B1739] hover:border-[#2563EB]"
                  >
                    {f.name} ({f.subject})
                  </Link>
                ))}
              </div>
            </div>
          </section>

          {/* FAQs Accordion */}
          <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-3">
            <h2 className="font-display font-bold text-xl text-[#0B1739]">Course FAQs</h2>
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
              {course.faqs.map((f, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div key={f.q} className="bg-white">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50"
                    >
                      <span className="text-sm font-semibold text-[#0B1739]">{f.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 pt-1 text-xs text-slate-600 leading-relaxed bg-[#F8FAFC] border-t border-slate-100">
                        {f.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Sidebar Counselling */}
        <div className="lg:col-span-4 space-y-6">
          <div className="lg:sticky lg:top-24 rounded-2xl bg-white border border-slate-200 p-6">
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-4 h-4 text-[#2563EB]" />
              <h3 className="font-display font-bold text-lg text-[#0B1739]">Book Free Counselling</h3>
            </div>
            <p className="text-xs text-slate-600 mb-4">
              Get installment options, scholarship assessment, and demo class schedule for{' '}
              {course.shortCode}.
            </p>
            <CounsellingForm defaultCourse={course.title} compact />
          </div>
        </div>
      </div>
    </div>
  );
};
