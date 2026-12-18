import React, { useMemo, useState } from 'react';
import { CalendarCheck, CheckCircle2, Plus, Printer, Users, Wallet, X } from 'lucide-react';
import { PortalCard, PortalPageHeader, PortalStatCard } from '../../../components/portal/PortalUI';
import { useAuth } from '../../../contexts/AuthContext';
import { useStore } from '../../../contexts/StoreContext';
import { Employee, EmployeeAttendanceRecord, EmployeeCategory, PayrollItem, UserRole } from '../../../types';
import { formatDateIN, formatINR, todayISO } from '../../../utils/format';
import { ErpModuleProps } from '../erpTypes';

interface Props extends ErpModuleProps {
  mode: 'hr' | 'payroll' | 'employee_self_service';
}

export const HrAndPayrollModule: React.FC<Props> = ({ mode, branchId, can }) => {
  const { user } = useAuth();
  const {
    db,
    addEmployee,
    markEmployeeAttendance,
    generateDraftPayrollRun,
    updatePayrollItemAdjustment,
    advancePayrollWorkflow,
    submitLeaveRequest,
    submitExpense,
  } = useStore();

  const [hrTab, setHrTab] = useState<'directory' | 'attendance' | 'recruitment'>('directory');
  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null);
  const [showNewEmp, setShowNewEmp] = useState(false);

  const [empForm, setEmpForm] = useState({
    name: '',
    category: 'Faculty' as EmployeeCategory,
    role: 'faculty' as UserRole,
    departmentId: db.departments[0]?.id || '',
    designation: 'Senior Lecturer',
    email: '',
    phone: '',
    basicSalary: 45000,
    hra: 15000,
    academicAllowance: 10000,
  });

  // Daily Attendance state
  const [attDate, setAttDate] = useState(todayISO());
  const [attMap, setAttMap] = useState<Record<string, EmployeeAttendanceRecord['status']>>(() =>
    Object.fromEntries(db.employees.map((e) => [e.id, 'Present' as const]))
  );

  // Payroll payslip modal
  const [payslipPreview, setPayslipPreview] = useState<{ runDisplay: string; item: PayrollItem } | null>(null);

  // ESS state
  const [leaveForm, setLeaveForm] = useState({ fromDate: todayISO(), toDate: todayISO(), reason: '' });
  const [essExpenseAmt, setEssExpenseAmt] = useState(1200);
  const [essExpenseDesc, setEssExpenseDesc] = useState('');

  const employees = useMemo(
    () => db.employees.filter((e) => branchId === 'all' || e.branchId === branchId),
    [db.employees, branchId]
  );

  // ==========================
  // EMPLOYEE SELF-SERVICE MODE
  // ==========================
  if (mode === 'employee_self_service') {
    const myEmp =
      db.employees.find((e) => e.id === user?.linkedEntityId || e.email === user?.email) || db.employees[0];
    const myPayslips = db.payrollRuns
      .filter((r) => r.status === 'Paid' || r.status === 'Approved')
      .map((r) => ({ run: r, item: r.items.find((i) => i.employeeId === myEmp?.id) }))
      .filter((x) => Boolean(x.item));

    return (
      <div className="space-y-6">
        <PortalPageHeader
          kicker="Employee Self-Service (ESS)"
          title={`Welcome, ${myEmp?.name || user?.name}`}
          subtitle={`${myEmp?.empCode || 'EMP'} · ${myEmp?.designation || user?.roleLabel} · Attendance, leave requests, payslips & expense claims.`}
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <PortalStatCard label="Casual Leave Balance" value={`${myEmp?.leaveBalanceCasual ?? 6} days`} tone="blue" />
          <PortalStatCard label="Sick Leave Balance" value={`${myEmp?.leaveBalanceSick ?? 5} days`} tone="emerald" />
          <PortalStatCard label="Earned Leave Balance" value={`${myEmp?.leaveBalanceEarned ?? 10} days`} />
          <PortalStatCard
            label="Latest Payslip Net"
            value={myPayslips[0]?.item ? formatINR(myPayslips[0].item.netSalary) : 'Pending'}
            tone="amber"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <PortalCard title="Apply for Leave" className="lg:col-span-5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitLeaveRequest({
                  facultyId: myEmp?.linkedFacultyId || myEmp?.id || 'emp-1',
                  ...leaveForm,
                });
                setLeaveForm({ ...leaveForm, reason: '' });
              }}
              className="space-y-3 text-xs"
            >
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="date"
                  value={leaveForm.fromDate}
                  onChange={(e) => setLeaveForm({ ...leaveForm, fromDate: e.target.value })}
                  className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
                <input
                  type="date"
                  value={leaveForm.toDate}
                  onChange={(e) => setLeaveForm({ ...leaveForm, toDate: e.target.value })}
                  className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <input
                required
                placeholder="Reason for leave"
                value={leaveForm.reason}
                onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <button type="submit" className="w-full h-9 rounded-lg bg-[#0B1739] text-white font-semibold">
                Submit Leave Application
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
              <p className="font-bold">Submit Reimbursable Expense</p>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={essExpenseAmt}
                  onChange={(e) => setEssExpenseAmt(Number(e.target.value))}
                  className="w-28 h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num"
                />
                <input
                  placeholder="Expense note (e.g. Travel)"
                  value={essExpenseDesc}
                  onChange={(e) => setEssExpenseDesc(e.target.value)}
                  className="flex-1 h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <button
                onClick={() => {
                  if (!essExpenseDesc.trim()) return;
                  submitExpense({
                    branchId: myEmp?.branchId || 'br-sonipat-main',
                    date: todayISO(),
                    category: 'Miscellaneous',
                    department: 'Staff Claim',
                    vendorName: user?.name || 'Employee',
                    amount: Number(essExpenseAmt),
                    paymentMethod: 'Bank Transfer',
                    description: essExpenseDesc,
                    submittedByUserId: user!.id,
                    submittedByName: user!.name,
                  });
                  setEssExpenseDesc('');
                }}
                className="h-8 px-3 rounded-lg bg-[#2563EB] text-white font-semibold"
              >
                Submit Claim
              </button>
            </div>
          </PortalCard>

          <PortalCard title="My Payslips" className="lg:col-span-7">
            <div className="space-y-2.5 text-xs">
              {myPayslips.map(({ run, item }) => (
                <div key={run.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{run.monthDisplay} ({run.runCode})</p>
                    <p className="text-[11px] text-slate-500">
                      Present: {item!.presentDays}/{item!.workingDays} days · Gross: {formatINR(item!.grossSalary)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono-num font-bold text-emerald-600">{formatINR(item!.netSalary)}</span>
                    <button
                      onClick={() => setPayslipPreview({ runDisplay: run.monthDisplay, item: item! })}
                      className="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 font-semibold inline-flex items-center gap-1"
                    >
                      <Printer className="w-3 h-3" /> Payslip
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </PortalCard>
        </div>
      </div>
    );
  }

  // ==========================
  // PAYROLL MANAGEMENT MODE
  // ==========================
  if (mode === 'payroll') {
    const activeRun = db.payrollRuns[0];
    return (
      <div className="space-y-6">
        <PortalPageHeader
          kicker="Payroll Processing & Statutory Controls"
          title="Monthly Payroll Runs & GL Integration"
          subtitle="Generate payroll directly from employee attendance & leave records, adjust incentives/overtime, approve GL salary liability, and disburse net pay. PF/ESI/TDS settings are configurable pending statutory audit."
          actions={
            can('create') && (
              <button
                onClick={() =>
                  generateDraftPayrollRun(
                    '2026-12',
                    'December 2026',
                    branchId === 'all' ? 'br-sonipat-main' : branchId,
                    user?.name || 'HR Manager'
                  )
                }
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#0B1739] hover:bg-[#162961] text-white text-xs font-semibold"
              >
                <Wallet className="w-3.5 h-3.5" /> Generate Dec 2026 Draft Payroll
              </button>
            )
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <PortalStatCard label="Payroll Runs" value={db.payrollRuns.length} tone="blue" />
          <PortalStatCard label="Latest Gross" value={activeRun ? formatINR(activeRun.totalGross) : '₹0'} />
          <PortalStatCard label="Statutory + Deductions" value={activeRun ? formatINR(activeRun.totalDeductions) : '₹0'} tone="amber" />
          <PortalStatCard label="Latest Net Payable" value={activeRun ? formatINR(activeRun.totalNet) : '₹0'} tone="emerald" />
        </div>

        {db.payrollRuns.map((run) => (
          <PortalCard
            key={run.id}
            title={`${run.monthDisplay} Payroll (${run.runCode})`}
            subtitle={`Created by ${run.createdBy} · Status: ${run.status}`}
            rightSlot={
              <div className="flex flex-wrap gap-2 text-xs">
                {run.status === 'Draft' && can('edit') && (
                  <button
                    onClick={() => advancePayrollWorkflow(run.id, 'In Review', user!.name, user!.role)}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-semibold"
                  >
                    Submit for Finance Review
                  </button>
                )}
                {run.status === 'In Review' && can('approve') && (
                  <button
                    onClick={() => advancePayrollWorkflow(run.id, 'Approved', user!.name, user!.role)}
                    className="px-3 py-1.5 rounded-lg bg-amber-600 text-white font-semibold"
                  >
                    Approve & Book GL Liability
                  </button>
                )}
                {run.status === 'Approved' && can('approve') && (
                  <button
                    onClick={() => advancePayrollWorkflow(run.id, 'Paid', user!.name, user!.role)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold"
                  >
                    Disburse Salaries (Post Bank GL)
                  </button>
                )}
              </div>
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2 pr-3">Employee</th>
                    <th className="py-2 px-3 text-right">Present</th>
                    <th className="py-2 px-3 text-right">Basic + Allow</th>
                    <th className="py-2 px-3 text-right">Bonus</th>
                    <th className="py-2 px-3 text-right">Deductions</th>
                    <th className="py-2 px-3 text-right">Net Pay</th>
                    <th className="py-2 pl-3 text-right">Slip</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {run.items.map((item) => (
                    <tr key={item.employeeId}>
                      <td className="py-2.5 pr-3">
                        <p className="font-semibold text-slate-900 dark:text-white">{item.employeeName}</p>
                        <p className="font-mono-num text-[11px] text-slate-400">{item.empCode} · {item.department}</p>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num">{item.presentDays}/{item.workingDays}</td>
                      <td className="py-2.5 px-3 text-right font-mono-num">{formatINR(item.basicSalary + item.allowances)}</td>
                      <td className="py-2.5 px-3 text-right font-mono-num">
                        {run.status === 'Draft' && can('edit') ? (
                          <input
                            type="number"
                            defaultValue={item.incentivesBonus}
                            onBlur={(e) => updatePayrollItemAdjustment(run.id, item.employeeId, 'incentivesBonus', Number(e.target.value))}
                            className="w-20 h-7 px-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-right"
                          />
                        ) : (
                          formatINR(item.incentivesBonus)
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num text-rose-600">
                        {formatINR(item.statutoryDeductions + item.unpaidLeaveDeduction + item.advanceRecovery + item.otherDeductions)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num font-bold text-emerald-600">{formatINR(item.netSalary)}</td>
                      <td className="py-2.5 pl-3 text-right">
                        <button
                          onClick={() => setPayslipPreview({ runDisplay: run.monthDisplay, item })}
                          className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold"
                        >
                          Payslip
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </PortalCard>
        ))}

        {payslipPreview && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 text-xs">
              <div className="flex justify-between items-center border-b pb-3">
                <h3 className="font-display font-bold text-base">Salary Slip · {payslipPreview.runDisplay}</h3>
                <button onClick={() => setPayslipPreview(null)}><X className="w-4 h-4" /></button>
              </div>
              <p><strong>Employee:</strong> {payslipPreview.item.employeeName} ({payslipPreview.item.empCode})</p>
              <div className="space-y-1.5 border-y py-3">
                <div className="flex justify-between"><span>Basic Salary</span><span className="font-mono-num">{formatINR(payslipPreview.item.basicSalary)}</span></div>
                <div className="flex justify-between"><span>Allowances + Bonus</span><span className="font-mono-num">{formatINR(payslipPreview.item.allowances + payslipPreview.item.incentivesBonus)}</span></div>
                <div className="flex justify-between text-rose-600"><span>Statutory / LOP Deductions</span><span className="font-mono-num">-{formatINR(payslipPreview.item.statutoryDeductions + payslipPreview.item.unpaidLeaveDeduction + payslipPreview.item.advanceRecovery)}</span></div>
              </div>
              <div className="flex justify-between font-bold text-sm">
                <span>Net Salary Paid</span>
                <span className="font-mono-num text-emerald-600">{formatINR(payslipPreview.item.netSalary)}</span>
              </div>
              <button onClick={() => window.print()} className="w-full h-9 rounded-lg bg-[#0B1739] text-white font-semibold">
                Print Salary Slip
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==========================
  // HUMAN RESOURCES MODE
  // ==========================
  return (
    <div className="space-y-6">
      <PortalPageHeader
        kicker="Human Capital & Workforce Operations"
        title="Human Resources, Attendance & Recruitment"
        subtitle="Centralized staff directory across all 7 categories, daily attendance synced to Payroll, leave balances, and hiring pipeline."
        actions={
          can('create') && (
            <button
              onClick={() => setShowNewEmp(true)}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#0B1739] hover:bg-[#162961] text-white text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" /> Onboard Employee
            </button>
          )
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <PortalStatCard label="Total Staff" value={employees.length} tone="blue" />
        <PortalStatCard label="Faculty Members" value={employees.filter((e) => e.category === 'Faculty').length} tone="emerald" />
        <PortalStatCard label="Open Positions" value={db.jobOpenings.reduce((s, j) => s + j.positions, 0)} tone="amber" />
        <PortalStatCard label="Pending Leave Req" value={db.leaveRequests.filter((l) => l.status === 'Pending').length} />
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3 text-xs">
        {(
          [
            { id: 'directory', label: 'Employee Directory' },
            { id: 'attendance', label: 'Daily Staff Attendance' },
            { id: 'recruitment', label: 'Hiring & Job Openings' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setHrTab(t.id)}
            className={`px-3.5 py-2 rounded-lg font-semibold ${
              hrTab === t.id ? 'bg-[#0B1739] text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {hrTab === 'directory' && (
        <PortalCard title="Staff Master Roster">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2 pr-3">Employee</th>
                  <th className="py-2 px-3">Category & Designation</th>
                  <th className="py-2 px-3">Contract</th>
                  <th className="py-2 px-3 text-right">Monthly CTC Base</th>
                  <th className="py-2 pl-3 text-right">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {employees.map((emp) => (
                  <tr key={emp.id}>
                    <td className="py-2.5 pr-3">
                      <p className="font-semibold text-slate-900 dark:text-white">{emp.name}</p>
                      <p className="font-mono-num text-[11px] text-slate-400">{emp.empCode} · {emp.email}</p>
                    </td>
                    <td className="py-2.5 px-3">
                      <p className="font-medium">{emp.designation}</p>
                      <p className="text-[11px] text-slate-400">{emp.category}</p>
                    </td>
                    <td className="py-2.5 px-3">{emp.contractType} · {emp.status}</td>
                    <td className="py-2.5 px-3 text-right font-mono-num font-semibold">
                      {formatINR(emp.basicSalary + emp.hra + emp.academicAllowance)}
                    </td>
                    <td className="py-2.5 pl-3 text-right">
                      <button
                        onClick={() => setSelectedEmp(emp)}
                        className="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 font-semibold"
                      >
                        View Profile
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </PortalCard>
      )}

      {hrTab === 'attendance' && (
        <PortalCard title="Daily Staff Attendance Sheet" subtitle="Synced directly into Monthly Payroll LOP calculations">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 text-xs">
            <input
              type="date"
              value={attDate}
              onChange={(e) => setAttDate(e.target.value)}
              className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            {can('edit') && (
              <button
                onClick={() =>
                  markEmployeeAttendance(attDate, branchId === 'all' ? 'br-sonipat-main' : branchId, attMap)
                }
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-emerald-600 text-white font-semibold"
              >
                <CalendarCheck className="w-3.5 h-3.5" /> Save Attendance ({formatDateIN(attDate)})
              </button>
            )}
          </div>
          <div className="space-y-2 text-xs">
            {employees.map((emp) => (
              <div key={emp.id} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <span>
                  <strong>{emp.name}</strong> <span className="text-slate-400">({emp.empCode})</span>
                </span>
                <select
                  value={attMap[emp.id] || 'Present'}
                  onChange={(e) =>
                    setAttMap({ ...attMap, [emp.id]: e.target.value as EmployeeAttendanceRecord['status'] })
                  }
                  className="h-8 px-2.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value="Present">Present</option>
                  <option value="Half Day">Half Day</option>
                  <option value="On Leave">On Leave</option>
                  <option value="Absent">Absent (LOP)</option>
                </select>
              </div>
            ))}
          </div>
        </PortalCard>
      )}

      {hrTab === 'recruitment' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {db.jobOpenings.map((job) => (
            <PortalCard key={job.id} title={job.title} subtitle={`${job.department} · ${job.positions} Open Roles · ${job.status}`}>
              <div className="space-y-2 text-xs">
                {job.applicants.map((ap) => (
                  <div key={ap.id} className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 flex justify-between">
                    <span>
                      <strong>{ap.name}</strong> · {ap.experienceYears} yrs exp
                    </span>
                    <span className="font-semibold text-[#2563EB]">{ap.stage}</span>
                  </div>
                ))}
              </div>
            </PortalCard>
          ))}
        </div>
      )}

      {selectedEmp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 text-xs">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-display font-bold text-base flex items-center gap-2">
                <Users className="w-4 h-4 text-[#2563EB]" /> {selectedEmp.name}
              </h3>
              <button onClick={() => setSelectedEmp(null)}><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div><span className="text-slate-400 block">Emp Code</span><strong>{selectedEmp.empCode}</strong></div>
              <div><span className="text-slate-400 block">Joined</span><strong>{formatDateIN(selectedEmp.joiningDate)}</strong></div>
              <div><span className="text-slate-400 block">Basic</span><strong className="font-mono-num">{formatINR(selectedEmp.basicSalary)}</strong></div>
              <div><span className="text-slate-400 block">PF / TDS Rules</span><strong>{selectedEmp.pfPercent}% / {selectedEmp.tdsPercent}%</strong></div>
            </div>
            <div>
              <p className="font-bold mb-1">Verified HR Documents</p>
              {selectedEmp.documents.map((d) => (
                <div key={d.name} className="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                  <span>{d.name}</span>
                  <span className="text-emerald-600 font-semibold inline-flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> {d.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {showNewEmp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-display font-bold text-lg">Onboard Staff Member</h3>
              <button onClick={() => setShowNewEmp(false)}><X className="w-4 h-4" /></button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addEmployee({
                  ...empForm,
                  branchId: branchId === 'all' ? 'br-sonipat-main' : branchId,
                  joiningDate: todayISO(),
                  contractType: 'Full-Time',
                  workSchedule: 'Mon–Sat 09:00–18:00',
                  status: 'Active',
                  pfEnabled: true,
                  pfPercent: 12,
                  esiEnabled: false,
                  esiPercent: 0,
                  tdsPercent: 5,
                  leaveBalanceCasual: 8,
                  leaveBalanceSick: 6,
                  leaveBalanceEarned: 12,
                });
                setShowNewEmp(false);
              }}
              className="space-y-3 text-xs"
            >
              <input
                required
                placeholder="Full Name"
                value={empForm.name}
                onChange={(e) => setEmpForm({ ...empForm, name: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  required
                  placeholder="Email"
                  value={empForm.email}
                  onChange={(e) => setEmpForm({ ...empForm, email: e.target.value })}
                  className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
                <input
                  required
                  placeholder="Designation"
                  value={empForm.designation}
                  onChange={(e) => setEmpForm({ ...empForm, designation: e.target.value })}
                  className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="number"
                  placeholder="Basic Salary"
                  value={empForm.basicSalary}
                  onChange={(e) => setEmpForm({ ...empForm, basicSalary: Number(e.target.value) })}
                  className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num"
                />
                <input
                  type="number"
                  placeholder="HRA"
                  value={empForm.hra}
                  onChange={(e) => setEmpForm({ ...empForm, hra: Number(e.target.value) })}
                  className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num"
                />
              </div>
              <button type="submit" className="w-full h-9 rounded-lg bg-[#0B1739] text-white font-semibold">
                Add to Staff Roster
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
