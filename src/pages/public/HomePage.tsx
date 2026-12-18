import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Compass,
  FileText,
  GraduationCap,
  LineChart,
  MessageSquare,
  PhoneCall,
  Sparkles,
  Users,
} from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { CAMPUS_IMAGES } from '../../data/demoAccounts';
import { SafeImage } from '../../components/SafeImage';
import { CounsellingForm } from '../../components/CounsellingForm';
import { CourseCategory } from '../../types';
import { formatDateIN, formatINR } from '../../utils/format';

const AnimatedCounter: React.FC<{
  target: number;
  suffix?: string;
  label: string;
  sub: string;
}> = ({ target, suffix = '', label, sub }) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = Math.max(1, Math.ceil(target / 24));
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, 28);
    return () => clearInterval(timer);
  }, [target]);

  return (
    <div className="px-5 py-5 sm:py-6 flex flex-col justify-between">
      <p className="font-mono-num font-extrabold text-3xl sm:text-4xl text-[#0B1739] tracking-tight">
        {count}
        {suffix}
      </p>
      <div className="mt-2">
        <p className="text-sm font-bold text-[#0B1739]">{label}</p>
        <p className="text-xs text-slate-500 mt-0.5">{sub}</p>
      </div>
    </div>
  );
};

interface TrackCardData {
  category: CourseCategory;
  shortLabel: string;
  kicker: string;
  description: string;
  eligibility: string;
  duration: string;
  benefits: string[];
  featured?: boolean;
}

const CATEGORY_CARDS: TrackCardData[] = [
  {
    category: 'IIT-JEE',
    shortLabel: 'Engineering Track',
    kicker: 'Main & Advanced',
    description:
      'First-principles Physics, Chemistry & Mathematics coaching progressing systematically from NCERT clarity to multi-concept JEE Advanced mastery.',
    eligibility: 'Classes 11 & 12 (PCM)',
    duration: '12–24 Months',
    benefits: ['Bi-weekly NTA CBT Mock Tests', 'Graded Daily Practice Problems', '1-on-1 Faculty Doubt Clinics'],
    featured: true,
  },
  {
    category: 'NEET UG',
    shortLabel: 'Medical Track',
    kicker: '720-Mark Mastery',
    description:
      'Line-by-line NCERT Biology command paired with high-speed Physics problem solving and Organic Chemistry reaction drills.',
    eligibility: 'Classes 11 & 12 (PCB)',
    duration: '12–24 Months',
    benefits: ['720-Mark OMR Pattern Drills', 'NCERT Diagram Workbooks', 'Negative-Marking Elimination'],
    featured: true,
  },
  {
    category: 'Foundation',
    shortLabel: 'Early Start',
    kicker: 'Classes 6 to 10',
    description:
      'Curiosity-driven Science, Mathematics & Mental Ability foundation bridging school boards with NTSE and Junior Science Olympiads.',
    eligibility: 'Classes 6 to 10',
    duration: '12 Months',
    benefits: ['CBSE / ICSE School Sync', 'Olympiad & Reasoning Modules', 'Zero Rote Memorization'],
    featured: true,
  },
  {
    category: 'Dropper Batches',
    shortLabel: 'Repeater Intensive',
    kicker: '1-Year Focused',
    description:
      'Full-day disciplined repeater ecosystem combining morning classes, supervised self-study hall, and error-log mentorship.',
    eligibility: '12th Passed (JEE / NEET)',
    duration: '10 Months',
    benefits: ['Personal Error-Log Review', '30+ Full Syllabus Mock Tests', 'Supervised Library Access'],
  },
  {
    category: 'School Academics',
    shortLabel: 'Boards + CUET',
    kicker: 'Classes 11 & 12',
    description:
      'Subjective board answer-writing perfection seamlessly paired with CUET Domain & General Test CBT preparation.',
    eligibility: 'Classes 11 & 12',
    duration: '12 Months',
    benefits: ['Pre-Board Evaluation Series', 'CUET CBT Practice Tests', 'Case-Study Answer Workshops'],
  },
  {
    category: 'Other Entrance Exams',
    shortLabel: 'Law & Management',
    kicker: 'IPMAT · CLAT · CA',
    description:
      'Specialized aptitude cohorts covering quantitative aptitude, legal reasoning, accounting fundamentals, and mock panels.',
    eligibility: 'Classes 11, 12 & Dropper',
    duration: '10 Months',
    benefits: ['Legal & Quant Reasoning', 'ICAI Pattern Test Series', 'Mock Interview Panels'],
  },
];

