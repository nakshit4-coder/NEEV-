import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  Award,
  BarChart3,
  Bell,
  BookMarked,
  BookOpen,
  Bot,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  CreditCard,
  FileText,
  FolderArchive,
  Globe,
  GraduationCap,
  Landmark,
  Layers,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  Moon,
  Package,
  Plus,
  RotateCcw,
  Search,
  Settings,
  ShieldAlert,
  ShoppingCart,
  Sun,
  UserCheck,
  Users,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../contexts/StoreContext';
import { DEMO_ACCOUNTS, ROLE_HOME_ROUTE } from '../data/demoAccounts';
import { ALL_ERP_MODULES, canAccessErpWorkspace, getAccessibleErpModules, hasErpPermission } from '../services/rbac';
import { ErpModuleKey, UserRole } from '../types';
import { formatDateIN, todayISO } from '../utils/format';

const MODULE_ICONS: Record<ErpModuleKey, React.ReactNode> = {
  executive: <LayoutDashboard className="w-4 h-4" />,
  admissions: <UserCheck className="w-4 h-4" />,
  students: <GraduationCap className="w-4 h-4" />,
  academics: <BookOpen className="w-4 h-4" />,
  examinations: <Award className="w-4 h-4" />,
  finance: <Landmark className="w-4 h-4" />,
  hr: <Users className="w-4 h-4" />,
  payroll: <Wallet className="w-4 h-4" />,
  procurement: <ShoppingCart className="w-4 h-4" />,
  inventory: <Package className="w-4 h-4" />,
  assets: <Wrench className="w-4 h-4" />,
  library: <BookMarked className="w-4 h-4" />,
  front_office: <ClipboardCheck className="w-4 h-4" />,
  communication: <MessageSquare className="w-4 h-4" />,
  marketing: <Megaphone className="w-4 h-4" />,
  documents: <FolderArchive className="w-4 h-4" />,
  approvals: <CheckCircle2 className="w-4 h-4" />,
  reports: <BarChart3 className="w-4 h-4" />,
  branches: <Building2 className="w-4 h-4" />,
  admin: <Settings className="w-4 h-4" />,
  employee_self_service: <Briefcase className="w-4 h-4" />,
};

interface ErpLayoutProps {
  activeModule: ErpModuleKey;
  onSelectModule: (mod: ErpModuleKey) => void;
  branchId: string;
  onChangeBranchId: (id: string) => void;
  academicSession: string;
  onChangeAcademicSession: (label: string) => void;
  financialYearId: string;
  onChangeFinancialYearId: (id: string) => void;
  onOpenSearch: () => void;
  onOpenAI: () => void;
  children: React.ReactNode;
}

