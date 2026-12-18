import React, { useState } from 'react';
import {
  Activity,
  LayoutDashboard,
  Sliders,
  Users,
} from 'lucide-react';
import { PortalLayout, PortalNavItem } from '../../layouts/PortalLayout';
import { useAuth } from '../../contexts/AuthContext';
import { useStore } from '../../contexts/StoreContext';
import { PortalCard, PortalPageHeader, PortalStatCard } from '../../components/portal/PortalUI';

interface Props {
  onOpenSearch: () => void;
  onOpenAI: () => void;
}

const NAV_ITEMS: PortalNavItem[] = [
  { id: 'overview', label: 'System Overview', icon: <LayoutDashboard className="w-4 h-4" />, group: 'Platform' },
  { id: 'rbac', label: 'Users & Role Permissions', icon: <Users className="w-4 h-4" />, group: 'Governance' },
  { id: 'toggles', label: 'Module & Feature Toggles', icon: <Sliders className="w-4 h-4" />, group: 'Configuration' },
  { id: 'logs', label: 'Audit & Security Logs', icon: <Activity className="w-4 h-4" />, group: 'Governance' },
];

export const SuperAdminPortal: React.FC<Props> = ({ onOpenSearch, onOpenAI }) => {
  const { demoAccounts } = useAuth();
  const { db, updateSettings, resetAllDemoData } = useStore();
  const [activeTab, setActiveTab] = useState('overview');

  const toggles = db.settings.featureToggles;

  const toggleFlag = (key: keyof typeof toggles) => {
    updateSettings({
      featureToggles: {
        ...toggles,
        [key]: !toggles[key],
      },
    });
  };

  return (
    <PortalLayout
      requiredRole="super_admin"
      portalTitle="Super Admin System Console"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onOpenSearch={onOpenSearch}
      onOpenAI={onOpenAI}
    >
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <PortalPageHeader
            kicker="Tenant & Platform Governance"
            title="Super Admin System Console"
            subtitle="Monitor tenant capacity, RBAC boundaries, and local demonstration persistence."
            actions={
              <button
                onClick={resetAllDemoData}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors"
              >
                Reset Demo Database
              </button>
            }
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <PortalStatCard
              label="Active Institute Tenant"
              value="Sonipat"
              sub="Multi-branch DB schema ready"
              tone="blue"
            />
            <PortalStatCard
              label="Total Demo Accounts"
              value={db.students.length + db.parents.length + db.faculty.length + 4}
              sub="Across 7 portal roles"
              tone="emerald"
            />
            <PortalStatCard
              label="Demo Storage Mode"
              value="Local"
              sub="Browser Storage + SQL Ready"
              tone="amber"
            />
            <PortalStatCard
              label="Audit Events Logged"
              value={db.auditLogs.length}
              sub="Immutable action trail"
              tone="rose"
            />
          </div>

          <PortalCard
            title="Multi-Institute & Supabase Production Architecture"
            subtitle="Schema-ready isolation across tenants and branches"
          >
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Every relational table includes <code className="font-mono-num font-semibold">institute_id</code> and{' '}
              <code className="font-mono-num font-semibold">branch_id</code> so additional NEEV centers across Haryana and NCR can be onboarded without schema rewrites.
            </p>
          </PortalCard>
        </div>
      )}

      {activeTab === 'rbac' && (
        <PortalCard
          title="Role-Based Access Control (7 Roles)"
          subtitle="Scoped demo identities and PostgreSQL RLS enforcement boundaries"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <tr>
                  <th className="py-2.5 pr-4">Role</th>
                  <th className="py-2.5 px-3">Demo User</th>
                  <th className="py-2.5 px-3">Email</th>
                  <th className="py-2.5 px-3">Scope & RLS Boundary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {demoAccounts.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3 pr-4 font-bold">{a.roleLabel}</td>
                    <td className="py-3 px-3">{a.name}</td>
                    <td className="py-3 px-3 font-mono-num">{a.email}</td>
                    <td className="py-3 px-3 text-slate-500 dark:text-slate-400">{a.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </PortalCard>
      )}

      {activeTab === 'toggles' && (
        <PortalCard
          title="Platform Feature Toggles"
          subtitle="Enable or disable modules across all portals in real time"
          className="max-w-2xl"
        >
          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {[
              {
                key: 'aiAssistantEnabled' as const,
                label: 'AI Academic Assistant Drawer',
                desc: 'Enables AI Mentor button across portals.',
              },
              {
                key: 'onlinePaymentsSimulated' as const,
                label: 'Simulated Razorpay Checkout',
                desc: 'Allows fee & scholarship payment simulation.',
              },
              {
                key: 'parentPtmScheduling' as const,
                label: 'Parent PTM Scheduling',
                desc: 'Lets parents book 15-minute mentor slots.',
              },
              {
                key: 'publicScholarshipPortal' as const,
                label: 'Public NEEV-TSE Scholarship Portal',
                desc: 'Controls public registration & admit card access.',
              },
            ].map((item) => (
              <div key={item.key} className="py-4 flex items-center justify-between gap-4">
                <div>
                  <p className="font-bold text-sm">{item.label}</p>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">{item.desc}</p>
                </div>
                <button
                  onClick={() => toggleFlag(item.key)}
                  className={`px-3.5 py-1.5 rounded-lg font-semibold transition-colors ${
                    toggles[item.key]
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {toggles[item.key] ? 'Enabled' : 'Disabled'}
                </button>
              </div>
            ))}
          </div>
        </PortalCard>
      )}

      {activeTab === 'logs' && (
        <PortalCard
          title="System Audit Activity Logs"
          subtitle="Recent administrative, academic, and finance state mutations"
        >
          <div className="space-y-2 text-xs">
            {db.auditLogs.map((log) => (
              <div
                key={log.id}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800 flex flex-wrap justify-between gap-2"
              >
                <div>
                  <span className="font-mono-num font-bold text-[#2563EB]">{log.action}</span>
                  <span className="mx-2 text-slate-400">·</span>
                  <span className="font-semibold">
                    {log.actorName} ({log.actorRole})
                  </span>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">{log.details}</p>
                </div>
                <span className="font-mono-num text-slate-400">
                  {log.timestamp.slice(0, 19).replace('T', ' ')}
                </span>
              </div>
            ))}
          </div>
        </PortalCard>
      )}
    </PortalLayout>
  );
};