const HERO_TRACK_PREVIEWS = [
  {
    id: 'jee',
    label: 'IIT-JEE',
    category: 'IIT-JEE' as CourseCategory,
    headline: '2-Year & 1-Year JEE Main + Advanced Classroom Batches',
    detail: 'Small-batch PCM mentoring, weekly CBT rankings, and dedicated rank-booster problem clinics.',
    eligibility: 'Class 11 / 12 (PCM)',
  },
  {
    id: 'neet',
    label: 'NEET UG',
    category: 'NEET UG' as CourseCategory,
    headline: 'NCERT Line-by-Line Medical UG Classroom Program',
    detail: '720-mark OMR discipline, speed-accuracy Physics drills, and supervised Biology mastery.',
    eligibility: 'Class 11 / 12 (PCB)',
  },
  {
    id: 'foundation',
    label: 'Foundation (6–10)',
    category: 'Foundation' as CourseCategory,
    headline: 'Early Concept Building for School Boards & Olympiads',
    detail: 'Builds analytical thinking early without academic overload across Classes 6 to 10.',
    eligibility: 'Classes 6 to 10',
  },
  {
    id: 'dropper',
    label: 'Dropper Intensive',
    category: 'Dropper Batches' as CourseCategory,
    headline: 'Full-Day Repeater Cohort with Supervised Library',
    detail: '10-month rank turnaround structure featuring daily DPPs, error logs, and 30+ full tests.',
    eligibility: '12th Passed (JEE / NEET)',
  },
];

const WHY_CHOOSE = [
  {
    num: '01',
    icon: <Users className="w-4 h-4 text-[#2563EB]" />,
    title: 'Experienced Subject Specialists',
    desc: 'IIT, NIT, DU & medical mentors guiding focused offline classroom cohorts with personal accountability.',
  },
  {
    num: '02',
    icon: <BookOpen className="w-4 h-4 text-[#2563EB]" />,
    title: 'Concept-First Classroom Teaching',
    desc: 'First-principles derivations before shortcuts so students solve unfamiliar competitive twists confidently.',
  },
  {
    num: '03',
    icon: <ClipboardCheck className="w-4 h-4 text-[#2563EB]" />,
    title: 'Scheduled OMR & CBT Examinations',
    desc: 'Fortnightly OMR and NTA-pattern Computer-Based Tests with negative-marking and time diagnostics.',
  },
  {
    num: '04',
    icon: <Compass className="w-4 h-4 text-[#2563EB]" />,
    title: 'Personalized Mentor Mapping',
    desc: 'Every student gets an assigned mentor tracking weekly study targets and exam temperament.',
  },
  {
    num: '05',
    icon: <MessageSquare className="w-4 h-4 text-[#2563EB]" />,
    title: 'Structured Doubt-Clearing Clinics',
    desc: 'Dedicated post-class counters, Saturday doubt clinics, and digital ticket resolution.',
  },
  {
    num: '06',
    icon: <PhoneCall className="w-4 h-4 text-[#2563EB]" />,
    title: 'Transparent Parent Progress Portal',
    desc: 'Real-time visibility for parents into attendance logs, test ranks, fee receipts, and PTM bookings.',
  },
  {
    num: '07',
    icon: <FileText className="w-4 h-4 text-[#2563EB]" />,
    title: 'Graded Study Material & DPPs',
    desc: 'Printed concept modules, Daily Practice Problems (DPPs), formula handbooks, and PYQ archives.',
  },
  {
    num: '08',
    icon: <LineChart className="w-4 h-4 text-[#2563EB]" />,
    title: 'Actionable Performance Analytics',
    desc: 'Chapter-level accuracy trends, percentile tracking, and attendance-to-score insights.',
  },
];

