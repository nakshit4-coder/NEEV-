import type {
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
  MarketingSource,
  PayrollRun,
  PurchaseOrder,
  ReferralRecord,
  RolePermissionMatrix,
  SalaryAdvance,
  StockMovement,
  StudentLifecycleEvent,
  StudentLifecycleStage,
  StudentMaterialIssue,
  Vendor,
  VisitorRecord,
} from './erp';

export * from './erp';

export type UserRole =
  | 'owner'
  | 'super_admin'
  | 'institute_admin'
  | 'branch_manager'
  | 'academic_coordinator'
  | 'faculty'
  | 'student'
  | 'parent'
  | 'accountant'
  | 'hr_manager'
  | 'counsellor'
  | 'receptionist'
  | 'inventory_manager'
  | 'librarian'
  | 'employee';

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  roleLabel: string;
  linkedEntityId: string; // e.g., studentId, parentId, facultyId, or staffId
  phone: string;
  avatarInitials: string;
  description: string;
}

export type CourseCategory =
  | 'IIT-JEE'
  | 'NEET UG'
  | 'Foundation'
  | 'Dropper Batches'
  | 'School Academics'
  | 'Other Entrance Exams';

export interface Course {
  id: string;
  slug: string;
  title: string;
  shortCode: string;
  category: CourseCategory;
  targetExam: string;
  eligibleClasses: string[];
  duration: string;
  batchType: 'Classroom Offline' | 'Hybrid Classroom' | 'Weekend + Test Series';
  feeTotal: number;
  installmentCount: number;
  description: string;
  highlights: string[];
  subjects: string[];
  curriculum: { module: string; topics: string[]; hours: number }[];
  examFrequency: string;
  studyMaterialSummary: string;
  scheduleSummary: string;
  faqs: { q: string; a: string }[];
  published: boolean;
  archived: boolean;
  enrolledCount: number;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  department: string;
  chapters: string[];
}

export interface FacultyMember {
  id: string;
  name: string;
  department: string;
  subject: string;
  qualifications: string;
  experienceYears: number;
  specialization: string;
  bio: string;
  email: string;
  phone: string;
  assignedBatchIds: string[];
  employmentStatus: 'Full-Time' | 'Senior Visiting' | 'On Leave';
  attendancePercent: number;
  isDemoProfile: boolean;
}

export interface Classroom {
  id: string;
  name: string;
  floor: string;
  capacity: number;
  hasSmartBoard: boolean;
}

export interface Batch {
  id: string;
  name: string;
  code: string;
  courseId: string;
  academicSession: string;
  capacity: number;
  enrolledCount: number;
  leadFacultyId: string;
  classroomId: string;
  schedule: string;
  timing: string;
  status: 'Active' | 'Upcoming' | 'Completed';
}

export interface Student {
  id: string;
  studentCode: string;
  name: string;
  gender: 'Male' | 'Female';
  currentClass: string;
  courseId: string;
  batchId: string;
  parentId: string;
  email: string;
  phone: string;
  enrollmentDate: string;
  status: 'Active' | 'Archived' | 'Pending';
  attendancePercent: number;
  latestScorePercent: number;
  batchRank: number;
  totalFee: number;
  paidFee: number;
  discountAmount: number;
  scholarshipPercent: number;
  branchId?: string;
  lifecycleStage?: StudentLifecycleStage;
  previousSchool?: string;
  bloodGroup?: string;
  address?: string;
}

export interface ParentAccount {
  id: string;
  name: string;
  relation: 'Father' | 'Mother' | 'Guardian';
  email: string;
  phone: string;
  occupation: string;
  studentIds: string[];
  activated: boolean;
}

export interface TimetableSlot {
  id: string;
  batchId: string;
  dayOfWeek: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
  startTime: string;
  endTime: string;
  subjectName: string;
  facultyId: string;
  classroomId: string;
  status: 'Scheduled' | 'Cancelled' | 'Rescheduled';
  note?: string;
}

export interface AttendanceRecord {
  id: string;
  date: string; // YYYY-MM-DD
  batchId: string;
  studentId: string;
  subjectName: string;
  status: 'Present' | 'Absent' | 'Late';
  markedByFacultyId: string;
}

export interface Assignment {
  id: string;
  title: string;
  subjectName: string;
  courseId: string;
  batchId: string;
  facultyId: string;
  dueDate: string; // YYYY-MM-DD
  maxMarks: number;
  description: string;
  publishedAt: string;
  status: 'Active' | 'Closed';
}

export interface AssignmentSubmission {
  id: string;
  assignmentId: string;
  studentId: string;
  submittedAt: string;
  fileName: string;
  notes: string;
  status: 'Submitted' | 'Evaluated';
  marksObtained?: number;
  feedback?: string;
}

export interface StudyMaterial {
  id: string;
  title: string;
  category:
    | 'Lecture Recording'
    | 'Class Notes'
    | 'DPP'
    | 'Worksheet'
    | 'Study Module'
    | 'Revision Material'
    | 'Previous Year Questions'
    | 'Formula Sheet';
  subjectName: string;
  courseId: string;
  batchId?: string;
  uploadedBy: string;
  uploadedAt: string;
  fileSize: string;
  isPublicResource: boolean;
  summary: string;
}

