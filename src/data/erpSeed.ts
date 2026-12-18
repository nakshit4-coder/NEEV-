import {
  AcademicSession,
  Account,
  ApprovalRequest,
  BankAccount,
  BankReconciliationItem,
  Branch,
  CommunicationLog,
  CommunicationTemplate,
  Department,
  Designation,
  Employee,
  EmployeeAttendanceRecord,
  ErpTask,
  ExamHallPlan,
  ExpenseCategoryConfig,
  ExpenseRecord,
  FeeStructure,
  FinancialInvoice,
  FinancialPeriod,
  FinancialYear,
  FixedAsset,
  HolidayItem,
  InventoryItem,
  JobOpening,
  JournalEntry,
  LessonPlan,
  LibraryBook,
  LibraryTransaction,
  MaintenanceRequest,
  ManagedDocument,
  MarketingCampaign,
  NeevDemoDatabase,
  PayrollItem,
  PayrollRun,
  PurchaseOrder,
  ReferralRecord,
  SalaryAdvance,
  StockMovement,
  StudentLifecycleEvent,
  StudentMaterialIssue,
  Vendor,
  VisitorRecord,
} from '../types';
import { DEFAULT_ROLE_PERMISSIONS } from '../services/rbac';
import { addDaysISO, todayISO } from '../utils/format';