const METHODOLOGY_STEPS = [
  {
    step: '01',
    title: 'Diagnostic Assessment',
    desc: 'Baseline evaluation at admission to benchmark conceptual readiness and identify immediate foundation gaps.',
    outcome: 'Personalized batch & bridge-sheet mapping',
  },
  {
    step: '02',
    title: 'Concept Classroom',
    desc: 'Interactive Sector-14 classroom lectures moving organically from NCERT roots to advanced multi-concept problems.',
    outcome: 'Structured class notes & visual derivations',
  },
  {
    step: '03',
    title: 'Daily Practice (DPPs)',
    desc: 'Targeted Daily Practice Problems and graded Level-1/2/3 module exercises checked regularly by mentors.',
    outcome: 'Zero backlog accumulation between topics',
  },
  {
    step: '04',
    title: 'OMR & CBT Testing',
    desc: 'Bi-weekly offline OMR & NTA-style online exams replicating exact pressure, negative marking, and pacing.',
    outcome: 'Exam temperament & time-split mastery',
  },
  {
    step: '05',
    title: 'Error-Log Analysis',
    desc: 'Granular breakdown distinguishing conceptual gaps from calculation slips across Physics, Chemistry, Math & Bio.',
    outcome: 'Targeted high-ROI score recovery plan',
  },
  {
    step: '06',
    title: 'Doubt & Revision Loop',
    desc: 'Saturday doubt counters, topic re-tests, and fortnightly parent-mentor alignment for sustained growth.',
    outcome: 'Consistent rank ascent across test cycles',
  },
];

const SCHOLARSHIP_SLABS = [
  { score: '95% & Above', waiver: '100% Tuition Waiver' },
  { score: '90% – 94%', waiver: '75% Tuition Waiver' },
  { score: '82% – 89%', waiver: '50% Tuition Waiver' },
  { score: '72% – 81%', waiver: '25% Tuition Waiver' },
];

