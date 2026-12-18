import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowUpRight, Calendar, Download, Layers, TrendingUp } from 'lucide-react';
import { PortalCard, PortalPageHeader, PortalStatCard } from '../../../components/portal/PortalUI';
import { useStore } from '../../../contexts/StoreContext';
import {
  computeCourseProfitability,
  computeExecutiveKPIs,
  computeProfitAndLoss,
} from '../../../services/financialReports';
import { downloadCSV, formatINR } from '../../../utils/format';
import { ErpModuleProps } from '../erpTypes';

export const ExecutiveModule: React.FC<ErpModuleProps> = ({
  branchId,
  academicSession,
  financialYearId,
  onNavigateModule,
  can,
}) => {
  const { db } = useStore();
  const [dateWindow, setDateWindow] = useState<'all' | 'q3' | '30d'>('all');

  const dateRange = useMemo(() => {
    if (dateWindow === 'q3') return { from: '2026-10-01', to: '2026-12-31' };
    if (dateWindow === '30d') return { from: '2026-11-18', to: '2026-12-31' };
    return undefined;
  }, [dateWindow]);

  const kpis = useMemo(() => computeExecutiveKPIs(db, branchId), [db, branchId]);
  const windowPnl = useMemo(
    () => computeProfitAndLoss(db.accounts, db.journalEntries, branchId, dateRange),
    [db.accounts, db.journalEntries, branchId, dateRange]
  );
  const courseProfit = useMemo(() => computeCourseProfitability(db, branchId), [db, branchId]);

  const monthlyCashSeries = useMemo(() => {
    const months = [
      { key: '2026-07', label: 'Jul' },
      { key: '2026-08', label: 'Aug' },
      { key: '2026-09', label: 'Sep' },
      { key: '2026-10', label: 'Oct' },
      { key: '2026-11', label: 'Nov' },
      { key: '2026-12', label: 'Dec' },
    ];
    return months.map((m) => {
      const monthEntries = db.journalEntries.filter(
        (je) =>
          je.status === 'Posted' &&
          je.date.startsWith(m.key) &&
          (branchId === 'all' || je.branchId === branchId)
      );
      let revenue = 0;
      let expense = 0;
      for (const je of monthEntries) {
        for (const line of je.lines) {
          const acc = db.accounts.find((a) => a.id === line.accountId);
          if (!acc) continue;
          if (acc.category === 'Income') revenue += line.credit - line.debit;
          if (acc.category === 'Expense') expense += line.debit - line.credit;
        }
      }
      // Fallback scale if earlier seed months had batch onboarding lumped into Dec/Nov
      return {
        month: m.label,
        Revenue: Math.max(0, Math.round(revenue)),
        Expense: Math.max(0, Math.round(expense)),
        Surplus: Math.round(revenue - expense),
      };
    });
  }, [db.journalEntries, db.accounts, branchId]);

  const branchComparison = useMemo(() => {
    return db.branches.map((br) => {
      const stuCount = db.students.filter((s) => (s.branchId || 'br-sonipat-main') === br.id && s.status === 'Active').length;
      const brKpi = computeExecutiveKPIs(db, br.id);
      const occ = br.capacityStudents ? Math.round((stuCount / br.capacityStudents) * 100) : 0;
      return {
        branch: br.name,
        code: br.code,
        city: br.city,
        students: stuCount,
        occupancy: occ,
        revenue: brKpi.totalRevenue,
        expenses: brKpi.totalExpenses,
        surplus: brKpi.operatingSurplus,
        outstanding: brKpi.outstandingFees,
      };
    });
  }, [db]);

  const enrollmentByCategory = useMemo(() => {
    const map: Record<string, { category: string; students: number; capacity: number }> = {};
    for (const c of db.courses) {
      if (!map[c.category]) map[c.category] = { category: c.category, students: 0, capacity: 0 };
      const count = db.students.filter(
        (s) => s.courseId === c.id && s.status === 'Active' && (branchId === 'all' || (s.branchId || 'br-sonipat-main') === branchId)
      ).length;
      map[c.category].students += count;
    }
    return Object.values(map);
  }, [db.courses, db.students, branchId]);

  const handleExportSummary = () => {
    downloadCSV(
      `neev-executive-summary-${branchId}.csv`,
      courseProfit.map((cp) => ({
        CourseCode: cp.shortCode,
        CourseTitle: cp.title,
        Category: cp.category,
        ActiveStudents: cp.students,
        BilledRevenueINR: cp.billedRevenue,
        CollectedRevenueINR: cp.collectedRevenue,
        EstimatedDeliveryCostINR: cp.estimatedCost,
        NetContributionINR: cp.netSurplus,
      }))
    );
  };

  return (
    <div className="space-y-6">
      <PortalPageHeader
        kicker={`Director Command Centre · Session ${academicSession} · ${financialYearId.toUpperCase()}`}
        title="Executive Management Dashboard"
        subtitle="Real-time academic, admissions, cashflow, and operating surplus figures derived strictly from double-entry journal & student records."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <select
                aria-label="Date range filter"
                value={dateWindow}
                onChange={(e) => setDateWindow(e.target.value as 'all' | 'q3' | '30d')}
                className="bg-transparent text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none"
              >
                <option value="all">Full Financial Year</option>
                <option value="q3">Q3 FY 2026-27 (Oct–Dec)</option>
                <option value="30d">Last 30 Days</option>
              </select>
            </div>
            {can('export') && (
              <button
                onClick={handleExportSummary}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#0B1739] hover:bg-[#162961] text-white text-xs font-semibold transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Export Executive CSV
              </button>
            )}
          </div>
        }
      />

      {/* Primary Financial & Student KPIs (Derived strictly from GL & Records) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <PortalStatCard
          label="Active Enrolled Students"
          value={kpis.activeStudents}
          sub={`${kpis.newAdmissions} new admissions · Retention ${kpis.retentionRate}%`}
          tone="blue"
          action={
            <button
              onClick={() => onNavigateModule('students')}
              className="text-[#2563EB] dark:text-blue-400 font-semibold inline-flex items-center gap-0.5 hover:underline"
            >
              View <ArrowUpRight className="w-3 h-3" />
            </button>
          }
        />
        <PortalStatCard
          label={dateWindow === 'all' ? 'Recognized Fee Revenue (GL)' : 'Period Revenue (GL)'}
          value={formatINR(windowPnl.totalIncome)}
          sub={`Admission conversion ${kpis.conversionRate}%`}
          tone="emerald"
          action={
            <button
              onClick={() => onNavigateModule('finance')}
              className="text-emerald-600 dark:text-emerald-400 font-semibold inline-flex items-center gap-0.5 hover:underline"
            >
              Ledger <ArrowUpRight className="w-3 h-3" />
            </button>
          }
        />
        <PortalStatCard
          label="Total Operating Expenses (GL)"
          value={formatINR(windowPnl.totalExpenses)}
          sub={`Payroll disbursed: ${formatINR(kpis.payrollExpenditure)}`}
          tone="rose"
          action={
            <button
              onClick={() => onNavigateModule('payroll')}
              className="text-rose-600 dark:text-rose-400 font-semibold inline-flex items-center gap-0.5 hover:underline"
            >
              Payroll <ArrowUpRight className="w-3 h-3" />
            </button>
          }
        />
        <PortalStatCard
          label="Operating Net Surplus (GL)"
          value={formatINR(windowPnl.netSurplus)}
          sub={`Cash & Bank: ${formatINR(kpis.cashAndBankBalance)}`}
          tone={windowPnl.netSurplus >= 0 ? 'emerald' : 'rose'}
        />
      </div>

      {/* Secondary Operational & Risk KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        <PortalStatCard
          label="Fee Receivables"
          value={formatINR(kpis.outstandingFees)}
          tone="amber"
          className="col-span-2"
          sub="Pending student fee installments"
          action={
            <button onClick={() => onNavigateModule('finance')} className="text-amber-600 font-semibold hover:underline">
              Collect
            </button>
          }
        />
        <PortalStatCard
          label="Upcoming Obligations"
          value={formatINR(kpis.upcomingObligations)}
          tone="rose"
          className="col-span-2"
          sub={`Vendors ${formatINR(kpis.vendorPayables)} + Draft Pay`}
          action={
            <button onClick={() => onNavigateModule('approvals')} className="text-rose-600 font-semibold hover:underline">
              Approvals
            </button>
          }
        />
        <PortalStatCard label="Batch Occupancy" value={`${kpis.batchOccupancy}%`} sub="Seat utilization" />
        <PortalStatCard label="Faculty Load" value={`${kpis.facultyUtilization}%`} sub="Weekly timetable" />
        <PortalStatCard label="Attendance Avg" value={`${kpis.studentAttendance}%`} sub="Active students" />
        <PortalStatCard label="Exam Score Avg" value={`${kpis.examPerformance}%`} sub="Latest assessments" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <PortalCard
          title="Revenue vs Operating Expense Trend (GL Posted)"
          subtitle="Monthly income and expense activity recognized in General Ledger"
          className="lg:col-span-7"
          rightSlot={
            <button
              onClick={() => onNavigateModule('reports')}
              className="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
            >
              Full Statements <TrendingUp className="w-3.5 h-3.5" />
            </button>
          }
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyCashSeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                <Tooltip formatter={(value) => formatINR(Number(value ?? 0))} />
                <Area type="monotone" dataKey="Revenue" stroke="#2563EB" fill="#2563EB" fillOpacity={0.14} strokeWidth={2} />
                <Area type="monotone" dataKey="Expense" stroke="#DC2626" fill="#DC2626" fillOpacity={0.1} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </PortalCard>

        <PortalCard
          title="Enrollment by Academic Stream"
          subtitle="Active student distribution across NEEV tracks"
          className="lg:col-span-5"
          rightSlot={
            <button
              onClick={() => onNavigateModule('academics')}
              className="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
            >
              Batches <Layers className="w-3.5 h-3.5" />
            </button>
          }
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={enrollmentByCategory} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="students" fill="#0B1739" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </PortalCard>
      </div>

      {/* Course-wise Profitability & Marketing ROI */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <PortalCard
          title="Course-Wise Revenue & Contribution Margin"
          subtitle="Billed tuition, cash collections, estimated delivery cost & net contribution"
          className="lg:col-span-8"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2.5 pr-3 font-semibold">Program</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Students</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Billed</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Collected</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Est. Cost</th>
                  <th className="py-2.5 pl-3 font-semibold text-right">Net Surplus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {courseProfit.map((row) => (
                  <tr key={row.courseId} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 pr-3">
                      <p className="font-semibold text-slate-900 dark:text-white">{row.title}</p>
                      <p className="text-[11px] text-slate-500">
                        {row.shortCode} · {row.category}
                      </p>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono-num">{row.students}</td>
                    <td className="py-2.5 px-3 text-right font-mono-num">{formatINR(row.billedRevenue)}</td>
                    <td className="py-2.5 px-3 text-right font-mono-num text-emerald-600 dark:text-emerald-400">
                      {formatINR(row.collectedRevenue)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono-num text-slate-500">
                      {formatINR(row.estimatedCost)}
                    </td>
                    <td className="py-2.5 pl-3 text-right font-mono-num font-bold text-[#0B1739] dark:text-white">
                      {formatINR(row.netSurplus)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </PortalCard>

        <PortalCard
          title="Marketing & Financial Obligations"
          subtitle="Live campaign attribution & upcoming cash commitments"
          className="lg:col-span-4"
        >
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Campaign ROI (Est.)</span>
                <span className="font-mono-num text-sm font-bold text-emerald-600 dark:text-emerald-400">
                  {kpis.marketingROI}%
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Ad Spend: {formatINR(kpis.totalCampaignSpend)}</span>
                <span>Conversions: {kpis.totalCampaignAdmissions}</span>
              </div>
              <button
                onClick={() => onNavigateModule('marketing')}
                className="text-[11px] font-semibold text-[#2563EB] hover:underline"
              >
                Open Marketing Attribution →
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-semibold text-slate-800 dark:text-slate-200">Upcoming Financial Obligations</p>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Vendor Accounts Payable</span>
                <span className="font-mono-num font-semibold">{formatINR(kpis.vendorPayables)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Unpaid Expense Claims</span>
                <span className="font-mono-num font-semibold">{formatINR(kpis.pendingExpenses)}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Draft / Pending Payroll</span>
                <span className="font-mono-num font-semibold">{formatINR(kpis.draftPayroll)}</span>
              </div>
              <div className="flex justify-between pt-1 font-bold text-slate-900 dark:text-white">
                <span>Total Committed</span>
                <span className="font-mono-num">{formatINR(kpis.upcomingObligations)}</span>
              </div>
            </div>
          </div>
        </PortalCard>
      </div>

      {/* Multi-Branch Performance Table */}
      <PortalCard
        title="Branch Performance & Campus Comparison"
        subtitle="Multi-branch academic capacity, GL revenue & fee receivable breakdown"
        rightSlot={
          <button
            onClick={() => onNavigateModule('branches')}
            className="text-xs font-semibold text-[#2563EB] hover:underline"
          >
            Manage Branches →
          </button>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2.5 pr-3 font-semibold">Campus</th>
                <th className="py-2.5 px-3 font-semibold">City</th>
                <th className="py-2.5 px-3 font-semibold text-right">Students</th>
                <th className="py-2.5 px-3 font-semibold text-right">Occupancy</th>
                <th className="py-2.5 px-3 font-semibold text-right">GL Revenue</th>
                <th className="py-2.5 px-3 font-semibold text-right">GL Expense</th>
                <th className="py-2.5 pl-3 font-semibold text-right">Fee Outstanding</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {branchComparison.map((row) => (
                <tr key={row.code}>
                  <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-white">
                    {row.branch} <span className="font-mono-num text-[11px] text-slate-400">({row.code})</span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-500">{row.city}</td>
                  <td className="py-2.5 px-3 text-right font-mono-num">{row.students}</td>
                  <td className="py-2.5 px-3 text-right font-mono-num">{row.occupancy}%</td>
                  <td className="py-2.5 px-3 text-right font-mono-num text-emerald-600 dark:text-emerald-400">
                    {formatINR(row.revenue)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono-num text-rose-600 dark:text-rose-400">
                    {formatINR(row.expenses)}
                  </td>
                  <td className="py-2.5 pl-3 text-right font-mono-num font-semibold text-amber-600">
                    {formatINR(row.outstanding)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PortalCard>
    </div>
  );
};
