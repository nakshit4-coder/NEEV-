import React, { useMemo, useState } from 'react';
import { Download, Plus, RotateCcw, Shield } from 'lucide-react';
import { PortalCard, PortalPageHeader, PortalStatCard } from '../../../components/portal/PortalUI';
import { useStore } from '../../../contexts/StoreContext';
import { DEMO_ACCOUNTS } from '../../../data/demoAccounts';
import { computeExecutiveKPIs, computeTrialBalance } from '../../../services/financialReports';
import { ALL_ACTIONS, ALL_ERP_MODULES } from '../../../services/rbac';
import { PermissionAction, UserRole } from '../../../types';
import { downloadCSV, downloadTextFile, formatDateIN, formatINR, todayISO } from '../../../utils/format';
import { ErpModuleProps } from '../erpTypes';

interface Props extends ErpModuleProps {
  mode: 'reports' | 'branches' | 'admin';
}

export const ReportsBranchesAdminModule: React.FC<Props> = ({ mode, branchId, can }) => {
  const { db, addBranch, updateRolePermission, resetAllDemoData } = useStore();

  // Reports Builder state
  const [reportDomain, setReportDomain] = useState<'financial' | 'students' | 'payroll' | 'inventory'>('financial');

  // Branches state
  const [brForm, setBrForm] = useState({
    code: '',
    name: '',
    city: 'Rohtak',
    address: '',
    phone: '',
    email: '',
    managerName: '',
    capacityStudents: 150,
    monthlyRentInr: 75000,
  });

  // Admin RBAC matrix selector
  const [selectedRole, setSelectedRole] = useState<UserRole>('branch_manager');

  const tb = useMemo(() => computeTrialBalance(db.accounts, db.journalEntries, branchId), [db.accounts, db.journalEntries, branchId]);

  // ==========================
  // REPORTS & ANALYTICS MODE
  // ==========================
  if (mode === 'reports') {
    const handleExportDomain = () => {
      if (reportDomain === 'financial') {
        downloadCSV(
          `neev-bi-financial-${todayISO()}.csv`,
          tb.rows.map((r) => ({
            Code: r.account.code,
            Account: r.account.name,
            Category: r.account.category,
            ClosingDebit: r.closingDebit,
            ClosingCredit: r.closingCredit,
          }))
        );
      } else if (reportDomain === 'students') {
        downloadCSV(
          `neev-bi-students-${todayISO()}.csv`,
          db.students.map((s) => ({
            Code: s.studentCode,
            Name: s.name,
            Stage: s.lifecycleStage || 'Active Student',
            Attendance: s.attendancePercent,
            Score: s.latestScorePercent,
            FeeDue: Math.max(0, s.totalFee - s.discountAmount - s.paidFee),
          }))
        );
      } else if (reportDomain === 'payroll') {
        downloadCSV(
          `neev-bi-payroll-${todayISO()}.csv`,
          db.payrollRuns.map((pr) => ({
            RunCode: pr.runCode,
            Month: pr.monthDisplay,
            Status: pr.status,
            Gross: pr.totalGross,
            Deductions: pr.totalDeductions,
            NetPaid: pr.totalNet,
          }))
        );
      } else {
        downloadCSV(
          `neev-bi-inventory-${todayISO()}.csv`,
          db.inventoryItems.map((i) => ({
            SKU: i.sku,
            Name: i.name,
            Stock: i.currentStock,
            UnitCost: i.purchaseCost,
            Valuation: i.currentStock * i.purchaseCost,
          }))
        );
      }
    };

    return (
      <div className="space-y-6">
        <PortalPageHeader
          kicker="Enterprise Business Intelligence"
          title="Reports & Analytics Builder"
          subtitle="Generate audit-grade cross-module financial, student, payroll, and inventory reports with CSV export."
          actions={
            can('export') && (
              <button
                onClick={handleExportDomain}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#0B1739] text-white text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" /> Export Report CSV
              </button>
            )
          }
        />

        <div className="flex flex-wrap gap-2 text-xs">
          {(
            [
              { id: 'financial', label: 'General Ledger & Trial Balance' },
              { id: 'students', label: 'Student Fee & Performance Report' },
              { id: 'payroll', label: 'HR & Payroll Summary' },
              { id: 'inventory', label: 'Inventory Stock Valuation' },
            ] as const
          ).map((r) => (
            <button
              key={r.id}
              onClick={() => setReportDomain(r.id)}
              className={`px-3.5 py-2 rounded-lg font-semibold ${
                reportDomain === r.id ? 'bg-[#0B1739] text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <PortalCard title={`Report Preview · ${reportDomain.toUpperCase()}`}>
          {reportDomain === 'financial' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2 pr-3">Account</th>
                    <th className="py-2 px-3">Category</th>
                    <th className="py-2 px-3 text-right">Debit</th>
                    <th className="py-2 pl-3 text-right">Credit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {tb.rows.map((r) => (
                    <tr key={r.account.id}>
                      <td className="py-2 pr-3 font-medium">{r.account.code} · {r.account.name}</td>
                      <td className="py-2 px-3 text-slate-500">{r.account.category}</td>
                      <td className="py-2 px-3 text-right font-mono-num">{formatINR(r.closingDebit)}</td>
                      <td className="py-2 pl-3 text-right font-mono-num">{formatINR(r.closingCredit)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {reportDomain === 'students' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2 pr-3">Student</th>
                    <th className="py-2 px-3 text-right">Attendance</th>
                    <th className="py-2 px-3 text-right">Score</th>
                    <th className="py-2 pl-3 text-right">Due Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {db.students.slice(0, 25).map((s) => (
                    <tr key={s.id}>
                      <td className="py-2 pr-3 font-medium">{s.name} ({s.studentCode})</td>
                      <td className="py-2 px-3 text-right font-mono-num">{s.attendancePercent}%</td>
                      <td className="py-2 px-3 text-right font-mono-num">{s.latestScorePercent}%</td>
                      <td className="py-2 pl-3 text-right font-mono-num font-bold">{formatINR(Math.max(0, s.totalFee - s.discountAmount - s.paidFee))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {reportDomain === 'payroll' && (
            <div className="space-y-2 text-xs">
              {db.payrollRuns.map((pr) => (
                <div key={pr.id} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex justify-between">
                  <span>{pr.monthDisplay} ({pr.runCode}) · {pr.status}</span>
                  <span className="font-mono-num font-bold">Gross {formatINR(pr.totalGross)} · Net {formatINR(pr.totalNet)}</span>
                </div>
              ))}
            </div>
          )}

          {reportDomain === 'inventory' && (
            <div className="space-y-2 text-xs">
              {db.inventoryItems.map((i) => (
                <div key={i.id} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex justify-between">
                  <span>{i.name} ({i.sku})</span>
                  <span className="font-mono-num font-bold">{i.currentStock} {i.uom} · {formatINR(i.currentStock * i.purchaseCost)}</span>
                </div>
              ))}
            </div>
          )}
        </PortalCard>
      </div>
    );
  }

  // ==========================
  // BRANCH MANAGEMENT MODE
  // ==========================
  if (mode === 'branches') {
    return (
      <div className="space-y-6">
        <PortalPageHeader
          kicker="Multi-Campus Operations"
          title="Branch Management & Consolidated Performance"
          subtitle="Manage NEEV Sonipat Main, Model Town, Kundli NCR, and new regional campuses with branch-level seat utilization and P&L."
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {db.branches.map((br) => {
            const kpi = computeExecutiveKPIs(db, br.id);
            return (
              <PortalCard key={br.id} title={br.name} subtitle={`${br.code} · ${br.city} · ${br.status}`}>
                <div className="space-y-2 text-xs">
                  <p className="text-slate-500">{br.address}</p>
                  <p>Manager: <strong>{br.managerName}</strong> · {br.phone}</p>
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div>
                      <span className="text-slate-400 block">Active Students</span>
                      <span className="font-mono-num font-bold text-sm">{kpi.activeStudents} / {br.capacityStudents}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">GL Revenue</span>
                      <span className="font-mono-num font-bold text-sm text-emerald-600">{formatINR(kpi.totalRevenue)}</span>
                    </div>
                  </div>
                </div>
              </PortalCard>
            );
          })}
        </div>

        {can('create') && (
          <PortalCard title="Open New Campus Branch">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!brForm.name.trim()) return;
                addBranch({
                  ...brForm,
                  isPrimary: false,
                  status: 'Active',
                });
                setBrForm({ ...brForm, code: '', name: '', address: '', phone: '', email: '', managerName: '' });
              }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs"
            >
              <input
                required
                placeholder="Branch Code (e.g. RTK-04)"
                value={brForm.code}
                onChange={(e) => setBrForm({ ...brForm, code: e.target.value })}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <input
                required
                placeholder="Branch Name (e.g. NEEV Rohtak Sector 1)"
                value={brForm.name}
                onChange={(e) => setBrForm({ ...brForm, name: e.target.value })}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <input
                required
                placeholder="Center Head / Manager"
                value={brForm.managerName}
                onChange={(e) => setBrForm({ ...brForm, managerName: e.target.value })}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <button type="submit" className="h-9 px-4 rounded-lg bg-[#0B1739] text-white font-semibold inline-flex items-center justify-center gap-1.5">
                <Plus className="w-3.5 h-3.5" /> Provision Campus Branch
              </button>
            </form>
          </PortalCard>
        )}
      </div>
    );
  }

  // ==========================
  // SYSTEM ADMINISTRATION & RBAC MATRIX MODE
  // ==========================
  const roleMatrix = db.permissions[selectedRole] || {};

  const toggleAction = (modKey: (typeof ALL_ERP_MODULES)[number]['key'], act: PermissionAction) => {
    const current = roleMatrix[modKey] || [];
    const next = current.includes(act) ? current.filter((a) => a !== act) : [...current, act];
    updateRolePermission(selectedRole, modKey, next);
  };

  return (
    <div className="space-y-6">
      <PortalPageHeader
        kicker="Security, RBAC & Audit Logs"
        title="System Administration & Role Permission Matrix"
        subtitle="Configure live module permissions across all 15 roles, inspect immutable audit logs, and export JSON database snapshots."
        actions={
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => downloadTextFile(`neev-erp-backup-${todayISO()}.json`, JSON.stringify(db, null, 2), 'application/json')}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
            >
              <Download className="w-3.5 h-3.5" /> Export Backup JSON
            </button>
            <button
              onClick={resetAllDemoData}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-rose-300 text-rose-600 text-xs font-semibold"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Demo DB
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <PortalStatCard label="Configured Roles" value={DEMO_ACCOUNTS.length} tone="blue" />
        <PortalStatCard label="ERP Modules" value={ALL_ERP_MODULES.length} />
        <PortalStatCard label="Audit Trail Entries" value={db.auditLogs.length} tone="emerald" />
        <PortalStatCard label="Storage Schema" value={`v${db.version}`} sub="LocalStorage + SQL DDL ready" />
      </div>

      <PortalCard
        title="Interactive RBAC Permission Matrix"
        subtitle="Permissions toggle immediately across sidebars, actions, and route guards"
        rightSlot={
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value as UserRole)}
            className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-semibold"
          >
            {DEMO_ACCOUNTS.map((acc) => (
              <option key={acc.role} value={acc.role}>{acc.roleLabel}</option>
            ))}
          </select>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2 pr-3">ERP Module</th>
                {ALL_ACTIONS.map((a) => (
                  <th key={a} className="py-2 px-2 text-center capitalize">{a}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {ALL_ERP_MODULES.map((mod) => {
                const activeActs = roleMatrix[mod.key] || [];
                return (
                  <tr key={mod.key}>
                    <td className="py-2 pr-3 font-medium text-slate-900 dark:text-white">{mod.label}</td>
                    {ALL_ACTIONS.map((act) => (
                      <td key={act} className="py-2 px-2 text-center">
                        <input
                          type="checkbox"
                          disabled={!can('manage') || selectedRole === 'owner'}
                          checked={activeActs.includes(act)}
                          onChange={() => toggleAction(mod.key, act)}
                          className="rounded border-slate-300"
                        />
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </PortalCard>

      <PortalCard title="Immutable System Audit Log">
        <div className="space-y-2 max-h-72 overflow-y-auto text-xs">
          {db.auditLogs.slice(0, 25).map((log) => (
            <div key={log.id} className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-wrap justify-between gap-2">
              <div className="flex items-center gap-2">
                <Shield className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                <span className="font-mono-num font-bold text-[#0B1739] dark:text-white">{log.action}</span>
                <span className="text-slate-600 dark:text-slate-300">{log.details}</span>
              </div>
              <span className="text-[11px] text-slate-400">
                {log.actorName} ({log.actorRole}) · {formatDateIN(log.timestamp)}
              </span>
            </div>
          ))}
        </div>
      </PortalCard>
    </div>
  );
};
