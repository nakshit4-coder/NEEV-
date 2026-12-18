import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Bot,
  ChevronLeft,
  ChevronRight,
  Globe,
  LogOut,
  Menu,
  Moon,
  RotateCcw,
  Search,
  ShieldAlert,
  Sun,
  UserCheck,
  X,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../contexts/StoreContext';
import { DEMO_ACCOUNTS, ROLE_HOME_ROUTE } from '../data/demoAccounts';
import { UserRole } from '../types';
import { formatDateIN } from '../utils/format';

export interface PortalNavItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  group?: string;
}

interface PortalLayoutProps {
  requiredRole: UserRole;
  portalTitle: string;
  navItems: PortalNavItem[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  onOpenSearch: () => void;
  onOpenAI: () => void;
  children: React.ReactNode;
}

export const PortalLayout: React.FC<PortalLayoutProps> = ({
  requiredRole,
  portalTitle,
  navItems,
  activeTab,
  onSelectTab,
  onOpenSearch,
  onOpenAI,
  children,
}) => {
  const { user, isDemoMode, darkMode, toggleDarkMode, loginAsRole, logout } = useAuth();
  const { db, markNotificationRead, resetAllDemoData } = useStore();
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [roleSwitcherOpen, setRoleSwitcherOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  // Role protection guard
  if (!user || user.role !== requiredRole) {
    const targetAcc = DEMO_ACCOUNTS.find((a) => a.role === requiredRole)!;
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-slate-950 p-6">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 text-center shadow-sm space-y-4">
          <ShieldAlert className="w-10 h-10 text-amber-500 mx-auto" />
          <h1 className="font-display text-xl font-bold text-[#0B1739] dark:text-white">
            {portalTitle} Access
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {user
              ? `You are currently signed in as ${user.roleLabel} (${user.name}). Switch to the ${targetAcc.roleLabel} demo account to access this workspace.`
              : `Sign in with the ${targetAcc.roleLabel} demo account to preview ${portalTitle}.`}
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button
              onClick={() => loginAsRole(requiredRole)}
              className="flex-1 py-2.5 px-4 rounded-lg bg-[#0B1739] hover:bg-[#162961] text-white text-sm font-semibold transition-colors"
            >
              Enter as {targetAcc.roleLabel}
            </button>
            <Link
              to="/explore-demo"
              className="flex-1 py-2.5 px-4 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              All 7 Portals
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const roleNotifications = db.notifications.filter((n) => n.roleTargets.includes(user.role));
  const unreadCount = roleNotifications.filter((n) => !n.read).length;

  const groupedNav = navItems.reduce<Record<string, PortalNavItem[]>>((acc, item) => {
    const grp = item.group || 'Workspace';
    if (!acc[grp]) acc[grp] = [];
    acc[grp].push(item);
    return acc;
  }, {});

  const currentTabLabel = navItems.find((i) => i.id === activeTab)?.label || 'Overview';

  const SidebarContent = (
    <div className="flex flex-col h-full">
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
        {!collapsed ? (
          <Link to="/" className="min-w-0">
            <BrandMark variant={darkMode ? 'light' : 'dark'} size="sm" />
          </Link>
        ) : (
          <Link to="/" className="mx-auto font-display font-extrabold text-lg text-[#0B1739] dark:text-white">
            N
          </Link>
        )}
        <button
          onClick={() => setCollapsed((c) => !c)}
          aria-label="Toggle sidebar"
          className="hidden lg:inline-flex p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5 space-y-5">
        {Object.entries(groupedNav).map(([groupName, items]) => (
          <div key={groupName}>
            {!collapsed && (
              <p className="px-3 mb-1.5 text-[10px] font-bold tracking-[0.12em] text-slate-400 dark:text-slate-500 uppercase">
                {groupName}
              </p>
            )}
            <div className="space-y-1">
              {items.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onSelectTab(item.id);
                      setMobileDrawerOpen(false);
                    }}
                    title={collapsed ? item.label : undefined}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-colors ${
                      active
                        ? 'bg-[#0B1739] text-white dark:bg-[#2563EB] shadow-2xs font-semibold'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                    }`}
                  >
                    <span className={`shrink-0 ${active ? 'text-[#F5B942] dark:text-white' : ''}`}>
                      {item.icon}
                    </span>
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2 shrink-0">
        {!collapsed && (
          <div className="px-3 py-2.5 rounded-xl bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/40 text-[11px] text-amber-900 dark:text-amber-200">
            <p className="font-semibold">Demo Mode Active</p>
            <p className="opacity-80 mt-0.5">Changes save locally in browser.</p>
          </div>
        )}
        {!['student', 'parent'].includes(user.role) && (
          <Link
            to="/erp"
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[#0B1739] text-white hover:bg-[#162961] transition-colors"
          >
            <UserCheck className="w-4 h-4 shrink-0 text-[#F5B942]" />
            {!collapsed && <span>Open Integrated ERP</span>}
          </Link>
        )}
        <Link
          to="/"
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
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
          collapsed ? 'w-[72px]' : 'w-64'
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
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 max-w-full">
        {/* Top Portal Header */}
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4 sticky top-0 z-30 no-print">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 min-w-0">
                <span className="truncate hidden sm:inline">{portalTitle}</span>
                <span className="hidden sm:inline">/</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">{currentTabLabel}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={onOpenSearch}
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search</span>
              <kbd className="text-[10px] font-mono-num px-1 bg-slate-100 dark:bg-slate-800 rounded">⌘K</kbd>
            </button>

            {db.settings.featureToggles.aiAssistantEnabled && (
              <button
                onClick={onOpenAI}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#2563EB]/10 text-[#2563EB] dark:text-blue-400 text-xs font-semibold hover:bg-[#2563EB]/20 transition-colors"
              >
                <Bot className="w-3.5 h-3.5" />
                <span className="hidden md:inline">AI Mentor</span>
              </button>
            )}

            {/* Demo Role Switcher */}
            {isDemoMode && (
              <div className="relative">
                <button
                  onClick={() => {
                    setRoleSwitcherOpen((v) => !v);
                    setNotifOpen(false);
                    setProfileOpen(false);
                  }}
                  aria-label="Switch demo role"
                  className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg border border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 text-xs font-semibold whitespace-nowrap"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Demo: {user.roleLabel}</span>
                </button>
                {roleSwitcherOpen && (
                  <div className="absolute right-0 top-full mt-2 w-[min(17rem,calc(100vw-2rem))] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl p-2 z-50 max-h-[75vh] overflow-y-auto">
                    <p className="px-2.5 py-1 text-[11px] font-semibold text-slate-400">SWITCH DEMO PORTAL</p>
                    {DEMO_ACCOUNTS.map((acc) => (
                      <button
                        key={acc.id}
                        onClick={() => {
                          loginAsRole(acc.role);
                          setRoleSwitcherOpen(false);
                          navigate(ROLE_HOME_ROUTE[acc.role]);
                        }}
                        className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center justify-between ${
                          acc.role === user.role
                            ? 'bg-[#0B1739] text-white'
                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span className="font-medium">{acc.roleLabel}</span>
                        <span className="opacity-70 truncate max-w-[110px]">{acc.name}</span>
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
                        Reset Demo Data
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Theme Toggle */}
            <button
              onClick={toggleDarkMode}
              aria-label="Toggle dark mode"
              className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {darkMode ? <Sun className="w-4 h-4 text-[#F5B942]" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Notification Centre */}
            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setRoleSwitcherOpen(false);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                className="relative p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 top-full mt-2 w-[min(20rem,calc(100vw-2rem))] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl p-3 z-50">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">Notifications</span>
                    <span className="text-[11px] text-slate-500">{unreadCount} unread</span>
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 mt-1">
                    {roleNotifications.length === 0 ? (
                      <p className="py-6 text-center text-xs text-slate-500">No notifications yet.</p>
                    ) : (
                      roleNotifications.slice(0, 6).map((n) => (
                        <button
                          key={n.id}
                          onClick={() => {
                            markNotificationRead(n.id);
                            if (n.link && location.pathname !== n.link) navigate(n.link);
                            setNotifOpen(false);
                          }}
                          className={`w-full text-left py-2.5 px-1.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded ${
                            !n.read ? 'font-medium' : 'opacity-70'
                          }`}
                        >
                          <p className="text-xs text-slate-900 dark:text-slate-100">{n.title}</p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">{n.message}</p>
                          <p className="text-[10px] text-slate-400 mt-1">{formatDateIN(n.createdAt)}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Menu */}
            <div className="relative">
              <button
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                  setRoleSwitcherOpen(false);
                }}
                className="flex items-center gap-2 pl-2 pr-2.5 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <span className="w-7 h-7 rounded-lg bg-[#0B1739] dark:bg-[#2563EB] text-white text-xs font-bold flex items-center justify-center">
                  {user.avatarInitials}
                </span>
                <span className="hidden md:block text-left leading-tight">
                  <span className="block text-xs font-semibold text-slate-900 dark:text-white">{user.name}</span>
                  <span className="block text-[10px] text-slate-500 dark:text-slate-400">{user.roleLabel}</span>
                </span>
              </button>
              {profileOpen && (
                <div className="absolute right-0 top-full mt-2 w-52 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl p-1.5 z-50">
                  <button
                    onClick={() => {
                      onSelectTab(navItems[navItems.length - 1]?.id || 'overview');
                      setProfileOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Account & Settings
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
        <main className="flex-1 p-3 sm:p-6 max-w-[1400px] w-full mx-auto min-w-0 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
};
