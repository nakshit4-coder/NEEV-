import React, { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Clock,
  MapPin,
  Megaphone,
  Phone,
  Search,
} from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { CounsellingForm } from '../../components/CounsellingForm';
import { SafeImage } from '../../components/SafeImage';
import { CAMPUS_IMAGES } from '../../data/demoAccounts';
import { formatDateIN } from '../../utils/format';

export const AboutPage: React.FC = () => {
  const { db } = useStore();
  return (
    <div>
      <section className="bg-[#0B1739] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#F5B942]">
            Sector-14, Sonipat · Haryana 131001
          </p>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl mt-1">
            Strong Foundations. Extraordinary Futures.
          </h1>
          <p className="text-sm text-slate-300 mt-2 max-w-2xl">
            Offline classroom coaching combining structured pedagogy with live digital assessment, attendance monitoring, and transparent parent reporting.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Located in Sector-14, Sonipat, NEEV The Foundation is an offline coaching institute integrating structured classroom teaching with modern digital testing, attendance tracking, and transparent parent communication.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-5 rounded-2xl bg-white border border-slate-200">
                <h2 className="font-display font-bold text-base text-[#0B1739]">Our Mission</h2>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  To nurture conceptual clarity, consistent study habits, and exam confidence for JEE, NEET, Foundation, and Commerce learners in Sonipat without rote shortcuts.
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white border border-slate-200">
                <h2 className="font-display font-bold text-base text-[#0B1739]">Our Vision</h2>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                  To make disciplined, mentor-led coaching and data-driven academic feedback accessible locally to every aspiring family in Haryana.
                </p>
              </div>
            </div>
          </div>
          <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-slate-200 aspect-[4/3]">
            <SafeImage
              src={CAMPUS_IMAGES.counsellingDesk}
              alt="NEEV Sonipat Campus"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 space-y-4">
          <h2 className="font-display font-bold text-xl text-[#0B1739]">
            Academic Leadership (Demo Placeholders)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {[
              {
                name: 'Meenakshi Deswal',
                role: 'Center Director (Placeholder)',
                desc: 'Oversees academic discipline, batch sizes, and parent coordination in Sonipat.',
              },
              {
                name: 'Dr. Vikramaditya Verma',
                role: 'Head of JEE & Physics (Placeholder)',
                desc: 'Leads curriculum sequencing, CBT test design, and faculty mentoring.',
              },
              {
                name: 'Dr. Sakshi Malhotra',
                role: 'Head of NEET & Biology (Placeholder)',
                desc: 'Directs NCERT mastery modules and weekly medical OMR evaluation cycles.',
              },
            ].map((l) => (
              <div key={l.name} className="p-5 rounded-xl bg-[#F8FAFC] border border-slate-200">
                <p className="font-display font-bold text-sm text-[#0B1739]">{l.name}</p>
                <p className="text-[#2563EB] font-semibold mt-0.5">{l.role}</p>
                <p className="text-slate-600 mt-2 leading-relaxed">{l.desc}</p>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-slate-400">Campus: {db.settings.address}</p>
        </div>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { db } = useStore();
  return (
    <div>
      <section className="bg-[#0B1739] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#F5B942]">
            Admissions & Front Desk
          </p>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl mt-1">
            Contact & Campus Visit
          </h1>
          <p className="text-sm text-slate-300 mt-2">
            Visit our Sector-14, Sonipat centre or submit an enquiry for immediate academic counselling.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#0B1739]">Campus Address</p>
                  <p className="text-xs text-slate-600 mt-1">{db.settings.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#0B1739]">Admissions & Front Desk</p>
                  <p className="text-xs text-slate-600 mt-1 font-mono-num">
                    <a href="tel:+918354857000" className="hover:underline">
                      +91 83548 57000
                    </a>{' '}
                    ·{' '}
                    <a href="tel:+919599663606" className="hover:underline">
                      +91 95996 63606
                    </a>
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#0B1739]">Operating Hours</p>
                  <p className="text-xs text-slate-600 mt-1">{db.settings.hoursWeekdays}</p>
                  <p className="text-xs text-slate-600">{db.settings.hoursSunday}</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-[#0B1739] text-white p-6 space-y-3">
              <p className="text-xs font-semibold text-[#F5B942]">
                Location Map · Sector-14, Sonipat
              </p>
              <p className="text-sm font-medium">
                Bharat Hospital Complex, 1st Floor, Sector-14, Sonipat (131001)
              </p>
              <p className="text-xs text-slate-300">
                Landmark: Opposite Sector-14 Main Market Road, easily reachable from Atlas Road & NH-44.
              </p>
              <a
                href="https://maps.google.com/?q=Sector+14+Sonipat+Haryana+131001"
                target="_blank"
                rel="noreferrer"
                className="inline-block px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold hover:bg-blue-600"
              >
                Open Directions in Maps →
              </a>
            </div>
          </div>

          <div
            id="counselling-form"
            className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-6 sm:p-8"
          >
            <h2 className="font-display font-bold text-xl text-[#0B1739] mb-4">
              Send a Message or Book Counselling
            </h2>
            <CounsellingForm />
          </div>
        </div>
      </div>
    </div>
  );
};

export const ApplyAdmissionPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { db, submitAdmissionApplication, pushToast } = useStore();
  const [studentName, setStudentName] = useState('');
  const [parentName, setParentName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [currentClass, setCurrentClass] = useState('Class 11');
  const [courseId, setCourseId] = useState(searchParams.get('course') || db.courses[0].id);
  const [previousSchool, setPreviousSchool] = useState('');
  const [percentage, setPercentage] = useState('88');
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName || !parentName || !phone || !email) {
      pushToast(
        'Required fields missing',
        'Please fill student, parent, mobile, and email.',
        'error'
      );
      return;
    }
    const app = submitAdmissionApplication({
      studentName,
      parentName,
      phone,
      email,
      currentClass,
      courseId,
      previousSchool: previousSchool || 'Sonipat Public School',
      percentageLastClass: Number(percentage) || 85,
    });
    setSubmittedCode(app.applicationCode);
    pushToast('Application submitted', `Application ID: ${app.applicationCode}`);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#2563EB]">
          Session 2026–27 · Sector-14, Sonipat
        </p>
        <h1 className="font-display font-extrabold text-3xl text-[#0B1739] mt-1">
          Online Admission Application
        </h1>
      </div>

      {submittedCode ? (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-6 space-y-3">
          <CheckCircle2 className="w-10 h-10 text-emerald-600" />
          <h2 className="font-display font-bold text-xl text-[#0B1739]">Application Received!</h2>
          <p className="text-sm text-slate-700">
            Your Application Tracking Code is{' '}
            <strong className="font-mono-num">{submittedCode}</strong>. You can check status anytime on the Admission Status page.
          </p>
          <Link
            to={`/admission-status?code=${submittedCode}`}
            className="inline-block px-4 py-2 rounded-lg bg-[#0B1739] text-white text-xs font-semibold"
          >
            Track Application Status →
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Student Name *
              </label>
              <input
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Parent / Guardian Name *
              </label>
              <input
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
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
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Selected Course
              </label>
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm bg-white"
              >
                {db.courses
                  .filter((c) => c.published)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Previous School
              </label>
              <input
                value={previousSchool}
                onChange={(e) => setPreviousSchool(e.target.value)}
                placeholder="e.g., DPS Sonipat"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Last Class Percentage (%)
              </label>
              <input
                type="number"
                min={35}
                max={100}
                value={percentage}
                onChange={(e) => setPercentage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#0B1739] text-white text-sm font-semibold hover:bg-[#162961] transition-colors"
          >
            Submit Admission Application
          </button>
        </form>
      )}
    </div>
  );
};

export const AdmissionStatusPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { db } = useStore();
  const [code, setCode] = useState(searchParams.get('code') || 'NEEV-ADM-2601');

  const match = db.applications.find(
    (a) => a.applicationCode.toLowerCase() === code.trim().toLowerCase()
  );
  const course = match ? db.courses.find((c) => c.id === match.courseId) : undefined;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#2563EB]">
          Application Verification
        </p>
        <h1 className="font-display font-extrabold text-3xl text-[#0B1739] mt-1">
          Track Admission Status
        </h1>
      </div>
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Enter Application Code (e.g., NEEV-ADM-2601)"
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-sm"
        />
      </div>
      {match ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-3 text-sm">
          <div className="flex items-center justify-between">
            <span className="font-mono-num font-bold text-[#0B1739]">{match.applicationCode}</span>
            <span className="font-semibold text-[#2563EB]">{match.status}</span>
          </div>
          <p className="font-bold text-lg text-[#0B1739]">{match.studentName}</p>
          <p className="text-xs text-slate-600">
            Program: {course?.title || match.courseId} · Submitted: {formatDateIN(match.submittedAt)}
          </p>
        </div>
      ) : (
        <p className="text-sm text-slate-500">
          No application found for that code. Try sample code{' '}
          <span className="font-mono-num font-semibold">NEEV-ADM-2601</span>.
        </p>
      )}
    </div>
  );
};

export const AnnouncementsPage: React.FC = () => {
  const { db } = useStore();
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#2563EB]">
          Circulars & Notices
        </p>
        <h1 className="font-display font-extrabold text-3xl text-[#0B1739] mt-1">
          Institute Announcements
        </h1>
      </div>
      <div className="space-y-4">
        {db.announcements.map((a) => (
          <div key={a.id} className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#2563EB]">
                <Megaphone className="w-3.5 h-3.5" />
                {a.category} · {a.targetAudience}
              </span>
              <span className="font-mono-num">{formatDateIN(a.publishedAt)}</span>
            </div>
            <h2 className="font-display font-bold text-base text-[#0B1739]">{a.title}</h2>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{a.content}</p>
            <p className="text-xs text-slate-400 mt-2">Posted by {a.authorName}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const FAQsPage: React.FC = () => {
  const { db } = useStore();
  const [openId, setOpenId] = useState<string | null>(db.faqs[0]?.id || null);
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#2563EB]">
          Help & Guidelines
        </p>
        <h1 className="font-display font-extrabold text-3xl text-[#0B1739] mt-1">
          Frequently Asked Questions
        </h1>
      </div>
      <div className="divide-y divide-slate-200 border border-slate-200 rounded-2xl overflow-hidden bg-white">
        {db.faqs.map((f) => {
          const isOpen = openId === f.id;
          return (
            <div key={f.id}>
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : f.id)}
                className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50 transition-colors"
              >
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
                    {f.category}
                  </p>
                  <h2 className="font-display font-bold text-base text-[#0B1739] mt-0.5">{f.q}</h2>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-6 pb-5 pt-1 text-sm text-slate-600 leading-relaxed bg-[#F8FAFC] border-t border-slate-100">
                  {f.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const BlogListPage: React.FC = () => {
  const { db } = useStore();
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#2563EB]">
          Mentorship Insights
        </p>
        <h1 className="font-display font-extrabold text-3xl text-[#0B1739] mt-1">
          Academic Strategy Blog
        </h1>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {db.blogPosts.map((post) => (
          <Link
            key={post.id}
            to={`/blog/${post.slug}`}
            className="rounded-2xl bg-white border border-slate-200 p-6 flex flex-col justify-between hover:border-[#2563EB] transition-colors"
          >
            <div>
              <p className="text-xs font-semibold text-[#2563EB]">
                {post.category} · {post.readTime}
              </p>
              <h2 className="font-display font-bold text-lg text-[#0B1739] mt-2">{post.title}</h2>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">{post.excerpt}</p>
            </div>
            <p className="text-xs font-bold text-[#0B1739] mt-4">Read Article →</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export const BlogDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { db } = useStore();
  const post = db.blogPosts.find((p) => p.slug === slug) || db.blogPosts[0];
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <Link
        to="/blog"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0B1739]"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Blog
      </Link>
      <p className="text-xs text-[#2563EB] font-semibold">
        {post.category} · {post.readTime}
      </p>
      <h1 className="font-display font-extrabold text-3xl text-[#0B1739]">{post.title}</h1>
      <p className="text-xs text-slate-500">
        By {post.author} · {formatDateIN(post.publishedAt)}
      </p>
      <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 space-y-4 text-sm text-slate-700 leading-relaxed">
        {post.content.map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>
    </div>
  );
};

export const DraftPolicyPage: React.FC<{ title: string }> = ({ title }) => (
  <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-5">
    <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-900 font-semibold">
      DRAFT POLICY DOCUMENT — Pending formal review and legal approval by NEEV The Foundation management.
    </div>
    <h1 className="font-display font-extrabold text-3xl text-[#0B1739]">{title}</h1>
    <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4 text-sm text-slate-600 leading-relaxed">
      <p>
        This demonstration policy outlines standard EdTech practices for student academic records, parent consent, digital fee receipts, and institutional governance at NEEV The Foundation, Sector-14, Sonipat.
      </p>
      <p>
        In production, no student phone numbers, payment credentials, or private examination scores are exposed publicly. Authenticated portals enforce strict role-based access control and Row Level Security.
      </p>
    </div>
  </div>
);

export const NotFoundPage: React.FC = () => (
  <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
    <p className="font-mono-num text-5xl font-extrabold text-[#2563EB]">404</p>
    <h1 className="font-display font-bold text-2xl text-[#0B1739]">Page Not Found</h1>
    <p className="text-sm text-slate-600">The requested route does not exist on the NEEV platform.</p>
    <Link
      to="/"
      className="inline-block px-5 py-2.5 rounded-xl bg-[#0B1739] text-white text-sm font-semibold"
    >
      Return to Homepage
    </Link>
  </div>
);
