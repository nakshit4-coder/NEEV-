import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Briefcase,
  Building2,
  ClipboardCheck,
  CreditCard,
  Crown,
  GraduationCap,
  Layers,
  Package,
  RotateCcw,
  Shield,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useStore } from '../../contexts/StoreContext';
import { ROLE_HOME_ROUTE } from '../../data/demoAccounts';
import { UserRole } from '../../types';

const ROLE_ICONS: Record<UserRole, React.ReactNode> = {
  owner: <Crown className="w-5 h-5 text-[#F5B942]" />,
  super_admin: <Shield className="w-5 h-5 text-rose-600" />,
  institute_admin: <Briefcase className="w-5 h-5 text-[#0B1739]" />,
  branch_manager: <Building2 className="w-5 h-5 text-indigo-600" />,
  academic_coordinator: <Layers className="w-5 h-5 text-violet-600" />,
  faculty: <BookOpen className="w-5 h-5 text-indigo-600" />,
  student: <GraduationCap className="w-5 h-5 text-[#2563EB]" />,
  parent: <Users className="w-5 h-5 text-emerald-600" />,
  accountant: <CreditCard className="w-5 h-5 text-amber-600" />,
  hr_manager: <Users className="w-5 h-5 text-teal-600" />,
  counsellor: <UserCheck className="w-5 h-5 text-sky-600" />,
  receptionist: <ClipboardCheck className="w-5 h-5 text-cyan-600" />,
  inventory_manager: <Package className="w-5 h-5 text-orange-600" />,
  librarian: <BookMarked className="w-5 h-5 text-emerald-700" />,
  employee: <Briefcase className="w-5 h-5 text-slate-600" />,
};

const TOUR_STEPS = [
  {
    title: '00. Managing Director Enterprise ERP',
    desc: 'Full 21-module command centre: double-entry General Ledger, Trial Balance, P&L, Balance Sheet, HR Payroll, Procurement, Inventory, and BI Analytics.',
    role: 'owner' as UserRole,
  },
  {
    title: '01. Public Admission Website',
    desc: 'Parents discover JEE, NEET & Foundation programs, calculate scholarships, and submit counselling enquiries that flow directly into the Admission CRM.',
    route: '/',
  },
  {
    title: '02. Student Learning & CBT Exam Engine',
    desc: 'Students attend classroom batches, download DPPs, submit assignments, ask doubts, and attempt timed JEE/NEET mock tests with instant accuracy calculation.',
    role: 'student' as UserRole,
  },
  {
    title: '03. Parent Monitoring & Fee Payments',
    desc: 'Parents switch between linked children, review attendance and test marks, book PTMs, and pay installments via simulated Razorpay checkout.',
    role: 'parent' as UserRole,
  },
  {
    title: '04. Faculty Workspace',
    desc: 'Teachers mark batch attendance (syncing live to student & parent dashboards), publish assignments, grade submissions, build exams, and resolve doubts.',
    role: 'faculty' as UserRole,
  },
  {
    title: '05. Institute Admin ERP & CMS',
    desc: 'Center directors manage 120 students, 15 batches, timetable conflict detection, course publishing (reflecting on public website), and announcements.',
    role: 'institute_admin' as UserRole,
  },
  {
    title: '06. Accountant & Fee Ledger',
    desc: 'Finance officers record Cash/UPI/Bank payments, verify pending transactions, export CSV reports, and print GST-ready receipts.',
    role: 'accountant' as UserRole,
  },
  {
    title: '07. Admission Counsellor CRM',
    desc: 'Counsellors manage public enquiries across a 7-stage Kanban & table pipeline, log call notes, and schedule follow-up reminders.',
    role: 'counsellor' as UserRole,
  },
];

export const ExploreDemoPage: React.FC = () => {
  const { demoAccounts, loginAsRole } = useAuth();
  const { resetAllDemoData } = useStore();
  const navigate = useNavigate();
  const [activeTour, setActiveTour] = useState(0);

  const launchRole = (role: UserRole) => {
    loginAsRole(role);
    navigate(ROLE_HOME_ROUTE[role]);
  };

  return (
    <div>
      <section className="bg-[#0B1739] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#F5B942]">
              <Sparkles className="w-3.5 h-3.5" />
              Enterprise ERP & Stakeholder Demo · Zero Credentials Required
            </p>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl">
              Explore All 15 Role Portals & Integrated ERP
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Launch any stakeholder portal or the Owner/Director 21-module ERP with 1 click. All double-entry ledgers, payroll, inventory, attendance, and admissions persist locally in your browser.
            </p>
          </div>
          <button
            onClick={resetAllDemoData}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white shrink-0 self-start lg:self-end transition-colors"
          >
            <RotateCcw className="w-4 h-4 text-[#F5B942]" />
            Reset All Demo Data
          </button>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        {/* Portal & ERP Role Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {demoAccounts.map((acc) => (
            <div
              key={acc.id}
              className="rounded-2xl bg-white border border-slate-200 p-6 flex flex-col justify-between hover:border-[#2563EB] transition-colors"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center">
                    {ROLE_ICONS[acc.role]}
                  </div>
                  <span className="text-[11px] font-semibold text-slate-400">
                    {ROLE_HOME_ROUTE[acc.role].startsWith('/erp') ? 'Enterprise ERP' : 'Classic Portal'}
                  </span>
                </div>
                <h2 className="font-display font-bold text-lg text-[#0B1739] mt-4">
                  {acc.roleLabel}
                </h2>
                <p className="text-xs font-semibold text-[#2563EB] mt-0.5">{acc.name}</p>
                <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">{acc.description}</p>
              </div>

              <button
                onClick={() => launchRole(acc.role)}
                className="mt-5 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#0B1739] hover:bg-[#162961] text-white text-xs font-semibold transition-colors"
              >
                Launch {acc.roleLabel}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        {/* Guided Presentation Walkthrough */}
        <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 space-y-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#2563EB]">
              End-to-End Platform Script
            </p>
            <h2 className="font-display font-bold text-xl text-[#0B1739] mt-1">
              Guided Client Meeting Walkthrough
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Follow these 7 interactive steps to demonstrate complete institute operations in under 5 minutes.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-2">
              {TOUR_STEPS.map((step, i) => (
                <button
                  key={step.title}
                  onClick={() => setActiveTour(i)}
                  className={`w-full text-left px-4 py-3 rounded-xl text-xs font-semibold transition-colors ${
                    activeTour === i
                      ? 'bg-[#0B1739] text-white'
                      : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200/70'
                  }`}
                >
                  {step.title}
                </button>
              ))}
            </div>

            <div className="lg:col-span-7 rounded-2xl bg-[#F8FAFC] border border-slate-200 p-6 flex flex-col justify-between">
              <div className="space-y-3">
                <p className="font-mono-num text-xs font-bold text-[#2563EB]">
                  STEP {activeTour + 1} OF 7
                </p>
                <h3 className="font-display font-bold text-2xl text-[#0B1739]">
                  {TOUR_STEPS[activeTour].title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {TOUR_STEPS[activeTour].desc}
                </p>
              </div>
              <div className="pt-6 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => {
                    const s = TOUR_STEPS[activeTour];
                    if (s.role) launchRole(s.role);
                    else if (s.route) navigate(s.route);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold"
                >
                  Open This Screen Now
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                {activeTour < TOUR_STEPS.length - 1 && (
                  <button
                    onClick={() => setActiveTour((v) => v + 1)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Next Step →
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
