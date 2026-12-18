// Enterprise ERP domain models for NEEV The Foundation
import type { EnquiryStage, UserRole } from './index';

export type ErpModuleKey =
  | 'executive'
  | 'admissions'
  | 'students'
  | 'academics'
  | 'examinations'
  | 'finance'
  | 'hr'
  | 'payroll'
  | 'procurement'
  | 'inventory'
  | 'assets'
  | 'library'
  | 'front_office'
  | 'communication'
  | 'marketing'
  | 'documents'
  | 'approvals'
  | 'reports'
  | 'branches'
  | 'admin'
  | 'employee_self_service';

export type PermissionAction =
  | 'view'
  | 'create'
  | 'edit'
  | 'archive'
  | 'export'
  | 'approve'
  | 'publish'
  | 'manage';

export type RolePermissionMatrix = Record<UserRole, Partial<Record<ErpModuleKey, PermissionAction[]>>>;

// ==========================================
// Branches, Academic Sessions & Fiscal Years
// ==========================================
export interface Branch {
  id: string;
  code: string;
  name: string;
  city: string;
  address: string;
  phone: string;
  email: string;
  managerName: string;
  isPrimary: boolean;
  status: 'Active' | 'Expansion Planned' | 'Inactive';
  capacityStudents: number;
  monthlyRentInr: number;
}

export interface AcademicSession {
  id: string;
  label: string; // e.g. "2026-27"
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  status: 'Active' | 'Upcoming' | 'Archived';
}

export interface FinancialYear {
  id: string;
  label: string; // e.g. "FY 2026-27"
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  closed: boolean;
}

export interface FinancialPeriod {
  id: string;
  financialYearId: string;
  monthLabel: string; // e.g. "2026-12"
  displayName: string; // e.g. "December 2026"
  locked: boolean;
  lockedBy?: string;
  lockedAt?: string;
}

// ==========================================
// Student Lifecycle Extensions
// ==========================================
export type StudentLifecycleStage =
  | 'Enquiry'
  | 'Application'
  | 'Admission'
  | 'Enrollment'
  | 'Active Student'
  | 'Course Completion'
  | 'Alumni'
  | 'Withdrawn';

export interface StudentLifecycleEvent {
  id: string;
  studentId: string;
  date: string;
  type:
    | 'Lifecycle'
    | 'Promotion'
    | 'Batch Transfer'
    | 'Course Transfer'
    | 'Branch Transfer'
    | 'Disciplinary'
    | 'Counselling'
    | 'Withdrawal'
    | 'Re-enrollment';
  title: string;
  notes: string;
  actorName: string;
}

// ==========================================
// Double-Entry Accounting & Fee Management
// ==========================================
export type AccountCategory = 'Asset' | 'Liability' | 'Equity' | 'Income' | 'Expense';

export interface Account {
  id: string;
  code: string; // e.g. "1010", "4010"
  name: string;
  category: AccountCategory;
  subType:
    | 'Cash'
    | 'Bank'
    | 'Receivable'
    | 'Inventory'
    | 'Fixed Asset'
    | 'Payable'
    | 'Tax / Statutory Payable'
    | 'Deferred Income'
    | 'Capital'
    | 'Retained Earnings'
    | 'Fee Income'
    | 'Other Income'
    | 'Operating Expense'
    | 'Payroll Expense'
    | 'Depreciation';
  openingBalance: number; // positive normal balance
  isSystem: boolean;
  active: boolean;
}

export type JournalStatus = 'Draft' | 'Pending Approval' | 'Posted' | 'Reversed';

export type JournalVoucherType =
  | 'Receipt'
  | 'Payment'
  | 'Journal'
  | 'Contra'
  | 'Invoice'
  | 'Expense'
  | 'Payroll'
  | 'Credit Note'
  | 'Debit Note'
  | 'Adjustment'
  | 'Reversal';

export interface JournalEntryLine {
  id: string;
  accountId: string;
  description: string;
  debit: number;
  credit: number;
}

export interface JournalEntry {
  id: string;
  entryNumber: string; // e.g., JV-2026-0001
  date: string;
  branchId: string;
  financialYearId: string;
  voucherType: JournalVoucherType;
  referenceModule: string;
  referenceId?: string;
  narration: string;
  status: JournalStatus;
  lines: JournalEntryLine[];
  createdBy: string;
  approvedBy?: string;
  postedAt?: string;
  reversedByEntryId?: string;
  reversesEntryId?: string;
}

export interface BankAccount {
  id: string;
  branchId: string;
  bankName: string;
  accountName: string;
  accountNumberMasked: string;
  ifscCode: string;
  glAccountId: string;
  openingBalance: number;
}