export const ErpLayout: React.FC<ErpLayoutProps> = ({
  activeModule,
  onSelectModule,
  branchId,
  onChangeBranchId,
  academicSession,
  onChangeAcademicSession,
  financialYearId,
  onChangeFinancialYearId,
  onOpenSearch,
  onOpenAI,
  children,
}) => {
  const { user, isDemoMode, darkMode, toggleDarkMode, loginAsRole, logout } = useAuth();
  const { db, markNotificationRead, resetAllDemoData, toggleErpTask, addErpTask } = useStore();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [taskOpen, setTaskOpen] = useState(false);
  const [roleSwitcherOpen, setRoleSwitcherOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const accessibleModuleKeys = useMemo(() => {
    if (!user) return [] as ErpModuleKey[];
    return getAccessibleErpModules(db.permissions, user.role);
  }, [db.permissions, user]);

  const groupedModules = useMemo(() => {
    const allowedSet = new Set(accessibleModuleKeys);
    return ALL_ERP_MODULES.filter((m) => allowedSet.has(m.key)).reduce<
      Record<string, typeof ALL_ERP_MODULES>
    >((acc, mod) => {
      if (!acc[mod.group]) acc[mod.group] = [];
      acc[mod.group].push(mod);
      return acc;
    }, {});
  }, [accessibleModuleKeys]);

  // Guard: non-ERP roles (e.g., student/parent) get explicit role-switch prompt
  if (!user || !canAccessErpWorkspace(user.role)) {
    const ownerAcc = DEMO_ACCOUNTS.find((a) => a.role === 'owner')!;
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-slate-950 p-6">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-center shadow-sm space-y-4">
          <ShieldAlert className="w-10 h-10 text-amber-500 mx-auto" />
          <h1 className="font-display text-xl font-bold text-[#0B1739] dark:text-white">
            Enterprise ERP Access
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {user
              ? `Signed in as ${user.roleLabel} (${user.name}). Switch to Owner / Managing Director or an authorized staff role to access the integrated ERP workspace.`
              : 'Sign in with an executive or staff demo account to enter the NEEV Enterprise ERP.'}
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button
              onClick={() => loginAsRole('owner')}
              className="flex-1 py-2.5 px-4 rounded-lg bg-[#0B1739] hover:bg-[#162961] text-white text-sm font-semibold transition-colors"
            >
              Enter as {ownerAcc.roleLabel}
            </button>
            <Link
              to="/explore-demo"
              className="flex-1 py-2.5 px-4 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              All Demo Portals
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const roleNotifications = db.notifications.filter((n) => n.roleTargets.includes(user.role));
  const unreadCount = roleNotifications.filter((n) => !n.read).length;

  const pendingApprovalsCount = db.approvals.filter((a) => a.status === 'Pending').length;
  const pendingTasks = db.tasks.filter((t) => !t.completed);
  const activeModMeta = ALL_ERP_MODULES.find((m) => m.key === activeModule) || ALL_ERP_MODULES[0];

  const handleAddQuickTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    addErpTask({
      title: newTaskTitle.trim(),
      module: activeModule,
      assignedToRole: user.role,
      assignedToName: user.name,
      dueDate: todayISO(),
      priority: 'Medium',
    });
    setNewTaskTitle('');
  };

  const classicRouteForRole = ROLE_HOME_ROUTE[user.role as UserRole];
  const hasClassicPortal = classicRouteForRole && classicRouteForRole.startsWith('/portal/');

  const SidebarContent = (
    <div className="flex flex-col h-full">
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
        {!collapsed ? (
          <Link to="/" className="min-w-0 flex items-center gap-2">
            <BrandMark variant={darkMode ? 'light' : 'dark'} size="sm" />
          </Link>
        ) : (
          <Link to="/" className="mx-auto font-display font-extrabold text-lg text-[#0B1739] dark:text-white">
            N
          </Link>
        )}
        <button
          onClick={() => setCollapsed((c) => !c)}
          aria-label="Toggle ERP sidebar"
          className="hidden lg:inline-flex p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {!collapsed && (
        <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/50 flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#0B1739] dark:text-slate-200 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#2563EB]" />
            Enterprise ERP
          </span>
          <span className="text-[10px] font-mono-num font-semibold px-1.5 py-0.5 rounded bg-[#2563EB]/10 text-[#2563EB] dark:text-blue-400">
            v2.0
          </span>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {Object.entries(groupedModules).map(([groupName, mods]) => (
          <div key={groupName}>
            {!collapsed && (
              <p className="px-2.5 mb-1.5 text-[10px] font-bold tracking-[0.12em] text-slate-400 dark:text-slate-500 uppercase">
                {groupName}
              </p>
            )}
            <div className="space-y-0.5">
              {mods.map((mod) => {
                const active = activeModule === mod.key;
                const badgeCount =
                  mod.key === 'approvals' && pendingApprovalsCount > 0 ? pendingApprovalsCount : 0;
                return (
                  <button
                    key={mod.key}
                    onClick={() => {
                      onSelectModule(mod.key);
                      setMobileDrawerOpen(false);
                    }}
                    title={collapsed ? mod.label : undefined}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                      active
                        ? 'bg-[#0B1739] text-white dark:bg-[#2563EB] font-semibold'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className={`shrink-0 ${active ? 'text-[#F5B942] dark:text-white' : ''}`}>
                        {MODULE_ICONS[mod.key]}
                      </span>
                      {!collapsed && <span className="truncate">{mod.label}</span>}
                    </span>
                    {!collapsed && badgeCount > 0 && (
                      <span
                        className={`text-[10px] font-mono-num font-bold px-1.5 py-0.5 rounded ${
                          active
                            ? 'bg-white/20 text-white'
                            : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        {badgeCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-1.5 shrink-0">
        {hasClassicPortal && !collapsed && (
          <Link
            to={classicRouteForRole}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <Activity className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Role Portal View</span>
          </Link>
        )}
        <Link
          to="/"
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <Globe className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Public Website</span>}
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-x-clip w-full max-w-full">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-all duration-200 shrink-0 no-print ${
          collapsed ? 'w-[68px]' : 'w-64'
        }`}
      >
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setMobileDrawerOpen(false)} />
          <aside className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full z-10 flex flex-col">
            <button
              onClick={() => setMobileDrawerOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-slate-500"
              aria-label="Close ERP sidebar"
            >
              <X className="w-5 h-5" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 max-w-full">
        {/* Global Enterprise Header */}
        <header className="min-h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-3 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 sm:gap-3 sticky top-0 z-30 no-print">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
              aria-label="Open ERP menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 min-w-0">
                <span className="truncate hidden sm:inline">{activeModMeta.group}</span>
                <span className="hidden sm:inline">/</span>
                <span className="font-semibold text-[#0B1739] dark:text-white truncate max-w-[160px] sm:max-w-none">
                  {activeModMeta.label}
                </span>
              </div>
            </div>
          </div>

          {/* Context Selectors: Branch, Session, Financial Year */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 max-w-full">
            <div className="flex items-center gap-1.5 min-w-0">
              <Building2 className="w-3.5 h-3.5 text-slate-400 hidden xl:block" />
              <select
                aria-label="Select Branch"
                value={branchId}
                onChange={(e) => onChangeBranchId(e.target.value)}
                className="h-8 px-2 sm:px-2.5 max-w-[140px] sm:max-w-none truncate rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#2563EB]"
              >
                <option value="all">All Branches ({db.branches.length})</option>
                {db.branches.map((br) => (
                  <option key={br.id} value={br.id}>
                    {br.name} ({br.code})
                  </option>
                ))}
              </select>
            </div>

            <div className="hidden sm:flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400 hidden xl:block" />
              <select
                aria-label="Select Academic Session"
                value={academicSession}
                onChange={(e) => onChangeAcademicSession(e.target.value)}
                className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#2563EB]"
              >
                {db.academicSessions.map((ses) => (
                  <option key={ses.id} value={ses.label}>
                    Session {ses.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="hidden md:flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-slate-400 hidden xl:block" />
              <select
                aria-label="Select Financial Year"
                value={financialYearId}
                onChange={(e) => onChangeFinancialYearId(e.target.value)}
                className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#2563EB]"
              >
                {db.financialYears.map((fy) => (
                  <option key={fy.id} value={fy.id}>
                    {fy.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={onOpenSearch}
              className="hidden sm:inline-flex items-center gap-2 h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Command</span>
              <kbd className="text-[10px] font-mono-num px-1 bg-slate-100 dark:bg-slate-800 rounded">⌘K</kbd>
            </button>

            {db.settings.featureToggles.aiAssistantEnabled && (
              <button
                onClick={onOpenAI}
                aria-label="AI Copilot"
                className="inline-flex items-center gap-1.5 h-8 px-2 sm:px-2.5 rounded-lg bg-[#2563EB]/10 text-[#2563EB] dark:text-blue-400 text-xs font-semibold hover:bg-[#2563EB]/20 transition-colors"
              >
                <Bot className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">AI Copilot</span>
              </button>
            )}

            {/* Demo Role Switcher */}
            {isDemoMode && (
              <div className="relative">
                <button
                  onClick={() => {
                    setRoleSwitcherOpen((v) => !v);
                    setNotifOpen(false);
                    setTaskOpen(false);
                    setProfileOpen(false);
                  }}
                  aria-label="Switch Demo Role"
                  className="inline-flex items-center gap-1.5 h-8 px-2 sm:px-2.5 rounded-lg border border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 text-xs font-semibold whitespace-nowrap"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">{user.roleLabel}</span>
                </button>
                {roleSwitcherOpen && (
                  <div className="fixed left-4 right-4 top-24 sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl p-2 z-50 max-h-[75vh] overflow-y-auto">
                    <p className="px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase text-slate-400">
                      Switch Demo Account ({DEMO_ACCOUNTS.length})
                    </p>
                    {DEMO_ACCOUNTS.map((acc) => (
                      <button
                        key={acc.id}
                        onClick={() => {
                          loginAsRole(acc.role);
                          setRoleSwitcherOpen(false);
                          const nextRoute = ROLE_HOME_ROUTE[acc.role];
                          if (!nextRoute.startsWith('/erp')) {
                            navigate(nextRoute);
                          } else {
                            const mods = getAccessibleErpModules(db.permissions, acc.role);
                            if (mods.length && !hasErpPermission(db.permissions, acc.role, activeModule, 'view')) {
                              onSelectModule(mods[0]);
                            }
                          }
                        }}
                        className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center justify-between ${
                          acc.role === user.role
                            ? 'bg-[#0B1739] text-white'
                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span className="font-medium truncate">{acc.roleLabel}</span>
                        <span className="opacity-70 text-[11px] truncate max-w-[110px]">{acc.name}</span>
                      </button>
                    ))}
                    <div className="border-t border-slate-100 dark:border-slate-800 mt-1.5 pt-1.5">
                      <button
                        onClick={() => {
                          resetAllDemoData();
                          setRoleSwitcherOpen(false);
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset All Demo Data
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Task Centre */}
            <div className="relative">
              <button
                onClick={() => {
                  setTaskOpen((v) => !v);
                  setNotifOpen(false);
                  setRoleSwitcherOpen(false);
                  setProfileOpen(false);
                }}
                aria-label="Task Centre"
                className="relative p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <CheckSquare className="w-4 h-4" />
                {pendingTasks.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded bg-[#2563EB] text-white text-[10px] font-mono-num font-bold flex items-center justify-center">
                    {pendingTasks.length}
                  </span>
                )}
              </button>
              {taskOpen && (
                <div className="fixed left-4 right-4 top-24 sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl p-3 z-50">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">Task Centre</span>
                    <span className="text-[11px] font-mono-num text-slate-500">{pendingTasks.length} open</span>
                  </div>
                  <form onSubmit={handleAddQuickTask} className="flex gap-1.5 mt-2">
                    <input
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      placeholder="Quick operational task..."
                      className="flex-1 h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                    />
                    <button
                      type="submit"
                      aria-label="Add task"
                      className="h-8 px-2.5 rounded-lg bg-[#0B1739] text-white text-xs font-semibold flex items-center"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </form>
                  <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 mt-2">
                    {db.tasks.slice(0, 8).map((t) => (
                      <div key={t.id} className="py-2 flex items-start gap-2.5">
                        <input
                          type="checkbox"
                          checked={t.completed}
                          onChange={() => toggleErpTask(t.id)}
                          className="mt-0.5 rounded border-slate-300"
                        />
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-xs ${
                              t.completed
                                ? 'line-through text-slate-400'
                                : 'text-slate-800 dark:text-slate-100 font-medium'
                            }`}
                          >
                            {t.title}
                          </p>
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            {t.assignedToName} · Due {formatDateIN(t.dueDate)} · {t.priority}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Notification Centre */}
            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setTaskOpen(false);
                  setRoleSwitcherOpen(false);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                className="relative p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded bg-red-600 text-white text-[10px] font-mono-num font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="fixed left-4 right-4 top-24 sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl p-3 z-50">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">Notification Centre</span>
                    <span className="text-[11px] font-mono-num text-slate-500">{unreadCount} unread</span>
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 mt-1">
                    {roleNotifications.length === 0 ? (
                      <p className="py-6 text-center text-xs text-slate-500">All caught up.</p>
                    ) : (
                      roleNotifications.slice(0, 7).map((n) => (
                        <button
                          key={n.id}
                          onClick={() => {
                            markNotificationRead(n.id);
                            setNotifOpen(false);
                          }}
                          className={`w-full text-left py-2.5 px-1.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded ${
                            !n.read ? 'font-medium' : 'opacity-70'
                          }`}
                        >
                          <p className="text-xs text-slate-900 dark:text-slate-100">{n.title}</p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                            {n.message}
                          </p>
                          <p className="text-[10px] text-slate-400 mt-1">{formatDateIN(n.createdAt)}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleDarkMode}
              aria-label="Toggle dark mode"
              className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {darkMode ? <Sun className="w-4 h-4 text-[#F5B942]" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Profile Menu */}
            <div className="relative">
              <button
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                  setTaskOpen(false);
                  setRoleSwitcherOpen(false);
                }}
                className="flex items-center gap-2 pl-1.5 pr-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <span className="w-7 h-7 rounded-lg bg-[#0B1739] dark:bg-[#2563EB] text-white text-xs font-bold flex items-center justify-center">
                  {user.avatarInitials}
                </span>
                <span className="hidden xl:block text-left leading-tight">
                  <span className="block text-xs font-semibold text-slate-900 dark:text-white">{user.name}</span>
                  <span className="block text-[10px] text-slate-500 dark:text-slate-400">{user.roleLabel}</span>
                </span>
              </button>
              {profileOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl p-1.5 z-50">
                  <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 mb-1">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">{user.name}</p>
                    <p className="text-[11px] text-slate-500">{user.roleLabel}</p>
                  </div>
                  <button
                    onClick={() => {
                      onSelectModule('employee_self_service');
                      setProfileOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Employee Self-Service
                  </button>
                  <Link
                    to="/"
                    onClick={() => setProfileOpen(false)}
                    className="block px-3 py-2 rounded-lg text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    View Public Website
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      navigate('/login');
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <main className="flex-1 p-3 sm:p-6 max-w-[1480px] w-full mx-auto min-w-0 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
};
