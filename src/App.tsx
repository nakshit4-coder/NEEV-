import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './contexts/AuthContext';
import { StoreProvider } from './contexts/StoreContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastContainer } from './components/ToastContainer';
import { CommandPalette } from './components/CommandPalette';
import { AIAssistantDrawer } from './components/AIAssistantDrawer';
import { PublicLayout } from './layouts/PublicLayout';

// Lazy-loaded pages & portals for route-level code splitting
const HomePage = lazy(() => import('./pages/public/HomePage').then((m) => ({ default: m.HomePage })));
const CoursesPage = lazy(() => import('./pages/public/CoursesPage').then((m) => ({ default: m.CoursesPage })));
const CourseDetailPage = lazy(() => import('./pages/public/CourseDetailPage').then((m) => ({ default: m.CourseDetailPage })));
const ResultsPage = lazy(() => import('./pages/public/ResultsPage').then((m) => ({ default: m.ResultsPage })));
const FacultyPage = lazy(() => import('./pages/public/FacultyPage').then((m) => ({ default: m.FacultyPage })));
const ScholarshipPage = lazy(() => import('./pages/public/ScholarshipPage').then((m) => ({ default: m.ScholarshipPage })));
const TestSeriesPage = lazy(() => import('./pages/public/TestSeriesPage').then((m) => ({ default: m.TestSeriesPage })));
const StudyResourcesPage = lazy(() => import('./pages/public/StudyResourcesPage').then((m) => ({ default: m.StudyResourcesPage })));
const AboutPage = lazy(() => import('./pages/public/PublicMiscPages').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import('./pages/public/PublicMiscPages').then((m) => ({ default: m.ContactPage })));
const ApplyAdmissionPage = lazy(() => import('./pages/public/PublicMiscPages').then((m) => ({ default: m.ApplyAdmissionPage })));
const AdmissionStatusPage = lazy(() => import('./pages/public/PublicMiscPages').then((m) => ({ default: m.AdmissionStatusPage })));
const AnnouncementsPage = lazy(() => import('./pages/public/PublicMiscPages').then((m) => ({ default: m.AnnouncementsPage })));
const FAQsPage = lazy(() => import('./pages/public/PublicMiscPages').then((m) => ({ default: m.FAQsPage })));
const BlogListPage = lazy(() => import('./pages/public/PublicMiscPages').then((m) => ({ default: m.BlogListPage })));
const BlogDetailPage = lazy(() => import('./pages/public/PublicMiscPages').then((m) => ({ default: m.BlogDetailPage })));
const DraftPolicyPage = lazy(() => import('./pages/public/PublicMiscPages').then((m) => ({ default: m.DraftPolicyPage })));
const NotFoundPage = lazy(() => import('./pages/public/PublicMiscPages').then((m) => ({ default: m.NotFoundPage })));

const ExploreDemoPage = lazy(() => import('./pages/auth/ExploreDemoPage').then((m) => ({ default: m.ExploreDemoPage })));
const LoginPage = lazy(() => import('./pages/auth/LoginPage').then((m) => ({ default: m.LoginPage })));

const StudentPortal = lazy(() => import('./portals/student/StudentPortal').then((m) => ({ default: m.StudentPortal })));
const ParentPortal = lazy(() => import('./portals/parent/ParentPortal').then((m) => ({ default: m.ParentPortal })));
const FacultyPortal = lazy(() => import('./portals/faculty/FacultyPortal').then((m) => ({ default: m.FacultyPortal })));
const AdminPortal = lazy(() => import('./portals/admin/AdminPortal').then((m) => ({ default: m.AdminPortal })));
const AccountantPortal = lazy(() => import('./portals/accountant/AccountantPortal').then((m) => ({ default: m.AccountantPortal })));
const CounsellorPortal = lazy(() => import('./portals/counsellor/CounsellorPortal').then((m) => ({ default: m.CounsellorPortal })));
const SuperAdminPortal = lazy(() => import('./portals/superadmin/SuperAdminPortal').then((m) => ({ default: m.SuperAdminPortal })));
const ErpWorkspace = lazy(() => import('./portals/erp/ErpWorkspace').then((m) => ({ default: m.ErpWorkspace })));

const queryClient = new QueryClient();