export interface BankReconciliationItem {
  id: string;
  bankAccountId: string;
  date: string;
  particulars: string;
  referenceNo: string;
  amount: number; // + deposit, - withdrawal
  matchedJournalEntryId?: string;
  reconciled: boolean;
}

export interface FeeStructure {
  id: string;
  courseId: string;
  branchId: string;
  academicSession: string;
  admissionFee: number;
  tuitionFee: number;
  registrationFee: number;
  examFee: number;
  studyMaterialFee: number;
  gstApplicable: boolean;
  gstRatePercent: number; // Configurable; default 0 pending tax verification
  lateFeePerDay: number;
  installmentsAllowed: number;
}

export interface FinancialInvoice {
  id: string;
  invoiceNumber: string; // NEEV-INV-26-0001
  studentId: string;
  branchId: string;
  courseId: string;
  issueDate: string;
  dueDate: string;
  items: {
    label: string;
    amount: number;
    taxPercent: number;
  }[];
  grossAmount: number;
  discountAmount: number;
  taxAmount: number;
  netAmount: number;
  paidAmount: number;
  status: 'Draft' | 'Issued' | 'Partial' | 'Paid' | 'Refunded' | 'Cancelled';
  journalEntryId?: string;
}

export interface ExpenseCategoryConfig {
  id: string;
  name:
    | 'Rent'
    | 'Electricity'
    | 'Internet'
    | 'Faculty Expenses'
    | 'Office Supplies'
    | 'Marketing'
    | 'Printing'
    | 'Maintenance'
    | 'Transportation'
    | 'Equipment'
    | 'Miscellaneous';
  glAccountId: string;
  monthlyBudget: number;
}

export type ExpenseWorkflowStatus =
  | 'Draft'
  | 'Submitted'
  | 'Manager Approved'
  | 'Finance Approved'
  | 'Paid'
  | 'Rejected';

export interface ExpenseRecord {
  id: string;
  expenseCode: string;
  branchId: string;
  date: string;
  category: ExpenseCategoryConfig['name'];
  department: string;
  vendorName: string;
  amount: number;
  paymentMethod: 'Bank Transfer' | 'UPI' | 'Cash' | 'Cheque';
  supportingDocName?: string;
  description: string;
  submittedByUserId: string;
  submittedByName: string;
  managerApprovedBy?: string;
  financeApprovedBy?: string;
  status: ExpenseWorkflowStatus;
  journalEntryId?: string;
}

// ==========================================
// HRMS & Payroll
// ==========================================
export type EmployeeCategory =
  | 'Faculty'
  | 'Administration'
  | 'Counsellors'
  | 'Accountants'
  | 'Receptionists'
  | 'Support Staff'
  | 'Management';

export interface Department {
  id: string;
  name: string;
  headName: string;
  branchId: string;
}

export interface Designation {
  id: string;
  title: string;
  departmentId: string;
  level: string;
}

export interface Employee {
  id: string;
  empCode: string;
  name: string;
  category: EmployeeCategory;
  role: UserRole;
  departmentId: string;
  designation: string;
  branchId: string;
  email: string;
  phone: string;
  joiningDate: string;
  contractType: 'Full-Time' | 'Part-Time' | 'Visiting' | 'Contract';
  workSchedule: string;
  status: 'Active' | 'Onboarding' | 'On Leave' | 'Offboarded';
  basicSalary: number;
  hra: number;
  academicAllowance: number;
  pfEnabled: boolean; // configurable statutory rule
  pfPercent: number;
  esiEnabled: boolean;
  esiPercent: number;
  tdsPercent: number;
  leaveBalanceCasual: number;
  leaveBalanceSick: number;
  leaveBalanceEarned: number;
  lastReviewRating?: string;
  linkedFacultyId?: string;
  documents: { name: string; status: 'Verified' | 'Pending'; uploadedAt: string }[];
}

export interface EmployeeAttendanceRecord {
  id: string;
  date: string;
  employeeId: string;
  branchId: string;
  status: 'Present' | 'Absent' | 'Half Day' | 'On Leave' | 'Holiday';
  checkIn?: string;
  checkOut?: string;
  overtimeHours: number;
}

export interface HolidayItem {
  id: string;
  date: string;
  title: string;
  branchId: string; // 'all' or specific branch
  type: 'National' | 'Regional' | 'Institute';
}

export interface JobOpening {
  id: string;
  title: string;
  department: string;
  branchId: string;
  positions: number;
  status: 'Open' | 'Interviewing' | 'Closed';
  applicants: {
    id: string;
    name: string;
    experienceYears: number;
    stage: 'Applied' | 'Shortlisted' | 'Demo Lecture / Interview' | 'Offer Sent' | 'Hired';
    interviewDate?: string;
  }[];
}

export type PayrollStatus = 'Draft' | 'In Review' | 'Approved' | 'Paid';

