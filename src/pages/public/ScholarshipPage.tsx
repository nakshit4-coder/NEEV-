import React, { useState } from 'react';
import { Award, Calendar, CheckCircle2, Download, Printer, Search } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { SimulatedRazorpayModal } from '../../components/SimulatedRazorpayModal';
import { ScholarshipApplication } from '../../types';
import { downloadTextFile, formatDateIN, formatINR } from '../../utils/format';

export const ScholarshipPage: React.FC = () => {
  const { db, registerScholarship, pushToast } = useStore();
  const [studentName, setStudentName] = useState('');
  const [parentName, setParentName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [currentClass, setCurrentClass] = useState('Class 10');
  const [targetTrack, setTargetTrack] = useState('IIT-JEE');
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [createdApp, setCreatedApp] = useState<ScholarshipApplication | null>(null);

  const [lookupQuery, setLookupQuery] = useState('NTSE-NEEV-2601');
  const lookedUp = db.scholarshipApplications.find(
    (a) =>
      a.rollNumber.toLowerCase() === lookupQuery.trim().toLowerCase() ||
      a.phone.includes(lookupQuery.trim())
  );

  const handleOpenPay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !parentName.trim() || !phone.trim() || !email.trim()) {
      pushToast(
        'Incomplete fields',
        'Please fill student, parent, mobile, and email details.',
        'error'
      );
      return;
    }
    setCheckoutOpen(true);
  };

  return (
    <div>
      {/* Banner */}
      <section className="bg-[#0B1739] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#F5B942]">
              <Award className="w-4 h-4" />
              {db.scholarshipConfig.shortName} · Up to{' '}
              {db.scholarshipConfig.maxScholarshipPercent}% Tuition Waiver
            </p>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-balance">
              {db.scholarshipConfig.examName}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              Merit-cum-aptitude scholarship exam for Classes 6–12 in Sonipat. Test Date:{' '}
              {formatDateIN(db.scholarshipConfig.examDate)} · Mode: {db.scholarshipConfig.mode}.
            </p>
            <div className="flex flex-wrap gap-4 text-xs text-slate-300 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#F5B942]" /> Deadline:{' '}
                {formatDateIN(db.scholarshipConfig.registrationDeadline)}
              </span>
              <span>
                Registration Fee:{' '}
                <strong className="font-mono-num text-white">
                  {formatINR(db.scholarshipConfig.registrationFee)}
                </strong>
              </span>
            </div>
          </div>
          <div className="lg:col-span-4 rounded-2xl bg-slate-900 border border-slate-700 p-5 space-y-3 text-xs">
            <p className="font-bold text-sm text-white">Exam Pattern & Sample Paper</p>
            <p className="text-slate-300 leading-relaxed">
              60 Questions · 90 Minutes · 240 Marks (Science, Mathematics & Mental Ability).
            </p>
            <button
              onClick={() => {
                downloadTextFile(
                  'neev-tse-sample-paper.txt',
                  `NEEV TALENT SEARCH EXAMINATION SAMPLE PAPER (DEMO)\nSyllabus: ${db.scholarshipConfig.syllabusSummary}\nQ1. A body moves with uniform acceleration...`
                );
                pushToast('Sample paper downloaded');
              }}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold transition-colors"
            >
              <Download className="w-4 h-4 text-[#F5B942]" />
              Download Sample Paper
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Registration Form */}
          <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 space-y-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#2563EB]">
                Online Application
              </p>
              <h2 className="font-display font-bold text-xl text-[#0B1739] mt-0.5">
                Register for {db.scholarshipConfig.shortName}
              </h2>
            </div>

            {createdApp ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 space-y-3">
                <div className="flex items-center gap-2 text-emerald-800 font-bold">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Registration Successful!</span>
                </div>
                <p className="text-sm text-slate-700">
                  Roll Number:{' '}
                  <strong className="font-mono-num text-[#0B1739]">{createdApp.rollNumber}</strong>{' '}
                  · Payment: {createdApp.paymentStatus}
                </p>
                <button
                  onClick={() => setLookupQuery(createdApp.rollNumber)}
                  className="px-4 py-2 rounded-lg bg-[#0B1739] text-white text-xs font-semibold"
                >
                  Preview Admit Card on Right →
                </button>
              </div>
            ) : (
              <form onSubmit={handleOpenPay} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Student Full Name *
                    </label>
                    <input
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="e.g., Kabir Ahlawat"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Parent Name *
                    </label>
                    <input
                      value={parentName}
                      onChange={(e) => setParentName(e.target.value)}
                      placeholder="e.g., Manoj Ahlawat"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Mobile Number *
                    </label>
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98120 XXXXX"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Email *
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@example.in"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Current Class
                    </label>
                    <select
                      value={currentClass}
                      onChange={(e) => setCurrentClass(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm bg-white"
                    >
                      {db.scholarshipConfig.eligibleClasses.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Target Track
                    </label>
                    <select
                      value={targetTrack}
                      onChange={(e) => setTargetTrack(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm bg-white"
                    >
                      <option value="IIT-JEE">IIT-JEE</option>
                      <option value="NEET UG">NEET UG</option>
                      <option value="Foundation">Foundation (6–10)</option>
                    </select>
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-3 px-5 rounded-xl bg-[#0B1739] hover:bg-[#162961] text-white text-sm font-semibold transition-colors"
                >
                  Proceed to Registration Fee (
                  {formatINR(db.scholarshipConfig.registrationFee)} Simulated)
                </button>
              </form>
            )}
          </div>

          {/* Admit Card & Result Lookup */}
          <div
            id="admit-card"
            className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 space-y-4"
          >
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#2563EB]">
                Candidate Self-Service
              </p>
              <h2 className="font-display font-bold text-xl text-[#0B1739] mt-0.5">
                Admit Card & Result Portal
              </h2>
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={lookupQuery}
                  onChange={(e) => setLookupQuery(e.target.value)}
                  placeholder="Enter Roll No (e.g. NTSE-NEEV-2601)"
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-200 text-xs"
                />
              </div>
            </div>

            {lookedUp ? (
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-3 text-xs">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                  <div>
                    <p className="font-bold text-sm text-[#0B1739]">{lookedUp.studentName}</p>
                    <p className="font-mono-num text-slate-500">{lookedUp.rollNumber}</p>
                  </div>
                  <button
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 font-semibold text-[#0B1739] no-print hover:bg-slate-50"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <p>
                    <span className="text-slate-500">Class:</span> {lookedUp.currentClass}
                  </p>
                  <p>
                    <span className="text-slate-500">Track:</span> {lookedUp.targetTrack}
                  </p>
                  <p>
                    <span className="text-slate-500">Exam Date:</span>{' '}
                    {formatDateIN(db.scholarshipConfig.examDate)}
                  </p>
                  <p>
                    <span className="text-slate-500">Center:</span> Sector-14, Sonipat
                  </p>
                </div>
                {typeof lookedUp.score === 'number' && (
                  <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-3 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-emerald-900">Sample Result Declared</p>
                      <p className="text-emerald-700 font-mono-num">
                        Score: {lookedUp.score} / {lookedUp.maxScore}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-emerald-700">Scholarship</p>
                      <p className="font-mono-num font-bold text-lg text-emerald-900">
                        {lookedUp.scholarshipPercent}%
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-500 py-4">
                Try sample roll numbers: <span className="font-mono-num">NTSE-NEEV-2601</span> or{' '}
                <span className="font-mono-num">NTSE-NEEV-2602</span>
              </p>
            )}
          </div>
        </div>

        <SimulatedRazorpayModal
          isOpen={checkoutOpen}
          onClose={() => setCheckoutOpen(false)}
          title={`${db.scholarshipConfig.shortName} Registration Fee`}
          amount={db.scholarshipConfig.registrationFee}
          studentName={studentName || 'Applicant'}
          onComplete={(status) => {
            if (status === 'Failed') {
              pushToast('Registration payment failed', 'Please retry simulated checkout.', 'error');
              return;
            }
            const app = registerScholarship({
              studentName,
              parentName,
              phone,
              email,
              currentClass,
              targetTrack,
              paymentStatus: status === 'Success' ? 'Paid' : 'Pending',
            });
            setCreatedApp(app);
          }}
        />
      </div>
    </div>
  );
};