export type QuestionType = 'single_mcq' | 'multi_mcq' | 'numerical';

export interface ExamQuestion {
  id: string;
  section: string;
  subjectName: string;
  chapter: string;
  type: QuestionType;
  prompt: string;
  options?: string[];
  correctAnswer: string; // index for single_mcq ('0'), comma indices for multi_mcq ('0,2'), numeric string for numerical ('12.5')
  positiveMarks: number;
  negativeMarks: number;
  solution: string;
  difficulty: 'Easy' | 'Moderate' | 'Challenging';
}

export interface Examination {
  id: string;
  title: string;
  examType: 'Mock Test' | 'Unit Test' | 'Major Test' | 'Scholarship Test' | 'Practice Quiz';
  targetTrack: 'IIT-JEE' | 'NEET UG' | 'Foundation' | 'General';
  courseId: string;
  batchId: string;
  scheduledDate: string; // YYYY-MM-DD
  durationMinutes: number;
  totalMarks: number;
  negativeMarking: boolean;
  mode: 'Online' | 'Offline OMR';
  status: 'Published' | 'Draft' | 'Completed';
  instructions: string[];
  questions: ExamQuestion[];
  isInteractiveSample: boolean;
}

export interface ExamAttempt {
  id: string;
  examId: string;
  studentId: string;
  submittedAt: string;
  timeSpentSeconds: number;
  answers: Record<string, string>;
  markedForReview: string[];
  totalMarks: number;
  obtainedMarks: number;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  accuracyPercent: number;
  subjectBreakdown: {
    subject: string;
    obtained: number;
    max: number;
    correct: number;
    incorrect: number;
    unattempted: number;
  }[];
  illustrativeRank: number;
  illustrativePercentile: number;
}

export interface MonthlyPerformancePoint {
  month: string;
  avgScorePercent: number;
  attendancePercent: number;
  targetPercent: number;
  batchAveragePercent: number;
}

export interface FeeInstallment {
  id: string;
  studentId: string;
  installmentNumber: number;
  title: string;
  amount: number;
  dueDate: string;
  status: 'Paid' | 'Pending' | 'Overdue';
  paidDate?: string;
}

export interface PaymentTransaction {
  id: string;
  receiptNumber: string;
  studentId: string;
  installmentId?: string;
  amount: number;
  mode: 'UPI' | 'Card (Simulated)' | 'NetBanking (Simulated)' | 'Cash' | 'Bank Transfer';
  purpose: 'Course Fee' | 'Installment' | 'Scholarship Reg' | 'Test Series';
  status: 'Success' | 'Pending' | 'Failed' | 'Refunded';
  date: string; // YYYY-MM-DD
  recordedBy: string;
  referenceId: string;
}

export type EnquiryStage =
  | 'New Enquiry'
  | 'Contacted'
  | 'Counselling Scheduled'
  | 'Interested'
  | 'Application Submitted'
  | 'Enrolled'
  | 'Closed';

export interface AdmissionEnquiry {
  id: string;
  studentName: string;
  parentName: string;
  phone: string;
  email: string;
  currentClass: string;
  interestedCourse: string;
  preferredTime: string;
  message: string;
  source: 'Website Counselling Form' | 'Scholarship Reg' | 'Walk-in Sonipat' | 'Phone Call' | 'Referral';
  stage: EnquiryStage;
  assignedCounsellorId: string;
  followUpDate?: string;
  notes: { date: string; author: string; text: string }[];
  createdAt: string;
  marketingSource?: MarketingSource;
  campaignId?: string;
  leadScore?: number;
  branchId?: string;
  lostReason?: string;
}

export interface AdmissionApplication {
  id: string;
  applicationCode: string;
  studentName: string;
  parentName: string;
  phone: string;
  email: string;
  currentClass: string;
  courseId: string;
  previousSchool: string;
  percentageLastClass: number;
  status: 'Submitted' | 'Under Review' | 'Counselling Completed' | 'Approved' | 'Enrolled';
  submittedAt: string;
}

export interface DoubtTicket {
  id: string;
  studentId: string;
  subjectName: string;
  chapter: string;
  question: string;
  attachmentName?: string;
  status: 'Open' | 'In Review' | 'Resolved';
  createdAt: string;
  response?: {
    facultyName: string;
    respondedAt: string;
    answer: string;
  };
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  category: 'Admissions' | 'Scholarship' | 'Academic' | 'Exam Schedule' | 'Holiday' | 'General';
  targetAudience: 'All' | 'Students' | 'Parents' | 'Faculty' | 'Public';
  publishedAt: string;
  authorName: string;
  pinned: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  roleTargets: UserRole[];
  createdAt: string;
  read: boolean;
  link?: string;
}

export interface ScholarshipConfig {
  examName: string;
  shortName: string;
  examDate: string; // YYYY-MM-DD
  registrationDeadline: string;
  registrationFee: number;
  maxScholarshipPercent: number;
  eligibleClasses: string[];
  mode: string;
  syllabusSummary: string;
}