export interface PayrollItem {
  employeeId: string;
  employeeName: string;
  empCode: string;
  department: string;
  workingDays: number;
  presentDays: number;
  unpaidLeaveDays: number;
  basicSalary: number;
  allowances: number;
  incentivesBonus: number;
  overtimePay: number;
  unpaidLeaveDeduction: number;
  advanceRecovery: number;
  statutoryDeductions: number; // configurable PF/ESI/TDS subject to verification
  otherDeductions: number;
  grossSalary: number;
  netSalary: number;
}

export interface PayrollRun {
  id: string;
  runCode: string;
  monthLabel: string; // e.g. "2026-12"
  monthDisplay: string;
  branchId: string;
  status: PayrollStatus;
  items: PayrollItem[];
  totalGross: number;
  totalDeductions: number;
  totalNet: number;
  createdBy: string;
  approvedBy?: string;
  paidDate?: string;
  liabilityJournalId?: string;
  paymentJournalId?: string;
}

export interface SalaryAdvance {
  id: string;
  employeeId: string;
  amount: number;
  remainingAmount: number;
  issuedDate: string;
  reason: string;
  status: 'Active' | 'Recovered';
}

// ==========================================
// Procurement & Inventory
// ==========================================
export interface Vendor {
  id: string;
  code: string;
  name: string;
  category: 'Printing & Books' | 'IT & Smartboards' | 'Stationery' | 'Facility & Maintenance' | 'Marketing';
  contactPerson: string;
  phone: string;
  email: string;
  gstNumber?: string;
  city: string;
  outstandingPayable: number;
  status: 'Active' | 'Inactive';
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  branchId: string;
  vendorId: string;
  requestedBy: string;
  requestDate: string;
  expectedDate: string;
  items: {
    inventoryItemId?: string;
    description: string;
    qty: number;
    unitCost: number;
  }[];
  totalAmount: number;
  paidAmount: number;
  workflowStatus:
    | 'Purchase Request'
    | 'Approved'
    | 'PO Issued'
    | 'Goods Received'
    | 'Invoiced'
    | 'Paid'
    | 'Returned';
  grnNumber?: string;
  vendorInvoiceNumber?: string;
  journalEntryId?: string;
}

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category:
    | 'Study Modules'
    | 'Books'
    | 'Notebooks'
    | 'Test Papers'
    | 'Stationery'
    | 'Student Uniforms'
    | 'ID Cards'
    | 'Office Supplies';
  uom: 'Set' | 'Piece' | 'Ream' | 'Pack' | 'Book';
  branchId: string;
  storageLocation: string;
  purchaseCost: number;
  sellingPrice: number;
  currentStock: number;
  minStockLevel: number;
  damagedQty: number;
  allowNegativeOverride: boolean;
}

export interface StockMovement {
  id: string;
  date: string;
  inventoryItemId: string;
  branchId: string;
  type: 'Receipt (GRN)' | 'Issue to Student' | 'Issue to Batch' | 'Transfer Out' | 'Transfer In' | 'Damage / Write-off' | 'Adjustment';
  quantityDelta: number;
  referenceCode: string;
  remarks: string;
  actorName: string;
}

export interface StudentMaterialIssue {
  id: string;
  date: string;
  studentId: string;
  batchId: string;
  inventoryItemId: string;
  quantity: number;
  issuedBy: string;
}

// ==========================================
// Assets, Library & Front Office
// ==========================================
export interface FixedAsset {
  id: string;
  assetCode: string;
  name: string;
  category: 'Computers' | 'Laptops' | 'Projectors' | 'Smart Boards' | 'Furniture' | 'Air Conditioners' | 'CCTV Systems' | 'Printers' | 'Lab Equipment';
  branchId: string;
  purchaseDate: string;
  purchaseValue: number;
  depreciationRatePercent: number; // configurable straight-line or WDV
  assignedLocation: string;
  assignedEmployeeName: string;
  warrantyUntil: string;
  condition: 'Excellent' | 'Good' | 'Needs Service' | 'Disposed';
}

export interface MaintenanceRequest {
  id: string;
  ticketCode: string;
  assetId: string;
  branchId: string;
  reportedDate: string;
  issue: string;
  technicianName: string;
  estimatedCost: number;
  status: 'Open' | 'Technician Assigned' | 'In Progress' | 'Completed';
}

export interface LibraryBook {
  id: string;
  isbn: string;
  barcodeCode: string;
  title: string;
  author: string;
  subject: string;
  branchId: string;
  totalCopies: number;
  availableCopies: number;
  shelfLocation: string;
  finePerDayInr: number;
}

export interface LibraryTransaction {
  id: string;
  bookId: string;
  copyCode: string;
  studentId: string;
  issueDate: string;
  dueDate: string;
  returnDate?: string;
  fineInr: number;
  status: 'Issued' | 'Returned' | 'Reserved' | 'Overdue';
}