export const HomePage: React.FC = () => {
  const { db } = useStore();
  const [heroTrackId, setHeroTrackId] = useState(HERO_TRACK_PREVIEWS[0].id);
  const [programFilter, setProgramFilter] = useState<'All' | 'Competitive' | 'Foundation & Boards'>('All');
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [resultFilter, setResultFilter] = useState<'All' | 'IIT-JEE' | 'NEET UG' | 'Foundation'>('All');
  const [resultYear, setResultYear] = useState<'All' | '2026' | '2025'>('All');
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  // Scholarship Calculator state
  const [calcTrack, setCalcTrack] = useState('crs-jee-1y');
  const [calcScore, setCalcScore] = useState(82);

  // Countdown to configurable scholarship exam date
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0 });
  useEffect(() => {
    const update = () => {
      const target = new Date(`${db.scholarshipConfig.examDate}T09:30:00`).getTime();
      const diff = Math.max(0, target - Date.now());
      setCountdown({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        mins: Math.floor((diff / (1000 * 60)) % 60),
      });
    };
    update();
    const t = setInterval(update, 60000);
    return () => clearInterval(t);
  }, [db.scholarshipConfig.examDate]);

  const activeHeroTrack =
    HERO_TRACK_PREVIEWS.find((t) => t.id === heroTrackId) || HERO_TRACK_PREVIEWS[0];

  const calcCourse = db.courses.find((c) => c.id === calcTrack) || db.courses[0];
  const calcWaiverPct =
    calcScore >= 95 ? 100 : calcScore >= 90 ? 75 : calcScore >= 82 ? 50 : calcScore >= 72 ? 25 : 10;
  const calcSavings = Math.round((calcCourse.feeTotal * calcWaiverPct) / 100);

  const filteredPrograms = CATEGORY_CARDS.filter((c) => {
    if (programFilter === 'Competitive') {
      return c.category === 'IIT-JEE' || c.category === 'NEET UG' || c.category === 'Dropper Batches';
    }
    if (programFilter === 'Foundation & Boards') {
      return (
        c.category === 'Foundation' ||
        c.category === 'School Academics' ||
        c.category === 'Other Entrance Exams'
      );
    }
    return true;
  });

  const filteredResults = db.resultsShowcase.filter(
    (r) =>
      (resultFilter === 'All' || r.exam === resultFilter) &&
      (resultYear === 'All' || r.year === resultYear)
  );

  const activeTestimonial = db.testimonials[testimonialIdx % db.testimonials.length];
  const activeStage = METHODOLOGY_STEPS[activeStageIdx];

  return (
    <div>
      {/* 1. Authoritative Hero Section + Target Track Switcher */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-12 lg:pt-14 lg:pb-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-7 flex flex-col justify-between space-y-6"
          >
            <div className="space-y-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#2563EB]">
                {db.settings.heroBadgeText}
              </p>
              <h1 className="font-display font-extrabold text-3xl sm:text-5xl lg:text-[50px] leading-[1.08] tracking-tight text-[#0B1739] text-balance">
                {db.settings.heroHeadline}
              </h1>
              <p className="text-base sm:text-[17px] text-slate-600 max-w-2xl leading-relaxed">
                {db.settings.heroSubheadline}
              </p>
            </div>

            {/* Interactive Track Selector (ALLEN-style clarity) */}
            <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 sm:p-5 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Select Your Target Track
                </span>
                <span className="text-[11px] font-medium text-slate-500">
                  Sector-14, Sonipat Campus
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {HERO_TRACK_PREVIEWS.map((track) => {
                  const active = track.id === heroTrackId;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => setHeroTrackId(track.id)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold text-left transition-colors border ${
                        active
                          ? 'bg-[#0B1739] text-white border-[#0B1739]'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {track.label}
                    </button>
                  );
                })}
              </div>

              <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-200/80">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0B1739]">{activeHeroTrack.headline}</p>
                  <p className="text-xs text-slate-600 mt-0.5">{activeHeroTrack.detail}</p>
                </div>
                <Link
                  to={`/courses?category=${encodeURIComponent(activeHeroTrack.category)}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2563EB] hover:underline whitespace-nowrap shrink-0"
                >
                  View Batches
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Primary CTA Cluster */}
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <Link
                to="/courses"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3.5 rounded-xl bg-[#0B1739] hover:bg-[#162961] text-white text-sm font-semibold transition-colors"
              >
                Explore All Programs
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#counselling-section"
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-3.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#0B1739] text-sm font-semibold transition-colors"
              >
                Book Free Counselling
              </a>
              <Link
                to="/explore-demo"
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-3.5 rounded-xl bg-amber-50 border border-amber-200 text-[#0B1739] text-sm font-semibold hover:bg-amber-100 transition-colors"
              >
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Explore 7-Portal Demo</span>
              </Link>
            </div>
          </motion.div>

          {/* Right Classroom Photography Column (full height match) */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="relative flex-1 rounded-2xl overflow-hidden border border-slate-200 min-h-[300px] sm:min-h-[340px]">
              <SafeImage
                src={CAMPUS_IMAGES.heroClassroom}
                alt="NEEV The Foundation classroom lecture in Sonipat"
                className="w-full h-full object-cover"
                fallbackTitle="NEEV Smart Classroom"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1739] via-[#0B1739]/70 to-transparent p-5 sm:p-6 text-white">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#F5B942]">
                  Classroom Excellence + Digital LMS
                </p>
                <p className="text-sm font-semibold mt-1 leading-snug">
                  Small-batch mentoring in Sector-14, Sonipat paired with live student, parent & CBT exam portals.
                </p>
                <div className="mt-3 pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-200">
                  <span>NEEV-TSE: {formatDateIN(db.scholarshipConfig.examDate)}</span>
                  <span className="font-mono-num font-bold text-[#F5B942]">+91 83548 57000</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Integrated 4-Metric Architectural Trust Bar */}
        <div className="border-t border-slate-200 bg-[#F8FAFC]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-slate-200">
              <AnimatedCounter
                target={120}
                suffix="+"
                label="Active Demo Students"
                sub="Across 15 structured batches"
              />
              <AnimatedCounter
                target={85}
                suffix="%"
                label="Target Avg. Accuracy"
                sub="Bi-weekly OMR & CBT analysis"
              />
              <AnimatedCounter
                target={12}
                label="Specialized Faculty"
                sub="IIT, NIT, DU & medical mentors"
              />
              <AnimatedCounter
                target={10}
                label="Academic Programs"
                sub="JEE, NEET, Foundation & Commerce"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Academic Programs Showcase (Asymmetric & Filterable) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#2563EB]">
              Structured Classroom Tracks
            </p>
            <h2 className="font-display font-extrabold text-3xl text-[#0B1739] mt-1">
              Academic Programs Built for Every Stage
            </h2>
            <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
              Targeted cohorts in Sonipat balancing conceptual clarity, school board alignment, and competitive rank rigor.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center p-1 rounded-xl bg-white border border-slate-200 text-xs font-semibold max-w-full">
              {(['All', 'Competitive', 'Foundation & Boards'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setProgramFilter(tab)}
                  className={`px-2.5 sm:px-3 py-1.5 rounded-lg transition-colors ${
                    programFilter === tab
                      ? 'bg-[#0B1739] text-white'
                      : 'text-slate-600 hover:text-[#0B1739]'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <Link
              to="/courses"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#2563EB] hover:underline px-2 whitespace-nowrap"
            >
              Compare All 10 Courses →
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPrograms.map((card) => (
            <div
              key={card.category}
              className={`rounded-2xl border p-6 flex flex-col justify-between transition-colors ${
                card.featured && programFilter === 'All'
                  ? 'bg-white border-slate-200 hover:border-[#2563EB]/60 shadow-2xs'
                  : 'bg-white border-slate-200 hover:border-[#2563EB]/50'
              }`}
            >
              <div>
                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
                  <span className="text-[#2563EB] uppercase tracking-wider">{card.shortLabel}</span>
                  <span>{card.kicker}</span>
                </div>
                <h3 className="font-display font-bold text-xl text-[#0B1739] mt-2">{card.category}</h3>
                <p className="text-xs font-medium text-slate-500 mt-0.5">
                  {card.eligibility} · {card.duration}
                </p>
                <p className="text-sm text-slate-600 mt-3 leading-relaxed">{card.description}</p>

                <ul className="mt-4 pt-4 border-t border-slate-100 space-y-2">
                  {card.benefits.map((b) => (
                    <li key={b} className="flex items-center gap-2 text-xs text-slate-700">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex items-center gap-2">
                <Link
                  to={`/courses?category=${encodeURIComponent(card.category)}`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#0B1739] hover:bg-[#162961] text-white text-xs font-semibold transition-colors"
                >
                  Explore Programs
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to="/apply"
                  className="py-2.5 px-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#0B1739] transition-colors"
                >
                  Apply
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. NEEV Talent Search Examination (Scholarship Flagship + Slabs + Estimator) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-14 sm:pb-16">
        <div className="rounded-3xl bg-[#0B1739] text-white p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F5B942]">
              <Award className="w-4 h-4" />
              <span>{db.scholarshipConfig.examName}</span>
            </div>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-balance leading-tight">
              Earn Up to {db.scholarshipConfig.maxScholarshipPercent}% Merit Scholarship
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
              Open for {db.scholarshipConfig.eligibleClasses.join(', ')}. Syllabus covers{' '}
              {db.scholarshipConfig.syllabusSummary}
            </p>

            {/* Merit Slabs Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              {SCHOLARSHIP_SLABS.map((slab) => (
                <div
                  key={slab.score}
                  className="rounded-xl bg-slate-900/90 border border-slate-800 px-3 py-2.5"
                >
                  <p className="font-mono-num font-bold text-xs text-[#F5B942]">{slab.score}</p>
                  <p className="text-[11px] text-slate-200 mt-0.5">{slab.waiver}</p>
                </div>
              ))}
            </div>

            {/* Countdown */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <Calendar className="w-4 h-4 text-[#F5B942]" />
                <span>Next Exam Date: {formatDateIN(db.scholarshipConfig.examDate)}</span>
              </div>
              <div className="flex items-center gap-2 font-mono-num text-xs">
                <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 font-bold">
                  {countdown.days}d
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 font-bold">
                  {countdown.hours}h
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 font-bold">
                  {countdown.mins}m
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/scholarships"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#F5B942] hover:bg-amber-400 text-[#0B1739] text-sm font-bold transition-colors"
              >
                Register for Scholarship Exam
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/scholarships#admit-card"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-600 text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
              >
                Download Admit Card / Result
              </Link>
            </div>
          </div>

          {/* Interactive Scholarship Calculator */}
          <div className="lg:col-span-5 rounded-2xl bg-slate-900/95 border border-slate-700/80 p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-white">
              <Calculator className="w-4 h-4 text-[#F5B942]" />
              <span>Interactive Scholarship Estimator</span>
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1.5">Select Target Course</label>
              <select
                value={calcTrack}
                onChange={(e) => setCalcTrack(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#F5B942]"
              >
                {db.courses.slice(0, 7).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-300">Expected NEEV-TSE Score (%)</span>
                <span className="font-mono-num font-bold text-[#F5B942]">{calcScore}%</span>
              </div>
              <input
                type="range"
                min={50}
                max={100}
                value={calcScore}
                onChange={(e) => setCalcScore(Number(e.target.value))}
                className="w-full accent-[#F5B942]"
              />
            </div>
            <div className="rounded-xl bg-slate-800/90 border border-slate-700/70 p-4 grid grid-cols-2 gap-3 text-xs">
              <div>
                <p className="text-slate-400">Estimated Waiver</p>
                <p className="text-2xl font-bold font-mono-num text-emerald-400 mt-0.5">
                  {calcWaiverPct}%
                </p>
              </div>
              <div>
                <p className="text-slate-400">Estimated Fee Saved</p>
                <p className="text-2xl font-bold font-mono-num text-white mt-0.5">
                  {formatINR(calcSavings)}
                </p>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Illustrative demo calculation on base fee ({formatINR(calcCourse.feeTotal)}). Final waiver follows official NEEV-TSE merit evaluation.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Why Choose NEEV (Architectural Editorial Split) */}
      <section className="bg-white border-y border-slate-200 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#2563EB]">
                The NEEV Academic Advantage
              </p>
              <h2 className="font-display font-extrabold text-3xl text-[#0B1739] mt-1">
                Why Families in Sonipat Trust NEEV
              </h2>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                We blend disciplined offline classroom mentoring with structured digital analytics so parents and students always know where they stand.
              </p>
            </div>

            <div className="rounded-2xl overflow-hidden border border-slate-200">
              <div className="aspect-[16/10] overflow-hidden">
                <SafeImage
                  src={CAMPUS_IMAGES.facultyMentorship}
                  alt="NEEV faculty guiding students during 1-on-1 doubt session"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4 bg-[#F8FAFC] flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-[#0B1739]">1-on-1 Mentor & Doubt Culture</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">Post-class & Saturday doubt clinics</p>
                </div>
                <a
                  href="#counselling-section"
                  className="text-xs font-bold text-[#2563EB] hover:underline whitespace-nowrap"
                >
                  Visit Campus →
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 divide-y divide-slate-200 border-y border-slate-200">
            {WHY_CHOOSE.map((item) => (
              <div
                key={item.num}
                className="py-4 sm:py-5 flex items-start gap-4 hover:bg-slate-50/70 px-2 transition-colors"
              >
                <span className="font-mono-num text-xs font-bold text-[#2563EB] pt-1 shrink-0 w-7">
                  {item.num}
                </span>
                <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0 mt-0.5">
                  {item.icon}
                </div>
                <div>
                  <h3 className="font-display font-bold text-base text-[#0B1739]">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. 6-Stage Learning Methodology (Interactive Stepper) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#2563EB]">
              Closed-Loop Pedagogy
            </p>
            <h2 className="font-display font-extrabold text-3xl text-[#0B1739] mt-1">
              6-Stage Learning Methodology
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Select any stage below to inspect how NEEV converts classroom instruction into measurable test accuracy.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {METHODOLOGY_STEPS.map((m, idx) => {
            const active = idx === activeStageIdx;
            return (
              <button
                key={m.step}
                type="button"
                onClick={() => setActiveStageIdx(idx)}
                className={`p-4 rounded-xl border text-left transition-all ${
                  active
                    ? 'bg-[#0B1739] text-white border-[#0B1739] shadow-sm'
                    : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300'
                }`}
              >
                <span
                  className={`font-mono-num text-xs font-bold ${
                    active ? 'text-[#F5B942]' : 'text-[#2563EB]'
                  }`}
                >
                  STAGE {m.step}
                </span>
                <h3 className="font-display font-bold text-sm mt-1.5">{m.title}</h3>
              </button>
            );
          })}
        </div>

        <div className="mt-4 rounded-2xl bg-white border border-slate-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <p className="font-mono-num text-xs font-bold text-[#2563EB]">
              STAGE {activeStage.step} · {activeStage.title.toUpperCase()}
            </p>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">{activeStage.desc}</p>
          </div>
          <div className="shrink-0 rounded-xl bg-[#F8FAFC] border border-slate-200 px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Measurable Output
            </p>
            <p className="text-xs sm:text-sm font-bold text-[#0B1739] mt-0.5">{activeStage.outcome}</p>
          </div>
        </div>
      </section>

      {/* 6. Results Showcase + Faculty Mentors */}
      <section className="bg-white border-y border-slate-200 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-14">
          {/* Illustrative Results */}
          <div>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#2563EB]">
                  Verified Format Demo Showcase
                </p>
                <h2 className="font-display font-extrabold text-3xl text-[#0B1739] mt-1">
                  Illustrative Results Showcase
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Sample demonstration profiles showing how verified NEEV topper records are published.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg max-w-full">
                  {(['All', 'IIT-JEE', 'NEET UG', 'Foundation'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setResultFilter(tab)}
                      className={`px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                        resultFilter === tab ? 'bg-white text-[#0B1739] shadow-xs' : 'text-slate-600'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
                <select
                  value={resultYear}
                  onChange={(e) => setResultYear(e.target.value as 'All' | '2026' | '2025')}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold bg-white"
                >
                  <option value="All">All Years</option>
                  <option value="2026">2026</option>
                  <option value="2025">2025</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredResults.map((res) => (
                <div
                  key={res.id}
                  className="p-5 rounded-2xl border border-slate-200 bg-[#F8FAFC] flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-slate-500">
                      {res.exam} · {res.year} · Demo Profile
                    </p>
                    <h3 className="font-display font-bold text-base text-[#0B1739] mt-1 truncate">
                      {res.studentName}
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5 truncate">{res.program}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono-num font-extrabold text-xl text-[#2563EB]">
                      {res.scoreText}
                    </p>
                    <p className="text-[11px] font-semibold text-slate-600">{res.rankText}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 text-right">
              <Link to="/results" className="text-xs font-bold text-[#2563EB] hover:underline">
                View Full Results Gallery →
              </Link>
            </div>
          </div>

          {/* Faculty Showcase */}
          <div className="pt-8 border-t border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#2563EB]">
                  Academic Mentors (Demo Profiles)
                </p>
                <h2 className="font-display font-extrabold text-3xl text-[#0B1739] mt-1">
                  Faculty Leadership
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Dedicated subject specialists committed to first-principles clarity and student approachability.
                </p>
              </div>
              <Link
                to="/faculty"
                className="text-xs font-bold text-[#2563EB] hover:underline whitespace-nowrap"
              >
                Explore All {db.faculty.length} Faculty →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {db.faculty.slice(0, 4).map((fac) => (
                <div
                  key={fac.id}
                  className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-11 h-11 rounded-xl bg-[#0B1739] text-white font-display font-bold flex items-center justify-center text-sm shrink-0">
                        {fac.name
                          .split(' ')
                          .slice(-2)
                          .map((w) => w[0])
                          .join('')}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-[#2563EB] truncate">
                          {fac.subject}
                        </p>
                        <p className="text-[11px] font-mono-num text-slate-500">
                          {fac.experienceYears} Yrs Exp.
                        </p>
                      </div>
                    </div>
                    <h3 className="font-display font-bold text-base text-[#0B1739]">{fac.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{fac.qualifications}</p>
                    <p className="text-xs text-slate-600 mt-2.5 line-clamp-2 leading-relaxed">
                      {fac.specialization}
                    </p>
                  </div>
                  <Link
                    to={`/faculty?id=${fac.id}`}
                    className="mt-4 pt-3 border-t border-slate-200/80 inline-flex items-center justify-between text-xs font-bold text-[#0B1739] hover:text-[#2563EB]"
                  >
                    <span>View Mentor Profile</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. Student/Parent Voices + Asymmetric 5-Photo Campus Mosaic */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Testimonial Switcher */}
        <div className="lg:col-span-5 rounded-2xl bg-[#0B1739] text-white p-6 sm:p-8 flex flex-col justify-between min-h-[340px]">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Sample Student & Parent Feedback (Demo)</span>
              <span className="font-mono-num">
                {testimonialIdx + 1} / {db.testimonials.length}
              </span>
            </div>
            <p className="text-base sm:text-lg font-medium leading-relaxed mt-6 text-slate-100">
              “{activeTestimonial.quote}”
            </p>
          </div>
          <div className="mt-6 pt-5 border-t border-slate-800 flex items-end justify-between gap-3">
            <div>
              <p className="font-display font-bold text-sm text-white">{activeTestimonial.name}</p>
              <p className="text-xs text-slate-400">{activeTestimonial.role}</p>
              <p className="text-xs font-semibold text-[#F5B942] mt-1">
                {activeTestimonial.outcome}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() =>
                  setTestimonialIdx(
                    (i) => (i - 1 + db.testimonials.length) % db.testimonials.length
                  )
                }
                aria-label="Previous testimonial"
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setTestimonialIdx((i) => (i + 1) % db.testimonials.length)}
                aria-label="Next testimonial"
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Campus Mosaic (All 5 Assets) */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-display font-extrabold text-2xl text-[#0B1739]">
                Campus & Learning Environment
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                1st Floor, Bharat Hospital Complex, Sector-14, Sonipat
              </p>
            </div>
            <Link to="/contact" className="text-xs font-bold text-[#2563EB] hover:underline">
              Schedule a Campus Visit →
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-1">
            {[
              { img: CAMPUS_IMAGES.libraryStudy, title: 'Supervised Study Library' },
              { img: CAMPUS_IMAGES.counsellingDesk, title: 'Counselling Lounge' },
              { img: CAMPUS_IMAGES.facultyMentorship, title: '1-on-1 Doubt Clinics' },
              { img: CAMPUS_IMAGES.scienceLab, title: 'Practice & Test Hall' },
            ].map((g) => (
              <div
                key={g.title}
                className="group rounded-2xl overflow-hidden border border-slate-200 bg-white flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden flex-1">
                  <SafeImage
                    src={g.img}
                    alt={g.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <p className="px-3 py-2.5 text-[11px] font-bold text-[#0B1739] truncate">
                  {g.title}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Lead Generation Counselling Section */}
      <section id="counselling-section" className="bg-white border-t border-slate-200 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="rounded-3xl bg-[#F8FAFC] border border-slate-200 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 space-y-4">
              <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-[#2563EB]" />
              </div>
              <h2 className="font-display font-extrabold text-3xl text-[#0B1739]">
                Book a Free Academic Counselling Session
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Speak directly with our Sonipat academic mentors for stream clarity (JEE vs NEET vs Foundation), batch timings, and NEEV-TSE scholarship eligibility.
              </p>
              <div className="space-y-2 pt-3 border-t border-slate-200 text-xs text-slate-600">
                <p>
                  <strong className="text-[#0B1739]">Campus:</strong> {db.settings.address}
                </p>
                <p>
                  <strong className="text-[#0B1739]">Helpline:</strong>{' '}
                  <span className="font-mono-num">+91 83548 57000 · +91 95996 63606</span>
                </p>
                <p>
                  <strong className="text-[#0B1739]">Hours:</strong> {db.settings.hoursWeekdays} |{' '}
                  {db.settings.hoursSunday}
                </p>
              </div>
            </div>
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
              <CounsellingForm />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