export interface ScholarshipApplication {
  id: string;
  rollNumber: string;
  studentName: string;
  parentName: string;
  phone: string;
  email: string;
  currentClass: string;
  targetTrack: string;
  paymentStatus: 'Paid' | 'Pending';
  admitCardReady: boolean;
  score?: number;
  maxScore: number;
  scholarshipPercent?: number;
  createdAt: string;
}

export interface DemoResultShowcase {
  id: string;
  studentName: string;
  exam: 'IIT-JEE' | 'NEET UG' | 'Foundation';
  year: string;
  scoreText: string;
  rankText: string;
  program: string;
  isIllustrativeDemo: true;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  program: string;
  quote: string;
  outcome: string;
  isSampleDemo: true;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  category: string;
  author: string;
  publishedAt: string;
  readTime: string;
  excerpt: string;
  content: string[];
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  entity: string;
  details: string;
}

export interface InstituteSettings {
  instituteName: string;
  tagline: string;
  address: string;
  phones: string[];
  email: string;
  hoursWeekdays: string;
  hoursSunday: string;
  topBannerText: string;
  topBannerCtaLabel: string;
  topBannerCtaLink: string;
  heroBadgeText: string;
  heroHeadline: string;
  heroSubheadline: string;
  featureToggles: {
    aiAssistantEnabled: boolean;
    onlinePaymentsSimulated: boolean;
    parentPtmScheduling: boolean;
    publicScholarshipPortal: boolean;
  };
}

export interface PTMRequest {
  id: string;
  parentId: string;
  studentId: string;
  facultyId: string;
  requestedDate: string;
  slot: string;
  topic: string;
  status: 'Scheduled' | 'Requested' | 'Completed';
}

export interface LeaveRequest {
  id: string;
  facultyId: string;
  fromDate: string;
  toDate: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export interface NeevDemoDatabase {
  version: number;
  settings: InstituteSettings;
  scholarshipConfig: ScholarshipConfig;
  subjects: Subject[];
  classrooms: Classroom[];
  courses: Course[];
  faculty: FacultyMember[];
  batches: Batch[];
  students: Student[];
  parents: ParentAccount[];
  timetable: TimetableSlot[];
  attendance: AttendanceRecord[];
  assignments: Assignment[];
  submissions: AssignmentSubmission[];
  studyMaterials: StudyMaterial[];
  examinations: Examination[];
  examAttempts: ExamAttempt[];
  monthlyPerformance: Record<string, MonthlyPerformancePoint[]>;
  installments: FeeInstallment[];
  payments: PaymentTransaction[];
  enquiries: AdmissionEnquiry[];
  applications: AdmissionApplication[];
  scholarshipApplications: ScholarshipApplication[];
  doubts: DoubtTicket[];
  announcements: Announcement[];
  notifications: NotificationItem[];
  resultsShowcase: DemoResultShowcase[];
  testimonials: TestimonialItem[];
  blogPosts: BlogPost[];
  faqs: { id: string; category: string; q: string; a: string }[];
  auditLogs: AuditLogEntry[];
  ptmRequests: PTMRequest[];
  leaveRequests: LeaveRequest[];
  bookmarkedMaterialIds: string[];

  // Enterprise ERP extensions
  branches: Branch[];
  academicSessions: AcademicSession[];
  financialYears: FinancialYear[];
  financialPeriods: FinancialPeriod[];
  permissions: RolePermissionMatrix;
  tasks: ErpTask[];
  lifecycleEvents: StudentLifecycleEvent[];

  // Finance & Accounting
  accounts: Account[];
  journalEntries: JournalEntry[];
  bankAccounts: BankAccount[];
  bankReconciliations: BankReconciliationItem[];
  feeStructures: FeeStructure[];
  invoices: FinancialInvoice[];
  expenseCategories: ExpenseCategoryConfig[];
  expenses: ExpenseRecord[];

  // HRMS & Payroll
  departments: Department[];
  designations: Designation[];
  employees: Employee[];
  employeeAttendance: EmployeeAttendanceRecord[];
  holidays: HolidayItem[];
  jobOpenings: JobOpening[];
  payrollRuns: PayrollRun[];
  salaryAdvances: SalaryAdvance[];

  // Procurement & Inventory
  vendors: Vendor[];
  purchaseOrders: PurchaseOrder[];
  inventoryItems: InventoryItem[];
  stockMovements: StockMovement[];
  materialIssues: StudentMaterialIssue[];

  // Assets, Library & Front Office
  assets: FixedAsset[];
  maintenanceRequests: MaintenanceRequest[];
  libraryBooks: LibraryBook[];
  libraryTransactions: LibraryTransaction[];
  visitors: VisitorRecord[];

  // Marketing, Approvals, Comms, Documents & Academic Extensions
  campaigns: MarketingCampaign[];
  referrals: ReferralRecord[];
  approvals: ApprovalRequest[];
  commTemplates: CommunicationTemplate[];
  commLogs: CommunicationLog[];
  documents: ManagedDocument[];
  lessonPlans: LessonPlan[];
  examHallPlans: ExamHallPlan[];
}