export interface VisitorRecord {
  id: string;
  visitorCode: string;
  branchId: string;
  date: string;
  name: string;
  phone: string;
  purpose: 'Walk-in Admission Enquiry' | 'Parent Meeting' | 'Vendor Delivery' | 'Courier / Document' | 'Interview' | 'Other';
  personToMeet: string;
  checkInTime: string;
  checkOutTime?: string;
  notes?: string;
  type: 'Visitor' | 'Phone Enquiry' | 'Document In/Out';
}

// ==========================================
// Marketing, Referrals, Approvals, Comms, Docs
// ==========================================
export type MarketingSource =
  | 'Website'
  | 'Instagram'
  | 'Facebook'
  | 'Google'
  | 'Walk-in'
  | 'Student Referral'
  | 'Scholarship Exam'
  | 'Offline Campaign';

export interface MarketingCampaign {
  id: string;
  code: string;
  name: string;
  source: MarketingSource;
  branchId: string;
  startDate: string;
  endDate: string;
  budgetInr: number;
  spendInr: number;
  leadsGenerated: number;
  admissionsConverted: number;
  status: 'Active' | 'Paused' | 'Completed';
}

export interface ReferralRecord {
  id: string;
  referrerStudentId: string;
  referredStudentName: string;
  referredPhone: string;
  targetCourse: string;
  status: 'Pending' | 'Admitted' | 'Reward Credited';
  rewardAmountInr: number;
  createdAt: string;
}

export type ApprovalCategory =
  | 'Student Discount'
  | 'Scholarship Waiver'
  | 'Fee Refund'
  | 'Expense Request'
  | 'Purchase Order'
  | 'Employee Leave'
  | 'Salary Change'
  | 'Payroll Run'
  | 'Journal Adjustment'
  | 'Exam Result Publication';

export interface ApprovalRequest {
  id: string;
  requestCode: string;
  category: ApprovalCategory;
  title: string;
  description: string;
  branchId: string;
  amountInr?: number;
  requestedByUserId: string;
  requestedByName: string;
  requestedAt: string;
  approverRole: UserRole;
  enforceSegregationOfDuties: boolean; // prevents self-approval
  status: 'Pending' | 'Approved' | 'Rejected';
  referenceModule: string;
  referenceId: string;
  history: {
    actorName: string;
    actorRole: UserRole;
    action: 'Submitted' | 'Approved' | 'Rejected';
    comment: string;
    timestamp: string;
  }[];
}

export interface CommunicationTemplate {
  id: string;
  name: string;
  channel: 'In-App' | 'Email' | 'SMS' | 'WhatsApp (Simulated)';
  category: 'Fee Reminder' | 'Attendance Alert' | 'Exam Notice' | 'Admission Follow-up' | 'PTM Reminder';
  subject: string;
  body: string;
}

export interface CommunicationLog {
  id: string;
  sentAt: string;
  channel: 'In-App' | 'Email' | 'SMS' | 'WhatsApp (Simulated)';
  audienceLabel: string;
  recipientCount: number;
  subject: string;
  previewText: string;
  status: 'Simulated Delivered' | 'Scheduled' | 'Opted-Out Skipped';
  sentBy: string;
}

export interface ManagedDocument {
  id: string;
  docNumber: string; // e.g. DOC-NEEV-26-0041
  title: string;
  category:
    | 'Admission Form'
    | 'Student ID'
    | 'Academic Certificate'
    | 'Employee Document'
    | 'Contract'
    | 'Invoice / Receipt'
    | 'Payslip'
    | 'Purchase Document'
    | 'Institute Policy';
  ownerName: string;
  branchId: string;
  accessRoles: UserRole[];
  version: string;
  uploadedAt: string;
  expiryDate?: string;
}

export interface ErpTask {
  id: string;
  title: string;
  module: ErpModuleKey;
  assignedToRole: UserRole;
  assignedToName: string;
  dueDate: string;
  priority: 'High' | 'Medium' | 'Low';
  completed: boolean;
}

export interface LessonPlan {
  id: string;
  courseId: string;
  subjectName: string;
  chapter: string;
  facultyId: string;
  plannedHours: number;
  completedHours: number;
  targetDate: string;
  status: 'On Track' | 'Completed' | 'Behind Schedule';
}

export interface ExamHallPlan {
  id: string;
  examId: string;
  classroomId: string;
  invigilatorFacultyId: string;
  seatRange: string;
  recheckRequests: {
    studentId: string;
    questionNo: number;
    reason: string;
    status: 'Pending' | 'Revised' | 'No Change';
  }[];
}

export type StudentCRMStage = EnquiryStage;