const PAGE_TITLES: Record<string, string> = {
  '/': 'NEEV The Foundation – JEE, NEET & Foundation Coaching in Sonipat',
  '/courses': 'Courses & Batches | NEEV The Foundation Sonipat',
  '/results': 'Results Showcase (Demo) | NEEV The Foundation',
  '/faculty': 'Faculty Mentors | NEEV The Foundation',
  '/scholarships': 'NEEV Talent Search Exam (NTSE-NEEV) | Scholarships up to 100%',
  '/test-series': 'All-India Pattern Test Series | NEEV The Foundation',
  '/study-resources': 'Free Study Resources & PYQs | NEEV The Foundation',
  '/about': 'About Us | NEEV The Foundation Sonipat',
  '/contact': 'Contact & Sector-14 Sonipat Campus | NEEV The Foundation',
  '/apply': 'Apply for Admission | NEEV The Foundation',
  '/explore-demo': 'Explore All Portals & Enterprise ERP | NEEV The Foundation',
  '/login': 'Portal Sign In | NEEV The Foundation',
  '/erp': 'Enterprise Integrated ERP | NEEV The Foundation',
};

const RouteMetadataUpdater: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = PAGE_TITLES[pathname] || 'NEEV The Foundation – Digital Coaching Platform';
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const LoadingSkeleton: React.FC = () => (
  <div className="max-w-7xl mx-auto px-6 py-16 space-y-6 animate-pulse">
    <div className="h-8 w-64 bg-slate-200 dark:bg-slate-800 rounded-lg" />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="h-48 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
      <div className="h-48 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
      <div className="h-48 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
    </div>
  </div>
);

export default function App() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <StoreProvider>
            <BrowserRouter>
              <RouteMetadataUpdater />
              <Suspense fallback={<LoadingSkeleton />}>
                <Routes>
                  {/* Public Website Routes */}
                  <Route element={<PublicLayout onOpenSearch={() => setSearchOpen(true)} />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/courses" element={<CoursesPage />} />
                    <Route path="/courses/:slug" element={<CourseDetailPage />} />
                    <Route path="/results" element={<ResultsPage />} />
                    <Route path="/faculty" element={<FacultyPage />} />
                    <Route path="/scholarships" element={<ScholarshipPage />} />
                    <Route path="/test-series" element={<TestSeriesPage />} />
                    <Route path="/study-resources" element={<StudyResourcesPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/apply" element={<ApplyAdmissionPage />} />
                    <Route path="/admission-status" element={<AdmissionStatusPage />} />
                    <Route path="/announcements" element={<AnnouncementsPage />} />
                    <Route path="/faqs" element={<FAQsPage />} />
                    <Route path="/blog" element={<BlogListPage />} />
                    <Route path="/blog/:slug" element={<BlogDetailPage />} />
                    <Route path="/privacy-policy" element={<DraftPolicyPage title="Privacy Policy (Draft)" />} />
                    <Route path="/terms-and-conditions" element={<DraftPolicyPage title="Terms & Conditions (Draft)" />} />
                    <Route path="/refund-policy" element={<DraftPolicyPage title="Fee Refund Policy (Draft)" />} />
                    <Route path="/explore-demo" element={<ExploreDemoPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Route>

                  {/* 7 Role-Based Portals */}
                  <Route path="/portal/student/*" element={<StudentPortal onOpenSearch={() => setSearchOpen(true)} onOpenAI={() => setAiOpen(true)} />} />
                  <Route path="/portal/parent/*" element={<ParentPortal onOpenSearch={() => setSearchOpen(true)} onOpenAI={() => setAiOpen(true)} />} />
                  <Route path="/portal/faculty/*" element={<FacultyPortal onOpenSearch={() => setSearchOpen(true)} onOpenAI={() => setAiOpen(true)} />} />
                  <Route path="/portal/admin/*" element={<AdminPortal onOpenSearch={() => setSearchOpen(true)} onOpenAI={() => setAiOpen(true)} />} />
                  <Route path="/portal/accountant/*" element={<AccountantPortal onOpenSearch={() => setSearchOpen(true)} onOpenAI={() => setAiOpen(true)} />} />
                  <Route path="/portal/counsellor/*" element={<CounsellorPortal onOpenSearch={() => setSearchOpen(true)} onOpenAI={() => setAiOpen(true)} />} />
                  <Route path="/portal/super-admin/*" element={<SuperAdminPortal onOpenSearch={() => setSearchOpen(true)} onOpenAI={() => setAiOpen(true)} />} />

                  {/* Enterprise Integrated ERP Workspace */}
                  <Route path="/erp" element={<ErpWorkspace onOpenSearch={() => setSearchOpen(true)} onOpenAI={() => setAiOpen(true)} />} />
                  <Route path="/erp/:module" element={<ErpWorkspace onOpenSearch={() => setSearchOpen(true)} onOpenAI={() => setAiOpen(true)} />} />
                </Routes>
              </Suspense>

              <CommandPalette isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
              <AIAssistantDrawer isOpen={aiOpen} onClose={() => setAiOpen(false)} />
              <ToastContainer />
            </BrowserRouter>
          </StoreProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