export function buildErpSeedData(
  base: Pick<
    NeevDemoDatabase,
    | 'courses'
    | 'batches'
    | 'faculty'
    | 'students'
    | 'payments'
    | 'enquiries'
    | 'classrooms'
    | 'examinations'
    | 'leaveRequests'
    | 'scholarshipApplications'
  >
) {
  const branches: Branch[] = [
    {
      id: 'br-sonipat-main',
      code: 'SNP-01',
      name: 'NEEV Sonipat Main (Sector-14)',
      city: 'Sonipat, Haryana',
      address: '1st Floor, Bharat Hospital Complex, Sector-14, Sonipat – 131001',
      phone: '+91 83548 57000',
      email: 'sonipat.s14@neevfoundation.in',
      managerName: 'Meenakshi Deswal',
      isPrimary: true,
      status: 'Active',
      capacityStudents: 600,
      monthlyRentInr: 145000,
    },
    {
      id: 'br-model-town',
      code: 'SNP-02',
      name: 'NEEV Model Town Wing',
      city: 'Sonipat, Haryana',
      address: 'SCO-24, Model Town Market, Sonipat – 131001',
      phone: '+91 95996 63606',
      email: 'modeltown@neevfoundation.in',
      managerName: 'Nitin Sangwan',
      isPrimary: false,
      status: 'Active',
      capacityStudents: 240,
      monthlyRentInr: 72000,
    },
    {
      id: 'br-kundli-ncr',
      code: 'KND-03',
      name: 'NEEV Kundli NCR Centre',
      city: 'Kundli / Rai, Sonipat',
      address: 'Plot 12, TDI City Arcade, Kundli – 131028',
      phone: '+91 98120 88001',
      email: 'kundli@neevfoundation.in',
      managerName: 'Nitin Sangwan',
      isPrimary: false,
      status: 'Expansion Planned',
      capacityStudents: 300,
      monthlyRentInr: 85000,
    },
  ];

  const academicSessions: AcademicSession[] = [
    { id: 'ses-26-27', label: '2026–27', startDate: '2026-04-01', endDate: '2027-03-31', isCurrent: true, status: 'Active' },
    { id: 'ses-25-26', label: '2025–26', startDate: '2025-04-01', endDate: '2026-03-31', isCurrent: false, status: 'Archived' },
    { id: 'ses-27-28', label: '2027–28', startDate: '2027-04-01', endDate: '2028-03-31', isCurrent: false, status: 'Upcoming' },
  ];

  const financialYears: FinancialYear[] = [
    { id: 'fy-26-27', label: 'FY 2026-27', startDate: '2026-04-01', endDate: '2027-03-31', isCurrent: true, closed: false },
    { id: 'fy-25-26', label: 'FY 2025-26', startDate: '2025-04-01', endDate: '2026-03-31', isCurrent: false, closed: true },
  ];

  const financialPeriods: FinancialPeriod[] = [
    { id: 'per-26-04', financialYearId: 'fy-26-27', monthLabel: '2026-04', displayName: 'April 2026', locked: true, lockedBy: 'Suresh Jindal', lockedAt: '2026-05-05' },
    { id: 'per-26-10', financialYearId: 'fy-26-27', monthLabel: '2026-10', displayName: 'October 2026', locked: true, lockedBy: 'Suresh Jindal', lockedAt: '2026-11-04' },
    { id: 'per-26-11', financialYearId: 'fy-26-27', monthLabel: '2026-11', displayName: 'November 2026', locked: false },
    { id: 'per-26-12', financialYearId: 'fy-26-27', monthLabel: '2026-12', displayName: 'December 2026', locked: false },
    { id: 'per-27-01', financialYearId: 'fy-26-27', monthLabel: '2027-01', displayName: 'January 2027', locked: false },
  ];

  const accounts: Account[] = [
    { id: 'acc-1010', code: '1010', name: 'Cash in Hand (Campus Vault)', category: 'Asset', subType: 'Cash', openingBalance: 185000, isSystem: true, active: true },
    { id: 'acc-1020', code: '1020', name: 'HDFC Bank Current A/c (*4821)', category: 'Asset', subType: 'Bank', openingBalance: 1450000, isSystem: true, active: true },
    { id: 'acc-1030', code: '1030', name: 'ICICI Fee Collection Escrow (*9104)', category: 'Asset', subType: 'Bank', openingBalance: 420000, isSystem: true, active: true },
    { id: 'acc-1100', code: '1100', name: 'Accounts Receivable (Student Fees)', category: 'Asset', subType: 'Receivable', openingBalance: 0, isSystem: true, active: true },
    { id: 'acc-1200', code: '1200', name: 'Study Material & Store Inventory', category: 'Asset', subType: 'Inventory', openingBalance: 245000, isSystem: true, active: true },
    { id: 'acc-1500', code: '1500', name: 'Classroom & IT Fixed Assets', category: 'Asset', subType: 'Fixed Asset', openingBalance: 1850000, isSystem: true, active: true },
    { id: 'acc-2010', code: '2010', name: 'Accounts Payable (Vendors)', category: 'Liability', subType: 'Payable', openingBalance: 115000, isSystem: true, active: true },
    { id: 'acc-2020', code: '2020', name: 'Salaries & Wages Payable', category: 'Liability', subType: 'Payable', openingBalance: 0, isSystem: true, active: true },
    { id: 'acc-2030', code: '2030', name: 'Statutory & Tax Payable (Configurable)', category: 'Liability', subType: 'Tax / Statutory Payable', openingBalance: 35000, isSystem: true, active: true },
    { id: 'acc-3010', code: '3010', name: "Founder's Capital Account", category: 'Equity', subType: 'Capital', openingBalance: 3200000, isSystem: true, active: true },
    { id: 'acc-3020', code: '3020', name: 'Retained Surplus Reserves', category: 'Equity', subType: 'Retained Earnings', openingBalance: 800000, isSystem: true, active: true },
    { id: 'acc-4010', code: '4010', name: 'Tuition & Coaching Fee Income', category: 'Income', subType: 'Fee Income', openingBalance: 0, isSystem: true, active: true },
    { id: 'acc-4020', code: '4020', name: 'Admission & Registration Fee Income', category: 'Income', subType: 'Fee Income', openingBalance: 0, isSystem: true, active: true },
    { id: 'acc-4030', code: '4030', name: 'Study Material & Test Series Income', category: 'Income', subType: 'Other Income', openingBalance: 0, isSystem: true, active: true },
    { id: 'acc-4090', code: '4090', name: 'Library Fines & Misc Income', category: 'Income', subType: 'Other Income', openingBalance: 0, isSystem: true, active: true },
    { id: 'acc-5010', code: '5010', name: 'Faculty & Staff Payroll Expense', category: 'Expense', subType: 'Payroll Expense', openingBalance: 0, isSystem: true, active: true },
    { id: 'acc-5020', code: '5020', name: 'Campus Rent Expense', category: 'Expense', subType: 'Operating Expense', openingBalance: 0, isSystem: true, active: true },
    { id: 'acc-5030', code: '5030', name: 'Electricity & Utilities Expense', category: 'Expense', subType: 'Operating Expense', openingBalance: 0, isSystem: true, active: true },
    { id: 'acc-5040', code: '5040', name: 'Printing & Module Consumption Expense', category: 'Expense', subType: 'Operating Expense', openingBalance: 0, isSystem: true, active: true },
    { id: 'acc-5050', code: '5050', name: 'Marketing & Lead Acquisition Expense', category: 'Expense', subType: 'Operating Expense', openingBalance: 0, isSystem: true, active: true },
    { id: 'acc-5060', code: '5060', name: 'IT, Internet & Maintenance Expense', category: 'Expense', subType: 'Operating Expense', openingBalance: 0, isSystem: true, active: true },
    { id: 'acc-5080', code: '5080', name: 'Office, Transport & Misc Expense', category: 'Expense', subType: 'Operating Expense', openingBalance: 0, isSystem: true, active: true },
  ];
  // Opening Trial Balance Check:
  // Assets = 185,000 + 1,450,000 + 420,000 + 0 + 245,000 + 1,850,000 = 4,150,000
  // Liabilities + Equity = (115,000 + 35,000) + (3,200,000 + 800,000) = 150,000 + 4,000,000 = 4,150,000 (Exact Balance!)

  const bankAccounts: BankAccount[] = [
    { id: 'bnk-hdfc', branchId: 'br-sonipat-main', bankName: 'HDFC Bank', accountName: 'NEEV Education Trust Current', accountNumberMasked: 'XXXX-XXXX-4821', ifscCode: 'HDFC0001241', glAccountId: 'acc-1020', openingBalance: 1450000 },
    { id: 'bnk-icici', branchId: 'br-sonipat-main', bankName: 'ICICI Bank', accountName: 'NEEV Digital Fee Escrow', accountNumberMasked: 'XXXX-XXXX-9104', ifscCode: 'ICIC0000842', glAccountId: 'acc-1030', openingBalance: 420000 },
  ];

  // Fee Structures
  const feeStructures: FeeStructure[] = base.courses.map((c) => {
    const admissionFee = 5000;
    const registrationFee = 2000;
    const examFee = 3500;
    const studyMaterialFee = 6500;
    const tuitionFee = Math.max(12000, c.feeTotal - (admissionFee + registrationFee + examFee + studyMaterialFee));
    return {
      id: `fst-${c.id}`,
      courseId: c.id,
      branchId: 'br-sonipat-main',
      academicSession: '2026–27',
      admissionFee,
      registrationFee,
      examFee,
      studyMaterialFee,
      tuitionFee,
      gstApplicable: false, // Configurable: subject to institute tax advisor confirmation
      gstRatePercent: 0,
      lateFeePerDay: 50,
      installmentsAllowed: c.installmentCount,
    };
  });

  // Invoices for the first 30 students (and aggregate receivables entry matching full cohort)
  const invoices: FinancialInvoice[] = base.students.slice(0, 30).map((s, idx) => {
    const netAmount = Math.max(0, s.totalFee - s.discountAmount);
    const paid = Math.min(netAmount, s.paidFee);
    const status: FinancialInvoice['status'] =
      paid === 0 ? 'Issued' : paid >= netAmount ? 'Paid' : 'Partial';
    return {
      id: `inv-${s.id}`,
      invoiceNumber: `NEEV-INV-26-${String(1001 + idx)}`,
      studentId: s.id,
      branchId: s.branchId || 'br-sonipat-main',
      courseId: s.courseId,
      issueDate: s.enrollmentDate,
      dueDate: addDaysISO(20),
      items: [
        { label: 'Tuition & Academic Program Fee', amount: Math.max(0, s.totalFee - 6500), taxPercent: 0 },
        { label: 'Study Material & Test Series Kit', amount: 6500, taxPercent: 0 },
      ],
      grossAmount: s.totalFee,
      discountAmount: s.discountAmount,
      taxAmount: 0,
      netAmount,
      paidAmount: paid,
      status,
      journalEntryId: 'jv-init-billed',
    };
  });

  const totalBilledCohort = base.students.reduce((s, st) => s + Math.max(0, st.totalFee - st.discountAmount), 0);
  const verifiedPayments = base.payments.filter((p) => p.status === 'Success');
  const totalCollectedCash = verifiedPayments.filter((p) => p.mode === 'Cash').reduce((s, p) => s + p.amount, 0);
  const totalCollectedBank = verifiedPayments.filter((p) => p.mode !== 'Cash').reduce((s, p) => s + p.amount, 0);

  // Departments & Employees
  const departments: Department[] = [
    { id: 'dep-phy', name: 'Physics & Engineering', headName: 'Dr. Vikramaditya Verma', branchId: 'br-sonipat-main' },
    { id: 'dep-chem', name: 'Chemistry', headName: 'Prof. Anjali Deshmukh', branchId: 'br-sonipat-main' },
    { id: 'dep-math', name: 'Mathematics', headName: 'Er. Rajeshwar Bansal', branchId: 'br-sonipat-main' },
    { id: 'dep-bio', name: 'Biology & Medical Sciences', headName: 'Dr. Neha Choudhary', branchId: 'br-sonipat-main' },
    { id: 'dep-adm', name: 'Administration & Management', headName: 'Meenakshi Deswal', branchId: 'br-sonipat-main' },
    { id: 'dep-fin', name: 'Finance & Accounts', headName: 'Suresh Jindal', branchId: 'br-sonipat-main' },
    { id: 'dep-cns', name: 'Admissions & Counselling', headName: 'Priya Hooda', branchId: 'br-sonipat-main' },
    { id: 'dep-ops', name: 'Operations, Library & Front Office', headName: 'Nitin Sangwan', branchId: 'br-sonipat-main' },
  ];

  const designations: Designation[] = [
    { id: 'des-dir', title: 'Managing Director', departmentId: 'dep-adm', level: 'L1' },
    { id: 'des-hod', title: 'HOD / Senior Faculty', departmentId: 'dep-phy', level: 'L2' },
    { id: 'des-fac', title: 'Subject Faculty', departmentId: 'dep-chem', level: 'L3' },
    { id: 'des-acc', title: 'Finance Controller', departmentId: 'dep-fin', level: 'L2' },
    { id: 'des-cns', title: 'Admission Counsellor', departmentId: 'dep-cns', level: 'L3' },
    { id: 'des-rec', title: 'Front Office Executive', departmentId: 'dep-ops', level: 'L4' },
    { id: 'des-lib', title: 'Librarian', departmentId: 'dep-ops', level: 'L4' },
  ];

  const employees: Employee[] = [
    {
      id: 'emp-001', empCode: 'NEEV-EMP-001', name: 'Raghavendra Singhania', category: 'Management', role: 'owner',
      departmentId: 'dep-adm', designation: 'Founder & Managing Director', branchId: 'br-sonipat-main',
      email: 'owner@demo.neevfoundation.in', phone: '+91 83548 57001', joiningDate: '2021-04-01',
      contractType: 'Full-Time', workSchedule: 'Mon–Sat · 9:30 AM – 6:30 PM', status: 'Active',
      basicSalary: 110000, hra: 40000, academicAllowance: 25000, pfEnabled: false, pfPercent: 0, esiEnabled: false, esiPercent: 0, tdsPercent: 10,
      leaveBalanceCasual: 10, leaveBalanceSick: 8, leaveBalanceEarned: 15, lastReviewRating: 'Exceeds Expectations',
      documents: [{ name: 'Director Appointment Letter.pdf', status: 'Verified', uploadedAt: '2021-04-01' }],
    },
    {
      id: 'emp-002', empCode: 'NEEV-EMP-002', name: 'Meenakshi Deswal', category: 'Administration', role: 'institute_admin',
      departmentId: 'dep-adm', designation: 'Center Director, Sonipat', branchId: 'br-sonipat-main',
      email: 'admin@demo.neevfoundation.in', phone: '+91 83548 57000', joiningDate: '2022-01-15',
      contractType: 'Full-Time', workSchedule: 'Mon–Sat · 9:00 AM – 6:30 PM', status: 'Active',
      basicSalary: 72000, hra: 24000, academicAllowance: 14000, pfEnabled: true, pfPercent: 12, esiEnabled: false, esiPercent: 0, tdsPercent: 5,
      leaveBalanceCasual: 8, leaveBalanceSick: 6, leaveBalanceEarned: 12, lastReviewRating: 'Outstanding',
      documents: [{ name: 'Employment Contract 2026.pdf', status: 'Verified', uploadedAt: '2026-04-01' }],
    },
    {
      id: 'emp-003', empCode: 'NEEV-EMP-003', name: 'Suresh Jindal', category: 'Accountants', role: 'accountant',
      departmentId: 'dep-fin', designation: 'Finance & Fee Controller', branchId: 'br-sonipat-main',
      email: 'accounts@demo.neevfoundation.in', phone: '+91 95996 63606', joiningDate: '2022-06-01',
      contractType: 'Full-Time', workSchedule: 'Mon–Sat · 9:30 AM – 6:30 PM', status: 'Active',
      basicSalary: 48000, hra: 16000, academicAllowance: 6000, pfEnabled: true, pfPercent: 12, esiEnabled: false, esiPercent: 0, tdsPercent: 2,
      leaveBalanceCasual: 9, leaveBalanceSick: 7, leaveBalanceEarned: 10, lastReviewRating: 'Strong',
      documents: [{ name: 'CA Inter & KYC Docs.pdf', status: 'Verified', uploadedAt: '2022-06-01' }],
    },
    {
      id: 'emp-004', empCode: 'NEEV-EMP-004', name: 'Priya Hooda', category: 'Counsellors', role: 'counsellor',
      departmentId: 'dep-cns', designation: 'Lead Admission Counsellor', branchId: 'br-sonipat-main',
      email: 'counselling@demo.neevfoundation.in', phone: '+91 98120 55001', joiningDate: '2023-03-10',
      contractType: 'Full-Time', workSchedule: 'Mon–Sat · 9:30 AM – 6:30 PM', status: 'Active',
      basicSalary: 32000, hra: 10000, academicAllowance: 5000, pfEnabled: true, pfPercent: 12, esiEnabled: false, esiPercent: 0, tdsPercent: 0,
      leaveBalanceCasual: 7, leaveBalanceSick: 5, leaveBalanceEarned: 9, lastReviewRating: 'Exceeds Targets',
      documents: [{ name: 'Counsellor NDA.pdf', status: 'Verified', uploadedAt: '2023-03-10' }],
    },
    {
      id: 'emp-005', empCode: 'NEEV-EMP-005', name: 'Siddharth Malik', category: 'Management', role: 'super_admin',
      departmentId: 'dep-adm', designation: 'Platform & Systems Head', branchId: 'br-sonipat-main',
      email: 'superadmin@demo.neevfoundation.in', phone: '+91 98120 99001', joiningDate: '2022-04-01',
      contractType: 'Full-Time', workSchedule: 'Mon–Sat · 10:00 AM – 7:00 PM', status: 'Active',
      basicSalary: 82000, hra: 26000, academicAllowance: 12000, pfEnabled: true, pfPercent: 12, esiEnabled: false, esiPercent: 0, tdsPercent: 8,
      leaveBalanceCasual: 10, leaveBalanceSick: 8, leaveBalanceEarned: 14, lastReviewRating: 'Outstanding',
      documents: [{ name: 'IT Security Clearance.pdf', status: 'Verified', uploadedAt: '2024-04-01' }],
    },
    {
      id: 'emp-006', empCode: 'NEEV-EMP-006', name: 'Kavita Ahlawat', category: 'Administration', role: 'hr_manager',
      departmentId: 'dep-adm', designation: 'HR & Payroll Manager', branchId: 'br-sonipat-main',
      email: 'hr@demo.neevfoundation.in', phone: '+91 98120 66001', joiningDate: '2023-07-01',
      contractType: 'Full-Time', workSchedule: 'Mon–Sat · 9:30 AM – 6:30 PM', status: 'Active',
      basicSalary: 44000, hra: 14000, academicAllowance: 6000, pfEnabled: true, pfPercent: 12, esiEnabled: false, esiPercent: 0, tdsPercent: 2,
      leaveBalanceCasual: 8, leaveBalanceSick: 6, leaveBalanceEarned: 11, lastReviewRating: 'Strong',
      documents: [{ name: 'HR Policy Signoff.pdf', status: 'Verified', uploadedAt: '2023-07-01' }],
    },
    {
      id: 'emp-007', empCode: 'NEEV-EMP-007', name: 'Dr. Anirudh Kulkarni', category: 'Faculty', role: 'academic_coordinator',
      departmentId: 'dep-phy', designation: 'Academic Coordinator', branchId: 'br-sonipat-main',
      email: 'academics@demo.neevfoundation.in', phone: '+91 98120 77001', joiningDate: '2022-08-01',
      contractType: 'Full-Time', workSchedule: 'Mon–Sat · 9:30 AM – 7:00 PM', status: 'Active',
      basicSalary: 78000, hra: 24000, academicAllowance: 18000, pfEnabled: true, pfPercent: 12, esiEnabled: false, esiPercent: 0, tdsPercent: 8,
      leaveBalanceCasual: 9, leaveBalanceSick: 7, leaveBalanceEarned: 12, lastReviewRating: 'Outstanding',
      documents: [{ name: 'PhD Degree Certificate.pdf', status: 'Verified', uploadedAt: '2022-08-01' }],
    },
    {
      id: 'emp-008', empCode: 'NEEV-EMP-008', name: 'Nitin Sangwan', category: 'Management', role: 'branch_manager',
      departmentId: 'dep-ops', designation: 'Branch Manager (Model Town & NCR)', branchId: 'br-model-town',
      email: 'branch@demo.neevfoundation.in', phone: '+91 98120 88001', joiningDate: '2024-02-01',
      contractType: 'Full-Time', workSchedule: 'Mon–Sat · 9:30 AM – 7:00 PM', status: 'Active',
      basicSalary: 52000, hra: 16000, academicAllowance: 8000, pfEnabled: true, pfPercent: 12, esiEnabled: false, esiPercent: 0, tdsPercent: 4,
      leaveBalanceCasual: 8, leaveBalanceSick: 6, leaveBalanceEarned: 10, lastReviewRating: 'Exceeds Targets',
      documents: [{ name: 'Branch Mandate Letter.pdf', status: 'Verified', uploadedAt: '2024-02-01' }],
    },
    {
      id: 'emp-009', empCode: 'NEEV-EMP-009', name: 'Pooja Dahiya', category: 'Receptionists', role: 'receptionist',
      departmentId: 'dep-ops', designation: 'Front Office Receptionist', branchId: 'br-sonipat-main',
      email: 'frontoffice@demo.neevfoundation.in', phone: '+91 98120 44001', joiningDate: '2024-05-01',
      contractType: 'Full-Time', workSchedule: 'Mon–Sat · 9:00 AM – 6:00 PM', status: 'Active',
      basicSalary: 21000, hra: 6000, academicAllowance: 2000, pfEnabled: true, pfPercent: 12, esiEnabled: true, esiPercent: 0.75, tdsPercent: 0,
      leaveBalanceCasual: 6, leaveBalanceSick: 5, leaveBalanceEarned: 8, lastReviewRating: 'Strong',
      documents: [{ name: 'Joining Verification.pdf', status: 'Verified', uploadedAt: '2024-05-01' }],
    },
    {
      id: 'emp-010', empCode: 'NEEV-EMP-010', name: 'Harish Garg', category: 'Support Staff', role: 'inventory_manager',
      departmentId: 'dep-ops', designation: 'Procurement & Stores Officer', branchId: 'br-sonipat-main',
      email: 'inventory@demo.neevfoundation.in', phone: '+91 98120 33099', joiningDate: '2023-09-01',
      contractType: 'Full-Time', workSchedule: 'Mon–Sat · 9:30 AM – 6:30 PM', status: 'Active',
      basicSalary: 28000, hra: 8000, academicAllowance: 3000, pfEnabled: true, pfPercent: 12, esiEnabled: false, esiPercent: 0, tdsPercent: 0,
      leaveBalanceCasual: 8, leaveBalanceSick: 6, leaveBalanceEarned: 9, lastReviewRating: 'Strong',
      documents: [{ name: 'Store Custody Undertaking.pdf', status: 'Verified', uploadedAt: '2023-09-01' }],
    },
    {
      id: 'emp-011', empCode: 'NEEV-EMP-011', name: 'Sunita Khatri', category: 'Support Staff', role: 'librarian',
      departmentId: 'dep-ops', designation: 'Chief Librarian', branchId: 'br-sonipat-main',
      email: 'library@demo.neevfoundation.in', phone: '+91 98120 22088', joiningDate: '2023-11-15',
      contractType: 'Full-Time', workSchedule: 'Mon–Sat · 9:30 AM – 6:30 PM', status: 'Active',
      basicSalary: 24000, hra: 7000, academicAllowance: 3000, pfEnabled: true, pfPercent: 12, esiEnabled: false, esiPercent: 0, tdsPercent: 0,
      leaveBalanceCasual: 7, leaveBalanceSick: 6, leaveBalanceEarned: 10, lastReviewRating: 'Strong',
      documents: [{ name: 'B.Lib Certificate.pdf', status: 'Verified', uploadedAt: '2023-11-15' }],
    },
    {
      id: 'emp-012', empCode: 'NEEV-EMP-012', name: 'Rohit Verma', category: 'Support Staff', role: 'employee',
      departmentId: 'dep-ops', designation: 'Lab & Classroom Assistant', branchId: 'br-sonipat-main',
      email: 'staff@demo.neevfoundation.in', phone: '+91 98120 11077', joiningDate: '2024-07-01',
      contractType: 'Full-Time', workSchedule: 'Mon–Sat · 9:00 AM – 6:00 PM', status: 'Active',
      basicSalary: 19500, hra: 5500, academicAllowance: 2000, pfEnabled: true, pfPercent: 12, esiEnabled: true, esiPercent: 0.75, tdsPercent: 0,
      leaveBalanceCasual: 5, leaveBalanceSick: 4, leaveBalanceEarned: 7, lastReviewRating: 'Meets Expectations',
      documents: [{ name: 'Police Verification.pdf', status: 'Verified', uploadedAt: '2024-07-01' }],
    },
    // Map faculty members as employees too
    ...base.faculty.map((f, i) => ({
      id: `emp-fac-${i + 1}`,
      empCode: `NEEV-FAC-${String(101 + i)}`,
      name: f.name,
      category: 'Faculty' as const,
      role: 'faculty' as const,
      departmentId: f.department.includes('Chem') ? 'dep-chem' : f.department.includes('Math') ? 'dep-math' : f.department.includes('Bio') ? 'dep-bio' : 'dep-phy',
      designation: f.specialization,
      branchId: 'br-sonipat-main',
      email: f.email,
      phone: f.phone,
      joiningDate: '2022-05-01',
      contractType: (f.employmentStatus === 'Senior Visiting' ? 'Visiting' : 'Full-Time') as Employee['contractType'],
      workSchedule: 'Mon–Sat · Academic Shifts',
      status: (f.employmentStatus === 'On Leave' ? 'On Leave' : 'Active') as Employee['status'],
      basicSalary: 68000 - i * 2500,
      hra: 20000,
      academicAllowance: 14000,
      pfEnabled: true,
      pfPercent: 12,
      esiEnabled: false,
      esiPercent: 0,
      tdsPercent: 8,
      leaveBalanceCasual: 8,
      leaveBalanceSick: 6,
      leaveBalanceEarned: 11,
      lastReviewRating: 'Outstanding',
      linkedFacultyId: f.id,
      documents: [{ name: `${f.name.replace(/\s+/g, '_')}_Credentials.pdf`, status: 'Verified' as const, uploadedAt: '2023-04-01' }],
    })),
  ];

  const employeeAttendance: EmployeeAttendanceRecord[] = employees.slice(0, 14).flatMap((emp) =>
    [0, -1, -2].map((d) => ({
      id: `eatt-${emp.id}-${d}`,
      date: addDaysISO(d),
      employeeId: emp.id,
      branchId: emp.branchId,
      status: emp.status === 'On Leave' ? 'On Leave' : 'Present',
      checkIn: '09:24',
      checkOut: '18:35',
      overtimeHours: 0,
    }))
  );

  const holidays: HolidayItem[] = [
    { id: 'hol-01', date: '2026-01-26', title: 'Republic Day', branchId: 'all', type: 'National' },
    { id: 'hol-02', date: '2026-03-04', title: 'Holi Break', branchId: 'all', type: 'Regional' },
    { id: 'hol-03', date: '2026-08-15', title: 'Independence Day', branchId: 'all', type: 'National' },
    { id: 'hol-04', date: '2026-10-02', title: 'Gandhi Jayanti', branchId: 'all', type: 'National' },
    { id: 'hol-05', date: '2026-11-08', title: 'Diwali Vacation', branchId: 'all', type: 'Institute' },
  ];

  const jobOpenings: JobOpening[] = [
    {
      id: 'job-01',
      title: 'Senior Organic Chemistry Faculty (NEET / JEE Adv)',
      department: 'Chemistry',
      branchId: 'br-sonipat-main',
      positions: 2,
      status: 'Interviewing',
      applicants: [
        { id: 'cand-01', name: 'Dr. Manish Kaushik', experienceYears: 8, stage: 'Demo Lecture / Interview', interviewDate: addDaysISO(3) },
        { id: 'cand-02', name: 'Priyanka Solanki', experienceYears: 5, stage: 'Shortlisted', interviewDate: addDaysISO(5) },
      ],
    },
    {
      id: 'job-02',
      title: 'Junior Admission Counsellor (Kundli Expansion)',
      department: 'Admissions & Counselling',
      branchId: 'br-kundli-ncr',
      positions: 2,
      status: 'Open',
      applicants: [
        { id: 'cand-03', name: 'Tanuja Sharma', experienceYears: 3, stage: 'Applied' },
      ],
    },
  ];

  // Build Payroll Run for November 2026 (Paid)
  const buildPayrollItem = (emp: Employee): PayrollItem => {
    const gross = emp.basicSalary + emp.hra + emp.academicAllowance;
    const pf = emp.pfEnabled ? Math.round((emp.basicSalary * emp.pfPercent) / 100) : 0;
    const esi = emp.esiEnabled ? Math.round((gross * emp.esiPercent) / 100) : 0;
    const tds = Math.round((gross * emp.tdsPercent) / 100);
    const ded = pf + esi + tds;
    return {
      employeeId: emp.id,
      employeeName: emp.name,
      empCode: emp.empCode,
      department: emp.designation,
      workingDays: 26,
      presentDays: 25,
      unpaidLeaveDays: 0,
      basicSalary: emp.basicSalary,
      allowances: emp.hra + emp.academicAllowance,
      incentivesBonus: 0,
      overtimePay: 0,
      unpaidLeaveDeduction: 0,
      advanceRecovery: 0,
      statutoryDeductions: ded,
      otherDeductions: 0,
      grossSalary: gross,
      netSalary: gross - ded,
    };
  };

  const novItems = employees.map(buildPayrollItem);
  const novGross = novItems.reduce((s, i) => s + i.grossSalary, 0);
  const novDed = novItems.reduce((s, i) => s + i.statutoryDeductions, 0);
  const novNet = novItems.reduce((s, i) => s + i.netSalary, 0);

  const payrollRuns: PayrollRun[] = [
    {
      id: 'pr-2026-11',
      runCode: 'PAY-2026-11',
      monthLabel: '2026-11',
      monthDisplay: 'November 2026',
      branchId: 'br-sonipat-main',
      status: 'Paid',
      items: novItems,
      totalGross: novGross,
      totalDeductions: novDed,
      totalNet: novNet,
      createdBy: 'Kavita Ahlawat',
      approvedBy: 'Raghavendra Singhania',
      paidDate: addDaysISO(-12),
      liabilityJournalId: 'jv-payroll-nov-liab',
      paymentJournalId: 'jv-payroll-nov-pay',
    },
  ];

  const salaryAdvances: SalaryAdvance[] = [
    {
      id: 'adv-01',
      employeeId: 'emp-012',
      amount: 12000,
      remainingAmount: 8000,
      issuedDate: addDaysISO(-25),
      reason: 'Medical family emergency advance',
      status: 'Active',
    },
  ];

  // Expense Categories & Expenses
  const expenseCategories: ExpenseCategoryConfig[] = [
    { id: 'ec-rent', name: 'Rent', glAccountId: 'acc-5020', monthlyBudget: 160000 },
    { id: 'ec-elec', name: 'Electricity', glAccountId: 'acc-5030', monthlyBudget: 45000 },
    { id: 'ec-net', name: 'Internet', glAccountId: 'acc-5060', monthlyBudget: 15000 },
    { id: 'ec-fac', name: 'Faculty Expenses', glAccountId: 'acc-5010', monthlyBudget: 50000 },
    { id: 'ec-off', name: 'Office Supplies', glAccountId: 'acc-5080', monthlyBudget: 25000 },
    { id: 'ec-mkt', name: 'Marketing', glAccountId: 'acc-5050', monthlyBudget: 120000 },
    { id: 'ec-prt', name: 'Printing', glAccountId: 'acc-5040', monthlyBudget: 95000 },
    { id: 'ec-mnt', name: 'Maintenance', glAccountId: 'acc-5060', monthlyBudget: 35000 },
    { id: 'ec-trn', name: 'Transportation', glAccountId: 'acc-5080', monthlyBudget: 25000 },
    { id: 'ec-eqp', name: 'Equipment', glAccountId: 'acc-1500', monthlyBudget: 80000 },
    { id: 'ec-msc', name: 'Miscellaneous', glAccountId: 'acc-5080', monthlyBudget: 20000 },
  ];

  const expenses: ExpenseRecord[] = [
    {
      id: 'exp-001', expenseCode: 'EXP-26-001', branchId: 'br-sonipat-main', date: addDaysISO(-10),
      category: 'Rent', department: 'Administration & Management', vendorName: 'Bharat Hospital Complex Trust',
      amount: 145000, paymentMethod: 'Bank Transfer', supportingDocName: 'Rent_Receipt_Dec2026.pdf',
      description: 'Monthly lease rent for Sector-14 Sonipat Campus (Floors 1 & 2)',
      submittedByUserId: 'usr-admin-1', submittedByName: 'Meenakshi Deswal', managerApprovedBy: 'Nitin Sangwan', financeApprovedBy: 'Suresh Jindal',
      status: 'Paid', journalEntryId: 'jv-exp-001',
    },
    {
      id: 'exp-002', expenseCode: 'EXP-26-002', branchId: 'br-sonipat-main', date: addDaysISO(-6),
      category: 'Electricity', department: 'Operations, Library & Front Office', vendorName: 'UHBVN Haryana Power',
      amount: 38400, paymentMethod: 'UPI', supportingDocName: 'UHBVN_Bill_Nov.pdf',
      description: 'Electricity bill for smartboard classrooms and AC chillers',
      submittedByUserId: 'usr-admin-1', submittedByName: 'Meenakshi Deswal', managerApprovedBy: 'Nitin Sangwan', financeApprovedBy: 'Suresh Jindal',
      status: 'Paid', journalEntryId: 'jv-exp-002',
    },
    {
      id: 'exp-003', expenseCode: 'EXP-26-003', branchId: 'br-sonipat-main', date: addDaysISO(-3),
      category: 'Printing', department: 'Academic Operations', vendorName: 'Sonipat Offset Press',
      amount: 64000, paymentMethod: 'Bank Transfer', supportingDocName: 'OMR_Module_Print_Inv.pdf',
      description: 'Printing of 1,500 OMR sheets and Class 11 JEE Booklet Series #04',
      submittedByUserId: 'usr-inventory-1', submittedByName: 'Harish Garg', managerApprovedBy: 'Meenakshi Deswal', financeApprovedBy: 'Suresh Jindal',
      status: 'Paid', journalEntryId: 'jv-exp-003',
    },
    {
      id: 'exp-004', expenseCode: 'EXP-26-004', branchId: 'br-sonipat-main', date: addDaysISO(-1),
      category: 'Marketing', department: 'Admissions & Counselling', vendorName: 'NCR Digital Media Co.',
      amount: 45000, paymentMethod: 'Bank Transfer', supportingDocName: 'Meta_Google_Ads_Dec.pdf',
      description: 'NEEV-TSE 2026 Sonipat & Panipat targeted digital reach campaign',
      submittedByUserId: 'usr-counsellor-1', submittedByName: 'Priya Hooda',
      status: 'Submitted',
    },
  ];

  // Procurement Vendors & POs
  const vendors: Vendor[] = [
    { id: 'ven-01', code: 'VND-001', name: 'Sonipat Offset & Study Press', category: 'Printing & Books', contactPerson: 'Rakesh Bansal', phone: '+91 98120 71100', email: 'orders@sonipatpress.in', gstNumber: '06AABCS1429B1Z5', city: 'Sonipat', outstandingPayable: 48500, status: 'Active' },
    { id: 'ven-02', code: 'VND-002', name: 'EduTech SmartBoard Solutions', category: 'IT & Smartboards', contactPerson: 'Aman Khanna', phone: '+91 98111 45200', email: 'sales@edutechboards.in', gstNumber: '07AAACE5512K1Z1', city: 'Gurugram', outstandingPayable: 66500, status: 'Active' },
    { id: 'ven-03', code: 'VND-003', name: 'Haryana Campus Stationery Hub', category: 'Stationery', contactPerson: 'Vinod Mittal', phone: '+91 98960 32110', email: 'supply@haryanastationery.in', gstNumber: '06AAACH8831M1Z2', city: 'Sonipat', outstandingPayable: 0, status: 'Active' },
  ];

  const purchaseOrders: PurchaseOrder[] = [
    {
      id: 'po-001', poNumber: 'PO-NEEV-26-014', branchId: 'br-sonipat-main', vendorId: 'ven-01',
      requestedBy: 'Harish Garg', requestDate: addDaysISO(-14), expectedDate: addDaysISO(-5),
      items: [
        { inventoryItemId: 'inv-01', description: 'JEE Advanced Physics & Maths Module Sets (Vol I–III)', qty: 60, unitCost: 950 },
        { inventoryItemId: 'inv-03', description: 'NEEV OMR Test Booklet Packs (100/pack)', qty: 20, unitCost: 450 },
      ],
      totalAmount: 66000, paidAmount: 66000, workflowStatus: 'Paid', grnNumber: 'GRN-26-014', vendorInvoiceNumber: 'SOP-882', journalEntryId: 'jv-po-001',
    },
    {
      id: 'po-002', poNumber: 'PO-NEEV-26-015', branchId: 'br-sonipat-main', vendorId: 'ven-03',
      requestedBy: 'Harish Garg', requestDate: addDaysISO(-2), expectedDate: addDaysISO(4),
      items: [
        { inventoryItemId: 'inv-04', description: 'NEEV Branded Student ID Card Lanyards & Holders', qty: 250, unitCost: 65 },
        { inventoryItemId: 'inv-05', description: 'Whiteboard Markers & Classroom Stationery Kit', qty: 40, unitCost: 180 },
      ],
      totalAmount: 23450, paidAmount: 0, workflowStatus: 'PO Issued',
    },
  ];

  // Inventory Items
  const inventoryItems: InventoryItem[] = [
    { id: 'inv-01', sku: 'MOD-JEE-26', name: 'IIT-JEE Integrated Study Module Set (12 Books)', category: 'Study Modules', uom: 'Set', branchId: 'br-sonipat-main', storageLocation: 'Store Room A · Rack 1', purchaseCost: 950, sellingPrice: 1800, currentStock: 84, minStockLevel: 25, damagedQty: 2, allowNegativeOverride: false },
    { id: 'inv-02', sku: 'MOD-NEET-26', name: 'NEET UG NCERT+ Exemplar Biology & Chem Modules', category: 'Study Modules', uom: 'Set', branchId: 'br-sonipat-main', storageLocation: 'Store Room A · Rack 2', purchaseCost: 890, sellingPrice: 1700, currentStock: 18, minStockLevel: 25, damagedQty: 1, allowNegativeOverride: false },
    { id: 'inv-03', sku: 'OMR-PACK-100', name: 'Optical Mark Recognition (OMR) 200-Q Answer Sheets', category: 'Test Papers', uom: 'Pack', branchId: 'br-sonipat-main', storageLocation: 'Exam Cell Cabinet 1', purchaseCost: 450, sellingPrice: 0, currentStock: 42, minStockLevel: 15, damagedQty: 0, allowNegativeOverride: false },
    { id: 'inv-04', sku: 'ID-NEEV-26', name: 'Student Smart ID Cards & Navy Lanyard', category: 'ID Cards', uom: 'Piece', branchId: 'br-sonipat-main', storageLocation: 'Front Office Store', purchaseCost: 65, sellingPrice: 0, currentStock: 310, minStockLevel: 50, damagedQty: 4, allowNegativeOverride: false },
    { id: 'inv-05', sku: 'STN-MARK-BOX', name: 'Classroom Whiteboard Marker & Duster Kit', category: 'Office Supplies', uom: 'Pack', branchId: 'br-sonipat-main', storageLocation: 'Faculty Lounge Rack', purchaseCost: 180, sellingPrice: 0, currentStock: 12, minStockLevel: 15, damagedQty: 0, allowNegativeOverride: false },
    { id: 'inv-06', sku: 'UNI-HOOD-26', name: 'NEEV Student Polo & Hoodie Kit (Navy/Gold)', category: 'Student Uniforms', uom: 'Set', branchId: 'br-sonipat-main', storageLocation: 'Store Room B · Shelf 3', purchaseCost: 680, sellingPrice: 950, currentStock: 48, minStockLevel: 20, damagedQty: 0, allowNegativeOverride: false },
  ];

  const stockMovements: StockMovement[] = [
    { id: 'sm-01', date: addDaysISO(-5), inventoryItemId: 'inv-01', branchId: 'br-sonipat-main', type: 'Receipt (GRN)', quantityDelta: 60, referenceCode: 'GRN-26-014', remarks: 'Received from Sonipat Offset Press', actorName: 'Harish Garg' },
    { id: 'sm-02', date: addDaysISO(-2), inventoryItemId: 'inv-01', branchId: 'br-sonipat-main', type: 'Issue to Student', quantityDelta: -1, referenceCode: 'NEEV-26-1001', remarks: 'Issued to Aarav Sharma (Batch JEE-12A)', actorName: 'Harish Garg' },
  ];

  const materialIssues: StudentMaterialIssue[] = [
    { id: 'mis-01', date: addDaysISO(-2), studentId: 'stu-001', batchId: 'bat-01', inventoryItemId: 'inv-01', quantity: 1, issuedBy: 'Harish Garg' },
    { id: 'mis-02', date: addDaysISO(-2), studentId: 'stu-002', batchId: 'bat-01', inventoryItemId: 'inv-01', quantity: 1, issuedBy: 'Harish Garg' },
  ];

  // Fixed Assets & Maintenance
  const assets: FixedAsset[] = [
    { id: 'ast-01', assetCode: 'NEEV-AST-101', name: 'BenQ 75" Interactive 4K Smart Board (Hall 1)', category: 'Smart Boards', branchId: 'br-sonipat-main', purchaseDate: '2024-06-15', purchaseValue: 215000, depreciationRatePercent: 15, assignedLocation: 'Room 101 · Aryabhata Hall', assignedEmployeeName: 'Dr. Vikramaditya Verma', warrantyUntil: '2027-06-15', condition: 'Excellent' },
    { id: 'ast-02', assetCode: 'NEEV-AST-102', name: 'BenQ 75" Interactive 4K Smart Board (Hall 2)', category: 'Smart Boards', branchId: 'br-sonipat-main', purchaseDate: '2024-06-15', purchaseValue: 215000, depreciationRatePercent: 15, assignedLocation: 'Room 102 · Ramanujan Hall', assignedEmployeeName: 'Prof. Anjali Deshmukh', warrantyUntil: '2027-06-15', condition: 'Good' },
    { id: 'ast-03', assetCode: 'NEEV-AST-103', name: 'Daikin 2-Ton Inverter Split AC Unit #04', category: 'Air Conditioners', branchId: 'br-sonipat-main', purchaseDate: '2023-04-10', purchaseValue: 58000, depreciationRatePercent: 10, assignedLocation: 'Room 103 · Curie Bio Hall', assignedEmployeeName: 'Rohit Verma', warrantyUntil: '2026-04-10', condition: 'Needs Service' },
    { id: 'ast-04', assetCode: 'NEEV-AST-104', name: 'CBT Computer Lab Terminals (Batch of 20 PCs)', category: 'Computers', branchId: 'br-sonipat-main', purchaseDate: '2025-01-20', purchaseValue: 640000, depreciationRatePercent: 20, assignedLocation: '2nd Floor CBT Assessment Lab', assignedEmployeeName: 'Siddharth Malik', warrantyUntil: '2028-01-20', condition: 'Excellent' },
    { id: 'ast-05', assetCode: 'NEEV-AST-105', name: 'Canon iR-ADV High-Speed Duplex Copier & OMR Scanner', category: 'Printers', branchId: 'br-sonipat-main', purchaseDate: '2024-08-12', purchaseValue: 165000, depreciationRatePercent: 15, assignedLocation: 'Exam & Print Cell', assignedEmployeeName: 'Harish Garg', warrantyUntil: '2027-08-12', condition: 'Good' },
  ];

  const maintenanceRequests: MaintenanceRequest[] = [
    { id: 'mnt-01', ticketCode: 'MNT-26-011', assetId: 'ast-03', branchId: 'br-sonipat-main', reportedDate: addDaysISO(-2), issue: 'Cooling coil gas top-up & filter deep clean required before summer batches', technicianName: 'Sonipat CoolCare Services', estimatedCost: 3500, status: 'Technician Assigned' },
  ];

  // Library Books & Transactions
  const libraryBooks: LibraryBook[] = [
    { id: 'lib-01', isbn: '978-8177091878', barcodeCode: 'NEEV-LIB-0001', title: 'Concepts of Physics (Vol 1 & 2) — H.C. Verma', author: 'Dr. H.C. Verma', subject: 'Physics', branchId: 'br-sonipat-main', totalCopies: 18, availableCopies: 16, shelfLocation: 'Shelf P-01', finePerDayInr: 10 },
    { id: 'lib-02', isbn: '978-9352836512', barcodeCode: 'NEEV-LIB-0002', title: 'Problems in General Physics — I.E. Irodov', author: 'I.E. Irodov', subject: 'Physics', branchId: 'br-sonipat-main', totalCopies: 10, availableCopies: 9, shelfLocation: 'Shelf P-02', finePerDayInr: 10 },
    { id: 'lib-03', isbn: '978-8193399415', barcodeCode: 'NEEV-LIB-0003', title: 'Organic Chemistry for JEE — M.S. Chouhan', author: 'M.S. Chouhan', subject: 'Chemistry', branchId: 'br-sonipat-main', totalCopies: 14, availableCopies: 13, shelfLocation: 'Shelf C-01', finePerDayInr: 10 },
    { id: 'lib-04', isbn: '978-8194112921', barcodeCode: 'NEEV-LIB-0004', title: 'Objective NCERT at your Fingertips — Biology', author: 'MTG Editorial', subject: 'Biology', branchId: 'br-sonipat-main', totalCopies: 16, availableCopies: 16, shelfLocation: 'Shelf B-01', finePerDayInr: 10 },
    { id: 'lib-05', isbn: '978-9353162849', barcodeCode: 'NEEV-LIB-0005', title: 'Higher Algebra & Coordinate Geometry — S.L. Loney / Hall & Knight', author: 'Hall & Knight', subject: 'Mathematics', branchId: 'br-sonipat-main', totalCopies: 12, availableCopies: 12, shelfLocation: 'Shelf M-01', finePerDayInr: 10 },
  ];

  const libraryTransactions: LibraryTransaction[] = [
    { id: 'ltx-01', bookId: 'lib-01', copyCode: 'NEEV-LIB-0001-C01', studentId: 'stu-001', issueDate: addDaysISO(-9), dueDate: addDaysISO(5), fineInr: 0, status: 'Issued' },
    { id: 'ltx-02', bookId: 'lib-02', copyCode: 'NEEV-LIB-0002-C01', studentId: 'stu-002', issueDate: addDaysISO(-20), dueDate: addDaysISO(-6), fineInr: 60, status: 'Overdue' },
  ];

  // Visitors & Front Office
  const visitors: VisitorRecord[] = [
    { id: 'vis-01', visitorCode: 'VIS-26-401', branchId: 'br-sonipat-main', date: todayISO(), name: 'Manoj Ahlawat', phone: '+91 98124 77102', purpose: 'Walk-in Admission Enquiry', personToMeet: 'Priya Hooda', checkInTime: '10:15', checkOutTime: '10:55', notes: 'Enquired for Class 11 NEET Alpha batch', type: 'Visitor' },
    { id: 'vis-02', visitorCode: 'VIS-26-402', branchId: 'br-sonipat-main', date: todayISO(), name: 'Rajesh Sharma (Parent)', phone: '+91 98120 22001', purpose: 'Parent Meeting', personToMeet: 'Dr. Vikramaditya Verma', checkInTime: '11:20', notes: 'Scheduled PTM check-in', type: 'Visitor' },
    { id: 'vis-03', visitorCode: 'TEL-26-109', branchId: 'br-sonipat-main', date: todayISO(), name: 'Sunita Malik', phone: '+91 98963 11402', purpose: 'Walk-in Admission Enquiry', personToMeet: 'Counselling Desk', checkInTime: '12:05', notes: 'Telephone enquiry for NEEV-TSE Scholarship admit card', type: 'Phone Enquiry' },
    { id: 'vis-04', visitorCode: 'DOC-26-082', branchId: 'br-sonipat-main', date: addDaysISO(-1), name: 'BlueDart Express Courier', phone: '+91 98100 00112', purpose: 'Courier / Document', personToMeet: 'Suresh Jindal', checkInTime: '14:30', checkOutTime: '14:35', notes: 'Incoming CBSE Affiliation & Bank KYC envelope', type: 'Document In/Out' },
  ];

  // Marketing Campaigns & Referrals
  const campaigns: MarketingCampaign[] = [
    { id: 'cmp-01', code: 'CMP-NTSE-26', name: 'NEEV-TSE 2026 Sonipat Schools Drive', source: 'Scholarship Exam', branchId: 'br-sonipat-main', startDate: addDaysISO(-45), endDate: addDaysISO(20), budgetInr: 120000, spendInr: 92000, leadsGenerated: 310, admissionsConverted: 48, status: 'Active' },
    { id: 'cmp-02', code: 'CMP-META-26', name: 'Sonipat & NCR JEE/NEET Instagram Reels', source: 'Instagram', branchId: 'br-sonipat-main', startDate: addDaysISO(-30), endDate: addDaysISO(30), budgetInr: 75000, spendInr: 54000, leadsGenerated: 165, admissionsConverted: 22, status: 'Active' },
    { id: 'cmp-03', code: 'CMP-GOOG-26', name: 'Google Search — Best Coaching Sonipat', source: 'Google', branchId: 'br-sonipat-main', startDate: addDaysISO(-60), endDate: addDaysISO(60), budgetInr: 90000, spendInr: 68000, leadsGenerated: 140, admissionsConverted: 26, status: 'Active' },
    { id: 'cmp-04', code: 'CMP-REF-26', name: 'Student Ambassador Referral Bonus Program', source: 'Student Referral', branchId: 'br-sonipat-main', startDate: addDaysISO(-60), endDate: addDaysISO(90), budgetInr: 50000, spendInr: 25000, leadsGenerated: 62, admissionsConverted: 19, status: 'Active' },
  ];

  const referrals: ReferralRecord[] = [
    { id: 'ref-01', referrerStudentId: 'stu-001', referredStudentName: 'Raghav Dahiya', referredPhone: '+91 98126 55110', targetCourse: 'IIT-JEE 2-Year Integrated', status: 'Reward Credited', rewardAmountInr: 2500, createdAt: addDaysISO(-18) },
    { id: 'ref-02', referrerStudentId: 'stu-002', referredStudentName: 'Kavya Deswal', referredPhone: '+91 98128 33409', targetCourse: 'Foundation Class 10 Olympiad', status: 'Admitted', rewardAmountInr: 2500, createdAt: addDaysISO(-4) },
  ];

  // Centralized Approvals (with Segregation of Duties)
  const approvals: ApprovalRequest[] = [
    {
      id: 'apr-001', requestCode: 'APR-26-091', category: 'Expense Request',
      title: 'Digital Marketing Spend — Meta & Google Dec Campaign',
      description: 'Submitted by Priya Hooda for Sector-14 NEEV-TSE campaign lead generation.',
      branchId: 'br-sonipat-main', amountInr: 45000,
      requestedByUserId: 'usr-counsellor-1', requestedByName: 'Priya Hooda', requestedAt: addDaysISO(-1),
      approverRole: 'accountant', enforceSegregationOfDuties: true, status: 'Pending',
      referenceModule: 'finance', referenceId: 'exp-004',
      history: [{ actorName: 'Priya Hooda', actorRole: 'counsellor', action: 'Submitted', comment: 'Invoice attached for Meta & Google ads', timestamp: addDaysISO(-1) }],
    },
    {
      id: 'apr-002', requestCode: 'APR-26-092', category: 'Scholarship Waiver',
      title: '50% Merit Fee Waiver — Kabir Sangwan (NEEV-TSE Rank 4)',
      description: 'Approve additional 50% scholarship discount (INR 46,000) on 2-Year JEE fee structure.',
      branchId: 'br-sonipat-main', amountInr: 46000,
      requestedByUserId: 'usr-counsellor-1', requestedByName: 'Priya Hooda', requestedAt: addDaysISO(-2),
      approverRole: 'owner', enforceSegregationOfDuties: true, status: 'Pending',
      referenceModule: 'admissions', referenceId: 'adm-app-01',
      history: [{ actorName: 'Priya Hooda', actorRole: 'counsellor', action: 'Submitted', comment: 'Scored 216/240 in NEEV-TSE', timestamp: addDaysISO(-2) }],
    },
    {
      id: 'apr-003', requestCode: 'APR-26-093', category: 'Employee Leave',
      title: 'Faculty Academic Seminar Leave — Prof. Anjali Deshmukh',
      description: '2-day academic leave to attend NCERT Chemistry Curriculum Seminar in Delhi.',
      branchId: 'br-sonipat-main',
      requestedByUserId: 'usr-faculty-1', requestedByName: 'Prof. Anjali Deshmukh', requestedAt: addDaysISO(-2),
      approverRole: 'hr_manager', enforceSegregationOfDuties: true, status: 'Pending',
      referenceModule: 'hr', referenceId: 'lv-01',
      history: [{ actorName: 'Prof. Anjali Deshmukh', actorRole: 'faculty', action: 'Submitted', comment: 'Substitute arranged with Er. Vikram', timestamp: addDaysISO(-2) }],
    },
  ];

  // Posted Double-Entry Journal Entries matching actual DB sums!
  const journalEntries: JournalEntry[] = [
    {
      id: 'jv-init-billed',
      entryNumber: 'JV-2026-0001',
      date: '2026-04-15',
      branchId: 'br-sonipat-main',
      financialYearId: 'fy-26-27',
      voucherType: 'Invoice',
      referenceModule: 'fees',
      narration: `Academic Session 2026-27 net tuition & material fee billed across ${base.students.length} enrolled students`,
      status: 'Posted',
      lines: [
        { id: 'jl-1', accountId: 'acc-1100', description: 'Student Fees Receivable (Net of Scholarships)', debit: totalBilledCohort, credit: 0 },
        { id: 'jl-2', accountId: 'acc-4010', description: 'Tuition & Coaching Program Income', debit: 0, credit: Math.round(totalBilledCohort * 0.88) },
        { id: 'jl-3', accountId: 'acc-4020', description: 'Admission & Registration Income', debit: 0, credit: Math.round(totalBilledCohort * 0.06) },
        { id: 'jl-4', accountId: 'acc-4030', description: 'Study Material & Test Series Income', debit: 0, credit: totalBilledCohort - Math.round(totalBilledCohort * 0.88) - Math.round(totalBilledCohort * 0.06) },
      ],
      createdBy: 'Suresh Jindal',
      approvedBy: 'Raghavendra Singhania',
      postedAt: '2026-04-15T10:30:00Z',
    },
    {
      id: 'jv-init-receipts',
      entryNumber: 'JV-2026-0002',
      date: addDaysISO(-4),
      branchId: 'br-sonipat-main',
      financialYearId: 'fy-26-27',
      voucherType: 'Receipt',
      referenceModule: 'payments',
      narration: `Verified fee collections (${verifiedPayments.length} receipts via UPI, Bank & Cash)`,
      status: 'Posted',
      lines: [
        { id: 'jl-5', accountId: 'acc-1020', description: 'HDFC Bank Deposits (UPI / Card / NetBanking / Transfer)', debit: totalCollectedBank, credit: 0 },
        { id: 'jl-6', accountId: 'acc-1010', description: 'Cash Counter Collections', debit: totalCollectedCash, credit: 0 },
        { id: 'jl-7', accountId: 'acc-1100', description: 'Receivable Settled by Students/Parents', debit: 0, credit: totalCollectedBank + totalCollectedCash },
      ],
      createdBy: 'Suresh Jindal',
      approvedBy: 'Suresh Jindal',
      postedAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    },
    {
      id: 'jv-payroll-nov-liab',
      entryNumber: 'JV-2026-0003',
      date: addDaysISO(-13),
      branchId: 'br-sonipat-main',
      financialYearId: 'fy-26-27',
      voucherType: 'Payroll',
      referenceModule: 'payroll',
      referenceId: 'pr-2026-11',
      narration: 'November 2026 Payroll Liability & Configurable Statutory Deductions Accrual',
      status: 'Posted',
      lines: [
        { id: 'jl-8', accountId: 'acc-5010', description: 'Gross Faculty & Staff Payroll Expense (Nov 2026)', debit: novGross, credit: 0 },
        { id: 'jl-9', accountId: 'acc-2020', description: 'Net Salaries Payable to Employees', debit: 0, credit: novNet },
        { id: 'jl-10', accountId: 'acc-2030', description: 'Configurable Statutory / TDS Deductions Payable', debit: 0, credit: novDed },
      ],
      createdBy: 'Kavita Ahlawat',
      approvedBy: 'Raghavendra Singhania',
      postedAt: new Date(Date.now() - 86400000 * 13).toISOString(),
    },
    {
      id: 'jv-payroll-nov-pay',
      entryNumber: 'JV-2026-0004',
      date: addDaysISO(-12),
      branchId: 'br-sonipat-main',
      financialYearId: 'fy-26-27',
      voucherType: 'Payment',
      referenceModule: 'payroll',
      referenceId: 'pr-2026-11',
      narration: 'Disbursement of November 2026 Staff & Faculty Salaries via HDFC NEFT',
      status: 'Posted',
      lines: [
        { id: 'jl-11', accountId: 'acc-2020', description: 'Salaries Payable Cleared', debit: novNet, credit: 0 },
        { id: 'jl-12', accountId: 'acc-1020', description: 'Paid via HDFC Bank Current A/c', debit: 0, credit: novNet },
      ],
      createdBy: 'Suresh Jindal',
      approvedBy: 'Raghavendra Singhania',
      postedAt: new Date(Date.now() - 86400000 * 12).toISOString(),
    },
    {
      id: 'jv-exp-001',
      entryNumber: 'JV-2026-0005',
      date: addDaysISO(-10),
      branchId: 'br-sonipat-main',
      financialYearId: 'fy-26-27',
      voucherType: 'Expense',
      referenceModule: 'expenses',
      referenceId: 'exp-001',
      narration: 'Sector-14 Campus Rent Paid (Bharat Hospital Complex Trust)',
      status: 'Posted',
      lines: [
        { id: 'jl-13', accountId: 'acc-5020', description: 'Monthly Campus Lease Rent', debit: 145000, credit: 0 },
        { id: 'jl-14', accountId: 'acc-1020', description: 'HDFC Bank Transfer', debit: 0, credit: 145000 },
      ],
      createdBy: 'Suresh Jindal',
      approvedBy: 'Meenakshi Deswal',
      postedAt: new Date(Date.now() - 86400000 * 10).toISOString(),
    },
    {
      id: 'jv-exp-002',
      entryNumber: 'JV-2026-0006',
      date: addDaysISO(-6),
      branchId: 'br-sonipat-main',
      financialYearId: 'fy-26-27',
      voucherType: 'Expense',
      referenceModule: 'expenses',
      referenceId: 'exp-002',
      narration: 'Electricity & Smart Classroom Power Bill Paid (UHBVN)',
      status: 'Posted',
      lines: [
        { id: 'jl-15', accountId: 'acc-5030', description: 'Electricity Utilities', debit: 38400, credit: 0 },
        { id: 'jl-16', accountId: 'acc-1020', description: 'UPI Settlement via HDFC Bank', debit: 0, credit: 38400 },
      ],
      createdBy: 'Suresh Jindal',
      approvedBy: 'Nitin Sangwan',
      postedAt: new Date(Date.now() - 86400000 * 6).toISOString(),
    },
    {
      id: 'jv-exp-003',
      entryNumber: 'JV-2026-0007',
      date: addDaysISO(-3),
      branchId: 'br-sonipat-main',
      financialYearId: 'fy-26-27',
      voucherType: 'Expense',
      referenceModule: 'expenses',
      referenceId: 'exp-003',
      narration: 'OMR Answer Sheets & JEE Booklet Series #04 Printing Paid',
      status: 'Posted',
      lines: [
        { id: 'jl-17', accountId: 'acc-5040', description: 'Printing & Test Material Consumption', debit: 64000, credit: 0 },
        { id: 'jl-18', accountId: 'acc-1020', description: 'HDFC Bank NEFT to Sonipat Offset Press', debit: 0, credit: 64000 },
      ],
      createdBy: 'Suresh Jindal',
      approvedBy: 'Meenakshi Deswal',
      postedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    },
    {
      id: 'jv-po-001',
      entryNumber: 'JV-2026-0008',
      date: addDaysISO(-5),
      branchId: 'br-sonipat-main',
      financialYearId: 'fy-26-27',
      voucherType: 'Payment',
      referenceModule: 'procurement',
      referenceId: 'po-001',
      narration: 'PO-NEEV-26-014 Goods Received into Inventory & Vendor Paid',
      status: 'Posted',
      lines: [
        { id: 'jl-19', accountId: 'acc-1200', description: 'Study Modules & OMR Packs Stock Added', debit: 66000, credit: 0 },
        { id: 'jl-20', accountId: 'acc-1020', description: 'Paid Sonipat Offset Press', debit: 0, credit: 66000 },
      ],
      createdBy: 'Suresh Jindal',
      approvedBy: 'Meenakshi Deswal',
      postedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    },
  ];

  const bankReconciliations: BankReconciliationItem[] = [
    { id: 'br-rec-01', bankAccountId: 'bnk-hdfc', date: addDaysISO(-12), particulars: 'NEFT BATCH PAYROLL NOV26', referenceNo: 'UTR-HDFC-882104', amount: -novNet, matchedJournalEntryId: 'jv-payroll-nov-pay', reconciled: true },
    { id: 'br-rec-02', bankAccountId: 'bnk-hdfc', date: addDaysISO(-10), particulars: 'RTGS BHARAT HOSPITAL RENT', referenceNo: 'UTR-HDFC-882491', amount: -145000, matchedJournalEntryId: 'jv-exp-001', reconciled: true },
    { id: 'br-rec-03', bankAccountId: 'bnk-hdfc', date: addDaysISO(-4), particulars: 'RAZORPAY SETTLEMENT FEE BATCH', referenceNo: 'RZP-STL-99102', amount: 185000, matchedJournalEntryId: 'jv-init-receipts', reconciled: true },
    { id: 'br-rec-04', bankAccountId: 'bnk-hdfc', date: addDaysISO(-1), particulars: 'NEFT FEE DEPOSIT - PAR-014', referenceNo: 'NEFT-904218', amount: 42500, reconciled: false },
  ];

  const commTemplates: CommunicationTemplate[] = [
    { id: 'tpl-01', name: 'Installment Due Reminder (7 Days)', channel: 'WhatsApp (Simulated)', category: 'Fee Reminder', subject: 'Upcoming Fee Installment Reminder', body: 'Dear Parent, Reminder that your ward’s NEEV tuition installment of {{amount}} is due on {{dueDate}}. Pay online via Parent Portal. Reply STOP to opt out.' },
    { id: 'tpl-02', name: 'Daily Absence Alert', channel: 'SMS', category: 'Attendance Alert', subject: 'NEEV Attendance Alert', body: 'Dear Parent, {{studentName}} was marked absent for today’s classroom lecture at NEEV Sonipat. Contact +91 83548 57000 for queries.' },
    { id: 'tpl-03', name: 'Major CBT Result Published', channel: 'Email', category: 'Exam Notice', subject: 'NEEV Test Result & Rank Card Live', body: 'The result and chapter-wise accuracy report for {{examName}} is now published in Student & Parent Portals.' },
    { id: 'tpl-04', name: 'NEEV-TSE Counselling Follow-Up', channel: 'In-App', category: 'Admission Follow-up', subject: 'Scholarship Counselling Invite', body: 'Your NEEV-TSE score qualifies for a merit scholarship counselling session at Sector-14 Campus.' },
  ];

  const commLogs: CommunicationLog[] = [
    { id: 'clog-01', sentAt: addDaysISO(-1), channel: 'WhatsApp (Simulated)', audienceLabel: 'Overdue Fee Cohort (18 Parents)', recipientCount: 18, subject: 'Installment Due Reminder', previewText: 'Reminder that your ward’s NEEV tuition installment is due soon. Reply STOP to opt out.', status: 'Simulated Delivered', sentBy: 'Suresh Jindal' },
    { id: 'clog-02', sentAt: todayISO(), channel: 'In-App', audienceLabel: 'All Active Students (120)', recipientCount: 120, subject: 'All-India Pattern JEE Mock Test #04 Live', previewText: 'Launch the CBT simulator from your Student Portal before Sunday 8:00 PM.', status: 'Simulated Delivered', sentBy: 'Dr. Anirudh Kulkarni' },
  ];

  const documents: ManagedDocument[] = [
    { id: 'doc-01', docNumber: 'DOC-NEEV-26-0001', title: 'Campus Lease Agreement — Sector-14 Sonipat', category: 'Contract', ownerName: 'Raghavendra Singhania', branchId: 'br-sonipat-main', accessRoles: ['owner', 'super_admin', 'institute_admin', 'accountant'], version: 'v2.1', uploadedAt: '2026-04-01', expiryDate: '2029-03-31' },
    { id: 'doc-02', docNumber: 'DOC-NEEV-26-0002', title: 'NEEV Employee Handbook & Academic Code of Conduct', category: 'Institute Policy', ownerName: 'Kavita Ahlawat', branchId: 'br-sonipat-main', accessRoles: ['owner', 'super_admin', 'institute_admin', 'hr_manager', 'faculty', 'employee'], version: 'v3.0', uploadedAt: '2026-04-05' },
    { id: 'doc-03', docNumber: 'DOC-NEEV-26-0003', title: 'Aarav Sharma — Class 12 Admission & KYC Pack', category: 'Admission Form', ownerName: 'Aarav Sharma', branchId: 'br-sonipat-main', accessRoles: ['owner', 'institute_admin', 'counsellor', 'student', 'parent'], version: 'v1.0', uploadedAt: '2026-04-12' },
    { id: 'doc-04', docNumber: 'DOC-NEEV-26-0004', title: 'November 2026 Consolidated Payroll Register', category: 'Payslip', ownerName: 'Kavita Ahlawat', branchId: 'br-sonipat-main', accessRoles: ['owner', 'hr_manager', 'accountant'], version: 'v1.0', uploadedAt: addDaysISO(-12) },
  ];

  const tasks: ErpTask[] = [
    { id: 'tsk-01', title: 'Approve Meta & Google December Marketing Expense (INR 45,000)', module: 'approvals', assignedToRole: 'accountant', assignedToName: 'Suresh Jindal', dueDate: addDaysISO(2), priority: 'High', completed: false },
    { id: 'tsk-02', title: 'Verify 3 Pending OMR & UPI Fee Receipts in Bank Reconciliation', module: 'finance', assignedToRole: 'accountant', assignedToName: 'Suresh Jindal', dueDate: addDaysISO(1), priority: 'High', completed: false },
    { id: 'tsk-03', title: 'Order NEET UG Biology Module Batch (Stock below min threshold 25)', module: 'inventory', assignedToRole: 'inventory_manager', assignedToName: 'Harish Garg', dueDate: addDaysISO(3), priority: 'Medium', completed: false },
    { id: 'tsk-04', title: 'Prepare December 2026 Draft Payroll Run & Attendance Freeze', module: 'payroll', assignedToRole: 'hr_manager', assignedToName: 'Kavita Ahlawat', dueDate: addDaysISO(6), priority: 'High', completed: false },
    { id: 'tsk-05', title: 'Review 8 Students Flagged in JEE Rotational Dynamics Intervention List', module: 'examinations', assignedToRole: 'academic_coordinator', assignedToName: 'Dr. Anirudh Kulkarni', dueDate: addDaysISO(4), priority: 'Medium', completed: false },
  ];

  const lessonPlans: LessonPlan[] = [
    { id: 'lp-01', courseId: 'crs-jee-2y', subjectName: 'Physics', chapter: 'Rotational Dynamics & Moment of Inertia', facultyId: 'fac-001', plannedHours: 18, completedHours: 14, targetDate: addDaysISO(8), status: 'On Track' },
    { id: 'lp-02', courseId: 'crs-jee-2y', subjectName: 'Chemistry', chapter: 'Ionic Equilibrium & Buffer Solutions', facultyId: 'fac-002', plannedHours: 14, completedHours: 14, targetDate: addDaysISO(-2), status: 'Completed' },
    { id: 'lp-03', courseId: 'crs-jee-2y', subjectName: 'Mathematics', chapter: 'Definite Integration & Area Under Curves', facultyId: 'fac-003', plannedHours: 20, completedHours: 11, targetDate: addDaysISO(5), status: 'Behind Schedule' },
    { id: 'lp-04', courseId: 'crs-neet-2y', subjectName: 'Biology', chapter: 'Molecular Basis of Inheritance (NCERT Line-by-Line)', facultyId: 'fac-004', plannedHours: 16, completedHours: 15, targetDate: addDaysISO(3), status: 'On Track' },
  ];

  const examHallPlans: ExamHallPlan[] = [
    {
      id: 'ehp-01',
      examId: base.examinations[0]?.id || 'exm-01',
      classroomId: base.classrooms[0]?.id || 'room-01',
      invigilatorFacultyId: base.faculty[0]?.id || 'fac-001',
      seatRange: 'NEEV-26-1001 to NEEV-26-1040 (Seats A1–E8)',
      recheckRequests: [
        { studentId: 'stu-001', questionNo: 14, reason: 'Integer rounding check for rotational kinetic energy', status: 'Pending' },
      ],
    },
  ];

  const lifecycleEvents: StudentLifecycleEvent[] = base.students.slice(0, 10).map((s, idx) => ({
    id: `lce-${idx + 1}`,
    studentId: s.id,
    date: s.enrollmentDate,
    type: 'Lifecycle',
    title: 'Admission Confirmed & Batch Enrolled',
    notes: `Completed enquiry -> application -> enrollment workflow into ${s.currentClass}.`,
    actorName: 'Priya Hooda',
  }));

  // Enrich existing enquiries & students cleanly with ERP linkage
  const enrichedStudents = base.students.map((s, i) => ({
    ...s,
    branchId: s.branchId || (i % 7 === 0 ? 'br-model-town' : 'br-sonipat-main'),
    lifecycleStage: s.lifecycleStage || (s.status === 'Archived' ? 'Withdrawn' : 'Active Student'),
    previousSchool: s.previousSchool || (i % 2 === 0 ? 'Delhi Public School, Sonipat' : 'Hindu Vidyapeeth, Sonipat'),
  }));

  const sources: MarketingCampaign['source'][] = ['Website', 'Instagram', 'Google', 'Walk-in', 'Scholarship Exam', 'Student Referral'];
  const enrichedEnquiries = base.enquiries.map((e, i) => ({
    ...e,
    marketingSource: e.marketingSource || sources[i % sources.length],
    campaignId: e.campaignId || campaigns[i % campaigns.length].id,
    leadScore: e.leadScore ?? 65 + (i % 30),
    branchId: e.branchId || 'br-sonipat-main',
  }));

  return {
    enrichedStudents,
    enrichedEnquiries,
    branches,
    academicSessions,
    financialYears,
    financialPeriods,
    permissions: DEFAULT_ROLE_PERMISSIONS,
    tasks,
    lifecycleEvents,
    accounts,
    journalEntries,
    bankAccounts,
    bankReconciliations,
    feeStructures,
    invoices,
    expenseCategories,
    expenses,
    departments,
    designations,
    employees,
    employeeAttendance,
    holidays,
    jobOpenings,
    payrollRuns,
    salaryAdvances,
    vendors,
    purchaseOrders,
    inventoryItems,
    stockMovements,
    materialIssues,
    assets,
    maintenanceRequests,
    libraryBooks,
    libraryTransactions,
    visitors,
    campaigns,
    referrals,
    approvals,
    commTemplates,
    commLogs,
    documents,
    lessonPlans,
    examHallPlans,
  };
}
