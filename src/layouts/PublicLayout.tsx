import React, { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  ChevronDown,
  Menu,
  X,
  Phone,
  MapPin,
  Clock,
  ArrowRight,
  MessageCircle,
  Search,
  Sparkles,
  Award,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { useStore } from '../contexts/StoreContext';
import { useAuth } from '../contexts/AuthContext';
import { ROLE_HOME_ROUTE } from '../data/demoAccounts';
import { CourseCategory } from '../types';

interface Props {
  onOpenSearch: () => void;
}

const MEGA_CATEGORIES: { category: CourseCategory; subtitle: string }[] = [
  { category: 'IIT-JEE', subtitle: 'Class 11, 12 Main & Advanced' },
  { category: 'NEET UG', subtitle: 'Medical UG NCERT Mastery' },
  { category: 'Foundation', subtitle: 'Classes 6–10, NTSE & Olympiads' },
  { category: 'Dropper Batches', subtitle: '1-Year Intensive Repeater Batches' },
  { category: 'School Academics', subtitle: 'Classes 11–12 Boards + CUET' },
  { category: 'Other Entrance Exams', subtitle: 'IPMAT, CLAT Law & CA Foundation' },
];

export const PublicLayout: React.FC<Props> = ({ onOpenSearch }) => {
  const { db } = useStore();
  const { user } = useAuth();
  const location = useLocation();
  const [megaOpen, setMegaOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bannerVisible, setBannerVisible] = useState(true);

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const navLinkClass = (path: string) =>
    `relative py-5 whitespace-nowrap shrink-0 transition-colors hover:text-[#0B1739] ${
      isActive(path)
        ? 'text-[#0B1739] font-semibold after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-[#2563EB]'
        : 'text-slate-600'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900 overflow-x-clip w-full max-w-full">
      {/* Top Announcement Bar */}
      {bannerVisible && (
        <div className="bg-[#0B1739] text-white text-xs py-2 px-4 border-b border-slate-800/80 no-print">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[#F5B942] font-bold tracking-wide uppercase text-[11px] shrink-0">
                NEEV Notice
              </span>
              <span className="text-slate-600 shrink-0">|</span>
              <p className="truncate text-slate-200">{db.settings.topBannerText}</p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <Link
                to={db.settings.topBannerCtaLink}
                className="font-semibold text-[#F5B942] hover:text-amber-300 whitespace-nowrap transition-colors"
              >
                {db.settings.topBannerCtaLabel} →
              </Link>
              <button
                onClick={() => setBannerVisible(false)}
                aria-label="Dismiss announcement"
                className="text-slate-400 hover:text-white p-0.5 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sticky Main Header (3-Zone Architectural Bar) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 no-print">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <Link to="/" className="min-w-0 shrink" onClick={() => setMobileMenuOpen(false)}>
            <BrandMark variant="dark" size="md" />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-5 xl:gap-6 text-[13px] font-medium">
            <Link to="/" className={navLinkClass('/')}>
              Home
            </Link>

            {/* Courses Mega Menu Trigger */}
            <div
              className="relative"
              onMouseEnter={() => setMegaOpen(true)}
              onMouseLeave={() => setMegaOpen(false)}
            >
              <Link
                to="/courses"
                className={`inline-flex items-center gap-1 ${navLinkClass('/courses')}`}
              >
                Courses
                <ChevronDown className="w-3.5 h-3.5 opacity-70" />
              </Link>

              {megaOpen && (
                <div className="absolute left-1/2 -translate-x-1/2 top-full w-[760px] bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden z-50 grid grid-cols-12">
                  <div className="col-span-8 p-5 grid grid-cols-2 gap-3">
                    {MEGA_CATEGORIES.map((cat) => {
                      const catCourses = db.courses.filter(
                        (c) => c.published && c.category === cat.category
                      );
                      return (
                        <div
                          key={cat.category}
                          className="p-3 rounded-xl border border-transparent hover:border-slate-200 hover:bg-slate-50/80 transition-colors"
                        >
                          <Link
                            to={`/courses?category=${encodeURIComponent(cat.category)}`}
                            onClick={() => setMegaOpen(false)}
                            className="block font-display font-bold text-sm text-[#0B1739] hover:text-[#2563EB]"
                          >
                            {cat.category}
                          </Link>
                          <p className="text-[11px] text-slate-500 mt-0.5">{cat.subtitle}</p>
                          <div className="mt-2 space-y-1">
                            {catCourses.slice(0, 2).map((course) => (
                              <Link
                                key={course.id}
                                to={`/courses/${course.slug}`}
                                onClick={() => setMegaOpen(false)}
                                className="block text-xs text-slate-600 hover:text-[#2563EB] truncate"
                              >
                                → {course.title}
                              </Link>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Mega Menu Right Spotlight */}
                  <div className="col-span-4 bg-[#0B1739] text-white p-5 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#F5B942]">
                        <Award className="w-3.5 h-3.5" />
                        <span>Scholarship Track</span>
                      </div>
                      <p className="font-display font-bold text-base leading-snug">
                        Up to {db.scholarshipConfig.maxScholarshipPercent}% Tuition Waiver via NEEV-TSE
                      </p>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        Offline classroom coaching in Sector-14, Sonipat with integrated parent & student portals.
                      </p>
                    </div>
                    <div className="space-y-2 pt-4">
                      <Link
                        to="/courses"
                        onClick={() => setMegaOpen(false)}
                        className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-[#2563EB] hover:bg-blue-600 text-xs font-semibold text-white transition-colors"
                      >
                        All {db.courses.filter((c) => c.published).length} Courses
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      <Link
                        to="/scholarships"
                        onClick={() => setMegaOpen(false)}
                        className="w-full block text-center py-2 px-3 rounded-lg border border-slate-700 hover:bg-slate-800 text-xs font-medium text-slate-200 transition-colors"
                      >
                        Apply for NEEV-TSE
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Link to="/results" className={navLinkClass('/results')}>
              Results
            </Link>
            <Link to="/faculty" className={navLinkClass('/faculty')}>
              Faculty
            </Link>
            <Link to="/scholarships" className={navLinkClass('/scholarships')}>
              Scholarships
            </Link>
            <Link to="/test-series" className={navLinkClass('/test-series')}>
              Test Series
            </Link>
            <Link to="/study-resources" className={navLinkClass('/study-resources')}>
              Resources
            </Link>

            <div
              className="relative"
              onMouseEnter={() => setMoreOpen(true)}
              onMouseLeave={() => setMoreOpen(false)}
            >
              <button
                type="button"
                className="inline-flex items-center gap-1 py-5 whitespace-nowrap shrink-0 text-slate-600 hover:text-[#0B1739] transition-colors"
              >
                Institute
                <ChevronDown className="w-3.5 h-3.5 opacity-70" />
              </button>
              {moreOpen && (
                <div className="absolute right-0 top-full w-56 bg-white border border-slate-200 rounded-xl shadow-xl p-2 z-50">
                  {[
                    { label: 'About NEEV Sonipat', to: '/about' },
                    { label: 'Contact & Campus Map', to: '/contact' },
                    { label: 'Notices & Announcements', to: '/announcements' },
                    { label: 'Academic Strategy Blog', to: '/blog' },
                    { label: 'FAQs', to: '/faqs' },
                    { label: 'Track Admission Status', to: '/admission-status' },
                  ].map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMoreOpen(false)}
                      className="block px-3 py-2 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#0B1739]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Right Action Zone */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onOpenSearch}
              aria-label="Global search"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-[#0B1739] hover:border-slate-300 text-xs transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden xl:inline text-[11px] font-mono-num text-slate-400">⌘K</span>
            </button>
            <Link
              to="/explore-demo"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-amber-300/90 bg-amber-50 text-[#0B1739] text-xs font-semibold hover:bg-amber-100 transition-colors whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>7-Portal Demo</span>
            </Link>
            {user ? (
              <Link
                to={ROLE_HOME_ROUTE[user.role]}
                className="px-3 sm:px-3.5 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-semibold hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 max-w-[140px] sm:max-w-none truncate"
              >
                <span className="sm:hidden">Open Portal</span>
                <span className="hidden sm:inline">Open {user.roleLabel} Portal</span>
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden md:inline-flex px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
                >
                  Login
                </Link>
                <Link
                  to="/apply"
                  className="px-4 py-2 rounded-lg bg-[#0B1739] text-white text-xs font-semibold hover:bg-[#15285c] transition-colors whitespace-nowrap shrink-0"
                >
                  Apply Now
                </Link>
              </>
            )}

            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3 max-h-[80vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Home', to: '/' },
                { label: 'Courses', to: '/courses' },
                { label: 'Results', to: '/results' },
                { label: 'Faculty', to: '/faculty' },
                { label: 'Scholarships', to: '/scholarships' },
                { label: 'Test Series', to: '/test-series' },
                { label: 'Study Resources', to: '/study-resources' },
                { label: 'About Us', to: '/about' },
                { label: 'Contact Us', to: '/contact' },
                { label: '7-Portal Demo', to: '/explore-demo' },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-lg bg-slate-50 border border-slate-200/70 text-sm font-medium text-slate-800 hover:bg-slate-100"
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <div className="pt-2 border-t border-slate-200 flex items-center gap-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-slate-800"
              >
                Portal Login
              </Link>
              <Link
                to="/apply"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center py-2.5 rounded-lg bg-[#0B1739] text-white text-sm font-semibold"
              >
                Apply Now
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 min-w-0 w-full">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-[#0B1739] text-slate-300 border-t border-slate-800 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-4">
            <BrandMark variant="light" size="md" showTagline />
            <p className="text-xs text-slate-300 leading-relaxed max-w-sm">
              Offline classroom coaching institute in Sector-14, Sonipat combining disciplined concept teaching with live digital testing, attendance monitoring, and parent-mentor reporting.
            </p>
            <div className="space-y-2.5 text-xs pt-1">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#F5B942] shrink-0 mt-0.5" />
                <span>{db.settings.address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#F5B942] shrink-0" />
                <span className="font-mono-num">
                  <a href="tel:+918354857000" className="hover:text-white">+91 83548 57000</a>
                  {' · '}
                  <a href="tel:+919599663606" className="hover:text-white">+91 95996 63606</a>
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#F5B942] shrink-0 mt-0.5" />
                <div>
                  <p>{db.settings.hoursWeekdays}</p>
                  <p>{db.settings.hoursSunday}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-display font-bold text-white text-sm mb-3.5">Academic Programs</h3>
            <ul className="space-y-2 text-xs">
              {db.courses.slice(0, 6).map((c) => (
                <li key={c.id}>
                  <Link to={`/courses/${c.slug}`} className="hover:text-white transition-colors">
                    {c.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-display font-bold text-white text-sm mb-3.5">Quick Links</h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/explore-demo" className="text-[#F5B942] font-semibold hover:underline">
                  7-Portal Live Demo
                </Link>
              </li>
              <li><Link to="/scholarships" className="hover:text-white">NEEV-TSE Scholarship</Link></li>
              <li><Link to="/test-series" className="hover:text-white">Online & OMR Tests</Link></li>
              <li><Link to="/study-resources" className="hover:text-white">Study Resources</Link></li>
              <li><Link to="/admission-status" className="hover:text-white">Admission Tracker</Link></li>
              <li><Link to="/announcements" className="hover:text-white">Notices & Circulars</Link></li>
              <li><Link to="/blog" className="hover:text-white">Academic Blog</Link></li>
              <li><Link to="/faqs" className="hover:text-white">FAQs</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-display font-bold text-white text-sm mb-3.5">Policies & Demo Notice</h3>
            <ul className="space-y-2 text-xs">
              <li><Link to="/privacy-policy" className="hover:text-white">Privacy Policy (Draft)</Link></li>
              <li><Link to="/terms-and-conditions" className="hover:text-white">Terms & Conditions (Draft)</Link></li>
              <li><Link to="/refund-policy" className="hover:text-white">Refund Policy (Draft)</Link></li>
            </ul>
            <div className="mt-4 p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 text-[11px] text-slate-400 leading-relaxed">
              Demonstration Platform: Course fees, schedules, illustrative results, and sample faculty profiles are configurable local demo records.
            </div>
            <Link
              to="/apply"
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#2563EB] text-white text-xs font-semibold hover:bg-blue-600 transition-colors"
            >
              Start Admission Application
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="border-t border-slate-800 py-4 px-4 sm:px-6 text-xs text-slate-400">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <p>© {new Date().getFullYear()} NEEV The Foundation, Sonipat. All rights reserved.</p>
            <p>JEE Coaching in Sonipat · NEET Coaching in Sonipat · Foundation Classes 6–10</p>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Enquiry & Mobile Click-to-Call */}
      <div className="fixed bottom-5 right-5 z-40 flex flex-col gap-2.5 no-print">
        <a
          href="tel:+918354857000"
          aria-label="Call NEEV Admissions"
          className="md:hidden inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#0B1739] text-white shadow-lg border border-slate-700"
        >
          <Phone className="w-5 h-5" />
        </a>
        <Link
          to="/contact#counselling-form"
          aria-label="WhatsApp or Counselling Enquiry"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-lg transition-transform hover:-translate-y-0.5"
        >
          <MessageCircle className="w-4 h-4" />
          <span className="hidden sm:inline">WhatsApp / Enquire</span>
        </Link>
      </div>
    </div>
  );
};
