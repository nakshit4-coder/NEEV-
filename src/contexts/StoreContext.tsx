import React, { createContext, useCallback, useContext, useState } from 'react';
import { loadDemoDatabase, resetDemoDatabase, saveDemoDatabase } from '../services/demoStore';
import {
  AdmissionApplication,
  AdmissionEnquiry,
  Announcement,
  ApprovalRequest,
  Assignment,
  AssignmentSubmission,
  AttendanceRecord,
  Batch,
  Branch,
  CommunicationLog,
  Course,
  DoubtTicket,
  Employee,
  EmployeeAttendanceRecord,
  EnquiryStage,
  ErpModuleKey,
  ErpTask,
  ExamAttempt,
  Examination,
  ExpenseRecord,
  FeeStructure,
  FinancialInvoice,
  FixedAsset,
  InstituteSettings,
  InventoryItem,
  JournalEntry,
  JournalStatus,
  LeaveRequest,
  LessonPlan,
  LibraryBook,
  MaintenanceRequest,
  ManagedDocument,
  MarketingCampaign,
  NeevDemoDatabase,
  PayrollItem,
  PayrollRun,
  PayrollStatus,
  PaymentTransaction,
  PermissionAction,
  PTMRequest,
  PurchaseOrder,
  ReferralRecord,
  ScholarshipApplication,
  ScholarshipConfig,
  StockMovement,
  Student,
  StudentLifecycleStage,
  StudyMaterial,
  TimetableSlot,
  UserRole,
  Vendor,
  VisitorRecord,
} from '../types';
import { addDaysISO, todayISO } from '../utils/format';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: 'success' | 'error' | 'info';
}

interface StoreContextValue {
  db: NeevDemoDatabase;
  toasts: ToastMessage[];
  pushToast: (title: string, description?: string, type?: 'success' | 'error' | 'info') => void;
  dismissToast: (id: string) => void;
  resetAllDemoData: () => void;

  // Cross-Portal Existing Workflows (Preserved 100%)
  submitEnquiry: (payload: Omit<AdmissionEnquiry, 'id' | 'stage' | 'assignedCounsellorId' | 'notes' | 'createdAt'>) => AdmissionEnquiry;
  updateEnquiryStage: (enquiryId: string, stage: EnquiryStage, followUpDate?: string, noteText?: string, authorName?: string) => void;
  submitAdmissionApplication: (payload: Omit<AdmissionApplication, 'id' | 'applicationCode' | 'status' | 'submittedAt'>) => AdmissionApplication;
  createStudent: (payload: {
    name: string;
    gender: 'Male' | 'Female';
    currentClass: string;
    courseId: string;
    batchId: string;
    parentName: string;
    parentPhone: string;
    email: string;
    phone: string;
    scholarshipPercent?: number;
    branchId?: string;
  }) => Student;
  updateStudentBatch: (studentId: string, newBatchId: string) => void;
  archiveStudent: (studentId: string) => void;
  markBatchAttendance: (batchId: string, date: string, subjectName: string, facultyId: string, statuses: Record<string, 'Present' | 'Absent' | 'Late'>) => void;
  createAssignment: (payload: Omit<Assignment, 'id' | 'publishedAt' | 'status'>) => Assignment;
  submitAssignment: (assignmentId: string, studentId: string, fileName: string, notes: string) => AssignmentSubmission;
  evaluateSubmission: (submissionId: string, marksObtained: number, feedback: string) => void;
  submitExamAttempt: (attempt: Omit<ExamAttempt, 'id' | 'submittedAt'>) => ExamAttempt;
  createExamination: (exam: Omit<Examination, 'id'>) => Examination;
  recordPayment: (payload: {
    studentId: string;
    installmentId?: string;
    amount: number;
    mode: PaymentTransaction['mode'];
    purpose: PaymentTransaction['purpose'];
    status: PaymentTransaction['status'];
    recordedBy: string;
  }) => PaymentTransaction;
  verifyPayment: (paymentId: string) => void;
  publishAnnouncement: (payload: Omit<Announcement, 'id' | 'publishedAt'>) => Announcement;
  markNotificationRead: (notificationId: string) => void;
  upsertCourse: (course: Course) => void;
  toggleCoursePublish: (courseId: string) => void;
  updateSettings: (partial: Partial<InstituteSettings>) => void;
  updateScholarshipConfig: (partial: Partial<ScholarshipConfig>) => void;
  submitDoubt: (payload: Omit<DoubtTicket, 'id' | 'status' | 'createdAt'>) => DoubtTicket;
  resolveDoubt: (doubtId: string, facultyName: string, answer: string) => void;
  addStudyMaterial: (payload: Omit<StudyMaterial, 'id' | 'uploadedAt'>) => StudyMaterial;
  toggleBookmarkMaterial: (materialId: string) => void;
  registerScholarship: (payload: Omit<ScholarshipApplication, 'id' | 'rollNumber' | 'admitCardReady' | 'maxScore' | 'createdAt'>) => ScholarshipApplication;
  schedulePTM: (payload: Omit<PTMRequest, 'id' | 'status'>) => PTMRequest;
  addTimetableSlot: (slot: Omit<TimetableSlot, 'id'>) => { ok: boolean; conflict?: string };
  addBatch: (batch: Omit<Batch, 'id' | 'enrolledCount'>) => Batch;
  submitLeaveRequest: (payload: Omit<LeaveRequest, 'id' | 'status'>) => LeaveRequest;
  updateLeaveStatus: (leaveId: string, status: 'Approved' | 'Rejected') => void;

  // Enterprise ERP Workflows
  confirmAdmissionFromEnquiry: (enquiryId: string, courseId: string, batchId: string, scholarshipPercent: number, actorName?: string) => Student | null;
  updateStudentLifecycle: (
    studentId: string,
    payload: {
      newStage?: StudentLifecycleStage;
      newBatchId?: string;
      newCourseId?: string;
      newBranchId?: string;
      eventType: 'Promotion' | 'Batch Transfer' | 'Course Transfer' | 'Branch Transfer' | 'Disciplinary' | 'Counselling' | 'Withdrawal' | 'Re-enrollment';
      notes: string;
      actorName: string;
    }
  ) => void;
  bulkImportStudentsCSV: (rows: { name: string; gender: 'Male' | 'Female'; currentClass: string; courseId: string; batchId: string; parentName: string; parentPhone: string; email: string; phone: string }[]) => number;
  issueFeeRefund: (studentId: string, amount: number, reason: string, actorName: string) => { ok: boolean; error?: string };

  // Finance & Double-Entry Accounting
  postJournalEntry: (payload: Omit<JournalEntry, 'id' | 'entryNumber' | 'postedAt'> & { status?: JournalStatus }) => { ok: boolean; error?: string; entry?: JournalEntry };
  reverseJournalEntry: (entryId: string, reason: string, actorName: string) => { ok: boolean; error?: string };
  togglePeriodLock: (periodId: string, actorName: string) => void;
  reconcileBankItem: (itemId: string, journalEntryId?: string) => void;
  upsertFeeStructure: (fs: FeeStructure) => void;
  submitExpense: (payload: Omit<ExpenseRecord, 'id' | 'expenseCode' | 'status'>) => ExpenseRecord;
  advanceExpenseWorkflow: (expenseId: string, nextStatus: ExpenseRecord['status'], actorUserId: string, actorName: string, actorRole: UserRole) => { ok: boolean; error?: string };

  // HRMS & Payroll
  addEmployee: (emp: Omit<Employee, 'id' | 'empCode' | 'documents'>) => Employee;
  markEmployeeAttendance: (date: string, branchId: string, statuses: Record<string, EmployeeAttendanceRecord['status']>) => void;
  generateDraftPayrollRun: (monthLabel: string, monthDisplay: string, branchId: string, createdBy: string) => PayrollRun;
  updatePayrollItemAdjustment: (runId: string, employeeId: string, field: 'incentivesBonus' | 'overtimePay' | 'otherDeductions', value: number) => void;
  advancePayrollWorkflow: (runId: string, nextStatus: PayrollStatus, actorName: string, actorRole: UserRole) => { ok: boolean; error?: string };

  // Procurement & Inventory
  createVendor: (vendor: Omit<Vendor, 'id' | 'code' | 'outstandingPayable' | 'status'>) => Vendor;
  createPurchaseOrder: (po: Omit<PurchaseOrder, 'id' | 'poNumber' | 'paidAmount' | 'workflowStatus'>) => PurchaseOrder;
  advancePurchaseOrder: (poId: string, nextStatus: PurchaseOrder['workflowStatus'], actorName: string) => void;
  addInventoryItem: (item: Omit<InventoryItem, 'id'>) => InventoryItem;
  adjustInventoryStock: (itemId: string, delta: number, type: StockMovement['type'], remarks: string, actorName: string) => { ok: boolean; error?: string };
  issueMaterialToStudents: (itemId: string, studentIds: string[], batchId: string, actorName: string) => { ok: boolean; error?: string };

  // Assets, Library & Front Office
  addAsset: (asset: Omit<FixedAsset, 'id' | 'assetCode'>) => FixedAsset;
  createMaintenanceRequest: (req: Omit<MaintenanceRequest, 'id' | 'ticketCode' | 'status' | 'reportedDate'>) => MaintenanceRequest;
  updateMaintenanceStatus: (reqId: string, status: MaintenanceRequest['status']) => void;
  addLibraryBook: (book: Omit<LibraryBook, 'id' | 'barcodeCode'>) => LibraryBook;
  issueLibraryBook: (bookId: string, studentId: string, dueDate: string) => { ok: boolean; error?: string };
  returnLibraryBook: (txId: string) => void;
  logVisitor: (visitor: Omit<VisitorRecord, 'id' | 'visitorCode' | 'date'>) => VisitorRecord;
  checkOutVisitor: (visitorId: string) => void;

  // Marketing, Approvals, Comms, Documents, Academics & Governance
  createCampaign: (cmp: Omit<MarketingCampaign, 'id' | 'code' | 'leadsGenerated' | 'admissionsConverted'>) => MarketingCampaign;
  addReferral: (ref: Omit<ReferralRecord, 'id' | 'createdAt'>) => ReferralRecord;
  decideApproval: (approvalId: string, decision: 'Approved' | 'Rejected', actorUserId: string, actorName: string, actorRole: UserRole, comment: string) => { ok: boolean; error?: string };
  sendCommunication: (payload: Omit<CommunicationLog, 'id' | 'sentAt' | 'status'> & { alsoNotifyRoles?: UserRole[] }) => CommunicationLog;
  addManagedDocument: (doc: Omit<ManagedDocument, 'id' | 'docNumber' | 'uploadedAt'>) => ManagedDocument;
  addErpTask: (task: Omit<ErpTask, 'id' | 'completed'>) => ErpTask;
  toggleErpTask: (taskId: string) => void;
  updateLessonPlanProgress: (planId: string, completedHours: number) => void;
  resolveRecheckRequest: (planId: string, studentId: string, questionNo: number, status: 'Revised' | 'No Change') => void;
  publishExamResult: (examId: string, actorName: string) => void;
  addBranch: (branch: Omit<Branch, 'id'>) => Branch;
  updateRolePermission: (role: UserRole, module: ErpModuleKey, actions: PermissionAction[]) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<NeevDemoDatabase>(() => loadDemoDatabase());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((title: string, description?: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, title, description, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const mutate = useCallback((updater: (prev: NeevDemoDatabase) => NeevDemoDatabase) => {
    setDb((prev) => {
      const next = updater(prev);
      saveDemoDatabase(next);
      return next;
    });
  }, []);

  const resetAllDemoData = useCallback(() => {
    const fresh = resetDemoDatabase();
    setDb(fresh);
    pushToast('Demo data reset', 'All local demonstration records and ERP ledgers have been restored.', 'info');
  }, [pushToast]);

  // =============================================
  // PRESERVED EXISTING WORKFLOWS + ACCOUNTING SYNC
  // =============================================
  const submitEnquiry: StoreContextValue['submitEnquiry'] = (payload) => {
    const newEnq: AdmissionEnquiry = {
      ...payload,
      id: `enq-${Date.now()}`,
      stage: 'New Enquiry',
      assignedCounsellorId: 'usr-counsellor-1',
      followUpDate: todayISO(),
      notes: [{ date: todayISO(), author: 'System', text: `Enquiry received via ${payload.source}.` }],
      createdAt: todayISO(),
      marketingSource: payload.marketingSource || 'Website',
      leadScore: payload.leadScore ?? 72,
      branchId: payload.branchId || 'br-sonipat-main',
    };
    mutate((prev) => ({
      ...prev,
      enquiries: [newEnq, ...prev.enquiries],
      notifications: [
        {
          id: `not-${Date.now()}`,
          title: 'New Counselling Enquiry',
          message: `${payload.studentName} (${payload.currentClass}) enquired for ${payload.interestedCourse}.`,
          roleTargets: ['counsellor', 'institute_admin', 'owner'],
          createdAt: todayISO(),
          read: false,
          link: '/portal/counsellor',
        },
        ...prev.notifications,
      ],
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          timestamp: new Date().toISOString(),
          actorName: payload.studentName,
          actorRole: 'counsellor',
          action: 'ENQUIRY_SUBMITTED',
          entity: 'admission_enquiries',
          details: `New enquiry for ${payload.interestedCourse}`,
        },
        ...prev.auditLogs,
      ],
    }));
    return newEnq;
  };

  const updateEnquiryStage: StoreContextValue['updateEnquiryStage'] = (enquiryId, stage, followUpDate, noteText, authorName = 'Priya Hooda') => {
    mutate((prev) => ({
      ...prev,
      enquiries: prev.enquiries.map((e) => {
        if (e.id !== enquiryId) return e;
        const notes = noteText
          ? [{ date: todayISO(), author: authorName, text: noteText }, ...e.notes]
          : e.notes;
        return {
          ...e,
          stage,
          followUpDate: followUpDate ?? e.followUpDate,
          notes,
        };
      }),
    }));
    pushToast('Enquiry updated', `Moved to "${stage}" stage.`);
  };

  const submitAdmissionApplication: StoreContextValue['submitAdmissionApplication'] = (payload) => {
    const app: AdmissionApplication = {
      ...payload,
      id: `adm-app-${Date.now()}`,
      applicationCode: `NEEV-ADM-${Math.floor(2610 + Math.random() * 800)}`,
      status: 'Submitted',
      submittedAt: todayISO(),
    };
    mutate((prev) => ({
      ...prev,
      applications: [app, ...prev.applications],
    }));
    return app;
  };

  const createStudent: StoreContextValue['createStudent'] = (payload) => {
    const course = db.courses.find((c) => c.id === payload.courseId) || db.courses[0];
    const scholarshipPercent = payload.scholarshipPercent || 0;
    const discountAmount = Math.round((course.feeTotal * scholarshipPercent) / 100);
    const netFee = course.feeTotal - discountAmount;
    const newStudentId = `stu-${Date.now()}`;
    const newParentId = `par-${Date.now()}`;
    const branchId = payload.branchId || 'br-sonipat-main';
    const student: Student = {
      id: newStudentId,
      studentCode: `NEEV-26-${Math.floor(1200 + Math.random() * 800)}`,
      name: payload.name,
      gender: payload.gender,
      currentClass: payload.currentClass,
      courseId: course.id,
      batchId: payload.batchId,
      parentId: newParentId,
      email: payload.email,
      phone: payload.phone,
      enrollmentDate: todayISO(),
      status: 'Active',
      attendancePercent: 100,
      latestScorePercent: 0,
      batchRank: 1,
      totalFee: course.feeTotal,
      paidFee: 0,
      discountAmount,
      scholarshipPercent,
      branchId,
      lifecycleStage: 'Active Student',
    };
    const partAmt = Math.round(netFee / 3);
    const invoiceId = `inv-${newStudentId}`;
    const invoiceNo = `NEEV-INV-26-${Math.floor(2000 + Math.random() * 7999)}`;
    const jvId = `jv-inv-${Date.now()}`;
    const jvNum = `JV-2026-${String(db.journalEntries.length + 1).padStart(4, '0')}`;

    const invoice: FinancialInvoice = {
      id: invoiceId,
      invoiceNumber: invoiceNo,
      studentId: newStudentId,
      branchId,
      courseId: course.id,
      issueDate: todayISO(),
      dueDate: addDaysISO(15),
      items: [{ label: `${course.title} Program Fee`, amount: course.feeTotal, taxPercent: 0 }],
      grossAmount: course.feeTotal,
      discountAmount,
      taxAmount: 0,
      netAmount: netFee,
      paidAmount: 0,
      status: 'Issued',
      journalEntryId: jvId,
    };

    const receivableEntry: JournalEntry = {
      id: jvId,
      entryNumber: jvNum,
      date: todayISO(),
      branchId,
      financialYearId: 'fy-26-27',
      voucherType: 'Invoice',
      referenceModule: 'fees',
      referenceId: invoiceId,
      narration: `Fee Invoice ${invoiceNo} issued to ${student.name} (${student.studentCode})`,
      status: 'Posted',
      lines: [
        { id: `jl-${Date.now()}-1`, accountId: 'acc-1100', description: `Receivable: ${student.name}`, debit: netFee, credit: 0 },
        { id: `jl-${Date.now()}-2`, accountId: 'acc-4010', description: `Tuition Income: ${course.shortCode}`, debit: 0, credit: netFee },
      ],
      createdBy: 'ERP Admission Engine',
      postedAt: new Date().toISOString(),
    };

    mutate((prev) => ({
      ...prev,
      students: [student, ...prev.students],
      parents: [
        {
          id: newParentId,
          name: payload.parentName,
          relation: 'Father',
          email: `parent.${newStudentId}@demo.neevfoundation.in`,
          phone: payload.parentPhone,
          occupation: 'Parent',
          studentIds: [newStudentId],
          activated: true,
        },
        ...prev.parents,
      ],
      batches: prev.batches.map((b) => (b.id === payload.batchId ? { ...b, enrolledCount: b.enrolledCount + 1 } : b)),
      installments: [
        {
          id: `inst-${newStudentId}-1`,
          studentId: newStudentId,
          installmentNumber: 1,
          title: 'Admission & Term 1 Fee',
          amount: partAmt,
          dueDate: todayISO(),
          status: 'Pending',
        },
        {
          id: `inst-${newStudentId}-2`,
          studentId: newStudentId,
          installmentNumber: 2,
          title: 'Term 2 Tuition Installment',
          amount: netFee - partAmt,
          dueDate: '2027-01-15',
          status: 'Pending',
        },
        ...prev.installments,
      ],
      invoices: [invoice, ...prev.invoices],
      journalEntries: [receivableEntry, ...prev.journalEntries],
      lifecycleEvents: [
        {
          id: `lce-${Date.now()}`,
          studentId: newStudentId,
          date: todayISO(),
          type: 'Lifecycle',
          title: 'Enrolled & Fee Invoice Issued',
          notes: `Invoice ${invoiceNo} generated (${jvNum} posted to AR).`,
          actorName: 'Admission System',
        },
        ...prev.lifecycleEvents,
      ],
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          timestamp: new Date().toISOString(),
          actorName: 'Meenakshi Deswal',
          actorRole: 'institute_admin',
          action: 'CREATED_STUDENT',
          entity: 'students',
          details: `Enrolled ${student.name} (${student.studentCode}) + Invoice ${invoiceNo}`,
        },
        ...prev.auditLogs,
      ],
    }));
    pushToast('Student enrolled & invoiced', `${student.name} (${student.studentCode}) · Invoice ${invoiceNo} posted.`);
    return student;
  };

  const updateStudentBatch: StoreContextValue['updateStudentBatch'] = (studentId, newBatchId) => {
    mutate((prev) => {
      const target = prev.students.find((s) => s.id === studentId);
      if (!target) return prev;
      const oldBatchId = target.batchId;
      return {
        ...prev,
        students: prev.students.map((s) => (s.id === studentId ? { ...s, batchId: newBatchId } : s)),
        batches: prev.batches.map((b) => {
          if (b.id === oldBatchId) return { ...b, enrolledCount: Math.max(0, b.enrolledCount - 1) };
          if (b.id === newBatchId) return { ...b, enrolledCount: b.enrolledCount + 1 };
          return b;
        }),
      };
    });
    pushToast('Batch updated');
  };

  const archiveStudent: StoreContextValue['archiveStudent'] = (studentId) => {
    mutate((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === studentId ? { ...s, status: s.status === 'Archived' ? 'Active' : 'Archived' } : s)),
    }));
    pushToast('Student status updated');
  };

  const markBatchAttendance: StoreContextValue['markBatchAttendance'] = (batchId, date, subjectName, facultyId, statuses) => {
    mutate((prev) => {
      const filtered = prev.attendance.filter((a) => !(a.batchId === batchId && a.date === date));
      const newRecords: AttendanceRecord[] = Object.entries(statuses).map(([studentId, status]) => ({
        id: `att-${date}-${studentId}`,
        date,
        batchId,
        studentId,
        subjectName,
        status,
        markedByFacultyId: facultyId,
      }));
      const combined = [...newRecords, ...filtered];
      const updatedStudents = prev.students.map((st) => {
        if (!statuses[st.id]) return st;
        const stuRecs = combined.filter((r) => r.studentId === st.id);
        if (!stuRecs.length) return st;
        const presentOrLate = stuRecs.filter((r) => r.status === 'Present' || r.status === 'Late').length;
        return { ...st, attendancePercent: Math.round((presentOrLate / stuRecs.length) * 100) };
      });
      const absentNames = updatedStudents.filter((s) => statuses[s.id] === 'Absent').map((s) => s.name);
      const absentNotif = absentNames.length
        ? [
            {
              id: `not-abs-${Date.now()}`,
              title: 'Absence Notification',
              message: `Marked absent on ${date}: ${absentNames.slice(0, 3).join(', ')}${absentNames.length > 3 ? ` +${absentNames.length - 3} more` : ''}`,
              roleTargets: ['parent', 'institute_admin'] as UserRole[],
              createdAt: todayISO(),
              read: false,
              link: '/portal/parent',
            },
          ]
        : [];
      return {
        ...prev,
        attendance: combined,
        students: updatedStudents,
        notifications: [...absentNotif, ...prev.notifications],
      };
    });
    pushToast('Attendance saved', `Updated attendance for ${Object.keys(statuses).length} students on ${date}.`);
  };

  const createAssignment: StoreContextValue['createAssignment'] = (payload) => {
    const newAsg: Assignment = { ...payload, id: `asg-${Date.now()}`, publishedAt: todayISO(), status: 'Active' };
    mutate((prev) => ({
      ...prev,
      assignments: [newAsg, ...prev.assignments],
      notifications: [
        {
          id: `not-asg-${Date.now()}`,
          title: 'New Assignment Published',
          message: `${payload.subjectName}: ${payload.title} (Due ${payload.dueDate})`,
          roleTargets: ['student', 'parent'],
          createdAt: todayISO(),
          read: false,
          link: '/portal/student/assignments',
        },
        ...prev.notifications,
      ],
    }));
    pushToast('Assignment published', 'Students in the assigned batch can now view and submit.');
    return newAsg;
  };

  const submitAssignment: StoreContextValue['submitAssignment'] = (assignmentId, studentId, fileName, notes) => {
    const sub: AssignmentSubmission = {
      id: `subm-${Date.now()}`,
      assignmentId,
      studentId,
      submittedAt: todayISO(),
      fileName,
      notes,
      status: 'Submitted',
    };
    mutate((prev) => ({
      ...prev,
      submissions: [sub, ...prev.submissions.filter((s) => !(s.assignmentId === assignmentId && s.studentId === studentId))],
    }));
    pushToast('Assignment submitted', `${fileName} uploaded for evaluation.`);
    return sub;
  };

  const evaluateSubmission: StoreContextValue['evaluateSubmission'] = (submissionId, marksObtained, feedback) => {
    mutate((prev) => ({
      ...prev,
      submissions: prev.submissions.map((s) =>
        s.id === submissionId ? { ...s, status: 'Evaluated', marksObtained, feedback } : s
      ),
    }));
    pushToast('Submission evaluated', `Recorded ${marksObtained} marks & feedback.`);
  };

  const submitExamAttempt: StoreContextValue['submitExamAttempt'] = (attempt) => {
    const fullAttempt: ExamAttempt = { ...attempt, id: `attm-${Date.now()}`, submittedAt: todayISO() };
    const scorePercent = Math.max(0, Math.round((fullAttempt.obtainedMarks / fullAttempt.totalMarks) * 100));
    mutate((prev) => ({
      ...prev,
      examAttempts: [fullAttempt, ...prev.examAttempts],
      students: prev.students.map((s) => (s.id === attempt.studentId ? { ...s, latestScorePercent: scorePercent } : s)),
    }));
    pushToast('Examination submitted', `Calculated score: ${fullAttempt.obtainedMarks}/${fullAttempt.totalMarks} (${fullAttempt.accuracyPercent}% accuracy).`);
    return fullAttempt;
  };

  const createExamination: StoreContextValue['createExamination'] = (exam) => {
    const created: Examination = { ...exam, id: `exm-${Date.now()}` };
    mutate((prev) => ({ ...prev, examinations: [created, ...prev.examinations] }));
    pushToast('Examination saved', `${created.title} (${created.status}).`);
    return created;
  };

  const recordPayment: StoreContextValue['recordPayment'] = (payload) => {
    // Prevent duplicate installment payment
    if (payload.installmentId) {
      const existingInst = db.installments.find((i) => i.id === payload.installmentId);
      if (existingInst && existingInst.status === 'Paid' && payload.status === 'Success') {
        pushToast('Duplicate payment blocked', 'This installment is already marked Paid.', 'error');
        return db.payments[0];
      }
    }

    const tx: PaymentTransaction = {
      id: `pay-${Date.now()}`,
      receiptNumber: `NEEV-RCP-26-${Math.floor(3000 + Math.random() * 6999)}`,
      studentId: payload.studentId,
      installmentId: payload.installmentId,
      amount: payload.amount,
      mode: payload.mode,
      purpose: payload.purpose,
      status: payload.status,
      date: todayISO(),
      recordedBy: payload.recordedBy,
      referenceId: `RAZOR_DEMO_${Math.floor(100000 + Math.random() * 899999)}`,
    };

    mutate((prev) => {
      const student = prev.students.find((s) => s.id === payload.studentId);
      const updatedInstallments =
        payload.status === 'Success' && payload.installmentId
          ? prev.installments.map((inst) =>
              inst.id === payload.installmentId ? { ...inst, status: 'Paid' as const, paidDate: todayISO() } : inst
            )
          : prev.installments;
      const updatedStudents =
        payload.status === 'Success' && (payload.purpose === 'Course Fee' || payload.purpose === 'Installment')
          ? prev.students.map((s) => (s.id === payload.studentId ? { ...s, paidFee: s.paidFee + payload.amount } : s))
          : prev.students;

      const updatedInvoices =
        payload.status === 'Success'
          ? prev.invoices.map((inv) => {
              if (inv.studentId !== payload.studentId) return inv;
              const newPaid = inv.paidAmount + payload.amount;
              return {
                ...inv,
                paidAmount: newPaid,
                status: newPaid >= inv.netAmount ? ('Paid' as const) : ('Partial' as const),
              };
            })
          : prev.invoices;

      // Double-entry Journal Posting on Success!
      const glEntries = [...prev.journalEntries];
      if (payload.status === 'Success') {
        const debitAccount = payload.mode === 'Cash' ? 'acc-1010' : 'acc-1020';
        const creditAccount = payload.purpose === 'Course Fee' || payload.purpose === 'Installment' ? 'acc-1100' : 'acc-4030';
        glEntries.unshift({
          id: `jv-pay-${Date.now()}`,
          entryNumber: `JV-2026-${String(prev.journalEntries.length + 1).padStart(4, '0')}`,
          date: todayISO(),
          branchId: student?.branchId || 'br-sonipat-main',
          financialYearId: 'fy-26-27',
          voucherType: 'Receipt',
          referenceModule: 'payments',
          referenceId: tx.id,
          narration: `Receipt ${tx.receiptNumber} (${payload.mode}) from ${student?.name || payload.studentId}`,
          status: 'Posted',
          lines: [
            { id: `jl-${Date.now()}-d`, accountId: debitAccount, description: `${payload.mode} Collection`, debit: payload.amount, credit: 0 },
            { id: `jl-${Date.now()}-c`, accountId: creditAccount, description: `Fee Settlement (${tx.receiptNumber})`, debit: 0, credit: payload.amount },
          ],
          createdBy: payload.recordedBy,
          postedAt: new Date().toISOString(),
        });
      }

      return {
        ...prev,
        payments: [tx, ...prev.payments],
        installments: updatedInstallments,
        students: updatedStudents,
        invoices: updatedInvoices,
        journalEntries: glEntries,
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            timestamp: new Date().toISOString(),
            actorName: payload.recordedBy,
            actorRole: 'accountant',
            action: 'PAYMENT_RECORDED',
            entity: 'payments',
            details: `${tx.receiptNumber} · ₹${payload.amount} (${payload.status}) synced to GL`,
          },
          ...prev.auditLogs,
        ],
      };
    });

    if (payload.status === 'Success') {
      pushToast('Payment recorded & posted to GL', `Receipt ${tx.receiptNumber} updated student ledger and accounting reports.`);
    } else if (payload.status === 'Pending') {
      pushToast('Payment pending verification', `Reference ${tx.referenceId} logged as pending.`, 'info');
    } else {
      pushToast('Simulated payment failed', 'No amount was debited. Retry or pick another mode.', 'error');
    }
    return tx;
  };

  const verifyPayment: StoreContextValue['verifyPayment'] = (paymentId) => {
    mutate((prev) => {
      const target = prev.payments.find((p) => p.id === paymentId);
      if (!target || target.status === 'Success') return prev;
      const student = prev.students.find((s) => s.id === target.studentId);
      const debitAcc = target.mode === 'Cash' ? 'acc-1010' : 'acc-1020';
      const jv: JournalEntry = {
        id: `jv-ver-${Date.now()}`,
        entryNumber: `JV-2026-${String(prev.journalEntries.length + 1).padStart(4, '0')}`,
        date: todayISO(),
        branchId: student?.branchId || 'br-sonipat-main',
        financialYearId: 'fy-26-27',
        voucherType: 'Receipt',
        referenceModule: 'payments',
        referenceId: paymentId,
        narration: `Verified pending receipt ${target.receiptNumber} (${student?.name || ''})`,
        status: 'Posted',
        lines: [
          { id: `jl-${Date.now()}-1`, accountId: debitAcc, description: `Verified ${target.mode}`, debit: target.amount, credit: 0 },
          { id: `jl-${Date.now()}-2`, accountId: 'acc-1100', description: 'Receivable Credited', debit: 0, credit: target.amount },
        ],
        createdBy: 'Suresh Jindal',
        postedAt: new Date().toISOString(),
      };
      return {
        ...prev,
        payments: prev.payments.map((p) => (p.id === paymentId ? { ...p, status: 'Success' } : p)),
        students: prev.students.map((s) => (s.id === target.studentId ? { ...s, paidFee: s.paidFee + target.amount } : s)),
        journalEntries: [jv, ...prev.journalEntries],
      };
    });
    pushToast('Payment verified & posted', 'Student fee balance and accounting ledger updated.');
  };

  const publishAnnouncement: StoreContextValue['publishAnnouncement'] = (payload) => {
    const ann: Announcement = { ...payload, id: `ann-${Date.now()}`, publishedAt: todayISO() };
    const targets: UserRole[] =
      payload.targetAudience === 'Students'
        ? ['student']
        : payload.targetAudience === 'Parents'
        ? ['parent']
        : payload.targetAudience === 'Faculty'
        ? ['faculty']
        : ['student', 'parent', 'faculty', 'institute_admin', 'owner'];
    mutate((prev) => ({
      ...prev,
      announcements: [ann, ...prev.announcements],
      notifications: [
        {
          id: `not-ann-${Date.now()}`,
          title: payload.title,
          message: payload.content.slice(0, 120),
          roleTargets: targets,
          createdAt: todayISO(),
          read: false,
        },
        ...prev.notifications,
      ],
    }));
    pushToast('Announcement published', `Sent to ${payload.targetAudience}.`);
    return ann;
  };

  const markNotificationRead: StoreContextValue['markNotificationRead'] = (notificationId) => {
    mutate((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === notificationId ? { ...n, read: true } : n)),
    }));
  };

  const upsertCourse: StoreContextValue['upsertCourse'] = (course) => {
    mutate((prev) => {
      const exists = prev.courses.some((c) => c.id === course.id);
      return {
        ...prev,
        courses: exists ? prev.courses.map((c) => (c.id === course.id ? course : c)) : [course, ...prev.courses],
      };
    });
    pushToast('Course saved', 'Public website course catalog updated immediately.');
  };

  const toggleCoursePublish: StoreContextValue['toggleCoursePublish'] = (courseId) => {
    mutate((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => (c.id === courseId ? { ...c, published: !c.published } : c)),
    }));
    pushToast('Course visibility toggled');
  };

  const updateSettings: StoreContextValue['updateSettings'] = (partial) => {
    mutate((prev) => ({ ...prev, settings: { ...prev.settings, ...partial } }));
    pushToast('Institute settings updated');
  };

  const updateScholarshipConfig: StoreContextValue['updateScholarshipConfig'] = (partial) => {
    mutate((prev) => ({ ...prev, scholarshipConfig: { ...prev.scholarshipConfig, ...partial } }));
    pushToast('Scholarship configuration updated');
  };

  const submitDoubt: StoreContextValue['submitDoubt'] = (payload) => {
    const d: DoubtTicket = { ...payload, id: `dbt-${Date.now()}`, status: 'Open', createdAt: todayISO() };
    mutate((prev) => ({ ...prev, doubts: [d, ...prev.doubts] }));
    pushToast('Doubt submitted', 'Assigned to your subject faculty.');
    return d;
  };

  const resolveDoubt: StoreContextValue['resolveDoubt'] = (doubtId, facultyName, answer) => {
    mutate((prev) => ({
      ...prev,
      doubts: prev.doubts.map((d) =>
        d.id === doubtId ? { ...d, status: 'Resolved', response: { facultyName, respondedAt: todayISO(), answer } } : d
      ),
    }));
    pushToast('Doubt resolved');
  };

  const addStudyMaterial: StoreContextValue['addStudyMaterial'] = (payload) => {
    const m: StudyMaterial = { ...payload, id: `mat-${Date.now()}`, uploadedAt: todayISO() };
    mutate((prev) => ({ ...prev, studyMaterials: [m, ...prev.studyMaterials] }));
    pushToast('Material uploaded', m.title);
    return m;
  };

  const toggleBookmarkMaterial: StoreContextValue['toggleBookmarkMaterial'] = (materialId) => {
    mutate((prev) => {
      const exists = prev.bookmarkedMaterialIds.includes(materialId);
      return {
        ...prev,
        bookmarkedMaterialIds: exists
          ? prev.bookmarkedMaterialIds.filter((id) => id !== materialId)
          : [...prev.bookmarkedMaterialIds, materialId],
      };
    });
  };

  const registerScholarship: StoreContextValue['registerScholarship'] = (payload) => {
    const app: ScholarshipApplication = {
      ...payload,
      id: `sch-app-${Date.now()}`,
      rollNumber: `NTSE-NEEV-${Math.floor(2610 + Math.random() * 700)}`,
      admitCardReady: payload.paymentStatus === 'Paid',
      maxScore: 240,
      createdAt: todayISO(),
    };
    mutate((prev) => ({ ...prev, scholarshipApplications: [app, ...prev.scholarshipApplications] }));
    pushToast('Scholarship registration complete', `Roll Number: ${app.rollNumber}`);
    return app;
  };

  const schedulePTM: StoreContextValue['schedulePTM'] = (payload) => {
    const req: PTMRequest = { ...payload, id: `ptm-${Date.now()}`, status: 'Scheduled' };
    mutate((prev) => ({ ...prev, ptmRequests: [req, ...prev.ptmRequests] }));
    pushToast('PTM scheduled', `${payload.requestedDate} · ${payload.slot}`);
    return req;
  };

  const addTimetableSlot: StoreContextValue['addTimetableSlot'] = (slot) => {
    const conflict = db.timetable.find(
      (t) =>
        t.dayOfWeek === slot.dayOfWeek &&
        t.startTime === slot.startTime &&
        (t.classroomId === slot.classroomId || t.facultyId === slot.facultyId || t.batchId === slot.batchId)
    );
    if (conflict) {
      return {
        ok: false,
        conflict: `Scheduling conflict detected on ${slot.dayOfWeek} at ${slot.startTime} (same faculty, classroom, or batch).`,
      };
    }
    const created: TimetableSlot = { ...slot, id: `tt-${Date.now()}` };
    mutate((prev) => ({ ...prev, timetable: [...prev.timetable, created] }));
    pushToast('Timetable slot added');
    return { ok: true };
  };

  const addBatch: StoreContextValue['addBatch'] = (batch) => {
    const created: Batch = { ...batch, id: `bat-${Date.now()}`, enrolledCount: 0 };
    mutate((prev) => ({ ...prev, batches: [created, ...prev.batches] }));
    pushToast('Batch created', created.name);
    return created;
  };

  const submitLeaveRequest: StoreContextValue['submitLeaveRequest'] = (payload) => {
    const lv: LeaveRequest = { ...payload, id: `lv-${Date.now()}`, status: 'Pending' };
    const fac = db.faculty.find((f) => f.id === payload.facultyId);
    const apr: ApprovalRequest = {
      id: `apr-lv-${Date.now()}`,
      requestCode: `APR-26-${Math.floor(100 + Math.random() * 899)}`,
      category: 'Employee Leave',
      title: `Leave Request — ${fac?.name || 'Faculty'}`,
      description: `${payload.fromDate} to ${payload.toDate}: ${payload.reason}`,
      branchId: 'br-sonipat-main',
      requestedByUserId: payload.facultyId,
      requestedByName: fac?.name || 'Staff Member',
      requestedAt: todayISO(),
      approverRole: 'hr_manager',
      enforceSegregationOfDuties: true,
      status: 'Pending',
      referenceModule: 'hr',
      referenceId: lv.id,
      history: [{ actorName: fac?.name || 'Staff', actorRole: 'faculty', action: 'Submitted', comment: payload.reason, timestamp: todayISO() }],
    };
    mutate((prev) => ({
      ...prev,
      leaveRequests: [lv, ...prev.leaveRequests],
      approvals: [apr, ...prev.approvals],
    }));
    pushToast('Leave application submitted', 'Routed to HR & Institute Approvals queue.');
    return lv;
  };

  const updateLeaveStatus: StoreContextValue['updateLeaveStatus'] = (leaveId, status) => {
    mutate((prev) => ({
      ...prev,
      leaveRequests: prev.leaveRequests.map((l) => (l.id === leaveId ? { ...l, status } : l)),
      approvals: prev.approvals.map((a) => (a.referenceId === leaveId ? { ...a, status } : a)),
    }));
    pushToast(`Leave ${status.toLowerCase()}`);
  };

  // =============================================
  // ENTERPRISE ERP WORKFLOWS
  // =============================================
  const confirmAdmissionFromEnquiry: StoreContextValue['confirmAdmissionFromEnquiry'] = (
    enquiryId,
    courseId,
    batchId,
    scholarshipPercent,
    actorName = 'Priya Hooda'
  ) => {
    const enq = db.enquiries.find((e) => e.id === enquiryId);
    if (!enq) return null;
    if (enq.stage === 'Enrolled') {
      pushToast('Already enrolled', `${enq.studentName} is already converted.`, 'info');
      return null;
    }
    const created = createStudent({
      name: enq.studentName,
      gender: 'Male',
      currentClass: enq.currentClass,
      courseId,
      batchId,
      parentName: enq.parentName,
      parentPhone: enq.phone,
      email: enq.email,
      phone: enq.phone,
      scholarshipPercent,
      branchId: enq.branchId || 'br-sonipat-main',
    });

    mutate((prev) => ({
      ...prev,
      enquiries: prev.enquiries.map((e) =>
        e.id === enquiryId
          ? {
              ...e,
              stage: 'Enrolled',
              notes: [{ date: todayISO(), author: actorName, text: `Converted to Student ${created.studentCode} & invoiced.` }, ...e.notes],
            }
          : e
      ),
      campaigns: prev.campaigns.map((c) =>
        c.id === enq.campaignId ? { ...c, admissionsConverted: c.admissionsConverted + 1 } : c
      ),
    }));
    pushToast('Admission confirmed!', `${enq.studentName} converted to enrolled student & campaign ROI updated.`);
    return created;
  };

  const updateStudentLifecycle: StoreContextValue['updateStudentLifecycle'] = (studentId, payload) => {
    mutate((prev) => {
      const target = prev.students.find((s) => s.id === studentId);
      if (!target) return prev;
      const oldBatch = target.batchId;
      const nextStatus: Student['status'] =
        payload.newStage === 'Withdrawn' ? 'Archived' : payload.eventType === 'Re-enrollment' ? 'Active' : target.status;

      const updatedBatches =
        payload.newBatchId && payload.newBatchId !== oldBatch
          ? prev.batches.map((b) => {
              if (b.id === oldBatch) return { ...b, enrolledCount: Math.max(0, b.enrolledCount - 1) };
              if (b.id === payload.newBatchId) return { ...b, enrolledCount: b.enrolledCount + 1 };
              return b;
            })
          : prev.batches;

      return {
        ...prev,
        students: prev.students.map((s) =>
          s.id === studentId
            ? {
                ...s,
                lifecycleStage: payload.newStage || s.lifecycleStage,
                batchId: payload.newBatchId || s.batchId,
                courseId: payload.newCourseId || s.courseId,
                branchId: payload.newBranchId || s.branchId,
                status: nextStatus,
              }
            : s
        ),
        batches: updatedBatches,
        lifecycleEvents: [
          {
            id: `lce-${Date.now()}`,
            studentId,
            date: todayISO(),
            type: payload.eventType,
            title: `${payload.eventType}${payload.newStage ? ` → ${payload.newStage}` : ''}`,
            notes: payload.notes,
            actorName: payload.actorName,
          },
          ...prev.lifecycleEvents,
        ],
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            timestamp: new Date().toISOString(),
            actorName: payload.actorName,
            actorRole: 'institute_admin',
            action: `STUDENT_${payload.eventType.toUpperCase().replace(/\s+/g, '_')}`,
            entity: 'students',
            details: `${target.name} (${target.studentCode}): ${payload.notes}`,
          },
          ...prev.auditLogs,
        ],
      };
    });
    pushToast('Student lifecycle updated', `${payload.eventType} recorded.`);
  };

  const bulkImportStudentsCSV: StoreContextValue['bulkImportStudentsCSV'] = (rows) => {
    let count = 0;
    rows.forEach((r) => {
      if (!r.name.trim()) return;
      createStudent(r);
      count += 1;
    });
    pushToast('Bulk CSV import completed', `${count} student records imported, assigned to batches, and invoiced.`);
    return count;
  };

  const issueFeeRefund: StoreContextValue['issueFeeRefund'] = (studentId, amount, reason, actorName) => {
    const stu = db.students.find((s) => s.id === studentId);
    if (!stu) return { ok: false, error: 'Student not found.' };
    if (amount <= 0 || amount > stu.paidFee) {
      return { ok: false, error: 'Refund amount must be positive and cannot exceed total fee paid.' };
    }
    const tx: PaymentTransaction = {
      id: `pay-ref-${Date.now()}`,
      receiptNumber: `NEEV-CRN-26-${Math.floor(1000 + Math.random() * 8999)}`,
      studentId,
      amount: -amount,
      mode: 'Bank Transfer',
      purpose: 'Course Fee',
      status: 'Refunded',
      date: todayISO(),
      recordedBy: actorName,
      referenceId: `REFUND_${Date.now().toString().slice(-6)}`,
    };
    const jv: JournalEntry = {
      id: `jv-ref-${Date.now()}`,
      entryNumber: `JV-2026-${String(db.journalEntries.length + 1).padStart(4, '0')}`,
      date: todayISO(),
      branchId: stu.branchId || 'br-sonipat-main',
      financialYearId: 'fy-26-27',
      voucherType: 'Credit Note',
      referenceModule: 'fees',
      referenceId: tx.id,
      narration: `Fee Refund to ${stu.name} (${stu.studentCode}): ${reason}`,
      status: 'Posted',
      lines: [
        { id: `jl-${Date.now()}-1`, accountId: 'acc-4010', description: 'Tuition Income Reversed (Refund)', debit: amount, credit: 0 },
        { id: `jl-${Date.now()}-2`, accountId: 'acc-1020', description: 'HDFC Bank Refund Outflow', debit: 0, credit: amount },
      ],
      createdBy: actorName,
      postedAt: new Date().toISOString(),
    };
    mutate((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === studentId ? { ...s, paidFee: Math.max(0, s.paidFee - amount) } : s)),
      payments: [tx, ...prev.payments],
      journalEntries: [jv, ...prev.journalEntries],
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          timestamp: new Date().toISOString(),
          actorName,
          actorRole: 'accountant',
          action: 'FEE_REFUND_POSTED',
          entity: 'journal_entries',
          details: `Refunded ₹${amount} to ${stu.name} (${reason})`,
        },
        ...prev.auditLogs,
      ],
    }));
    pushToast('Refund processed', `Credit Note ${tx.receiptNumber} posted to ledger.`);
    return { ok: true };
  };

  // =============================================
  // DOUBLE-ENTRY ACCOUNTING ENGINE
  // =============================================
  const postJournalEntry: StoreContextValue['postJournalEntry'] = (payload) => {
    const totalDebit = payload.lines.reduce((s, l) => s + Number(l.debit || 0), 0);
    const totalCredit = payload.lines.reduce((s, l) => s + Number(l.credit || 0), 0);

    if (payload.lines.length < 2) {
      return { ok: false, error: 'A double-entry journal must have at least 2 lines (Debit and Credit).' };
    }
    if (totalDebit <= 0 || Math.abs(totalDebit - totalCredit) > 0.01) {
      return {
        ok: false,
        error: `Unbalanced Journal Entry blocked: Debits (₹${totalDebit.toFixed(2)}) must equal Credits (₹${totalCredit.toFixed(2)}).`,
      };
    }
    const monthPrefix = payload.date.slice(0, 7);
    const lockedPeriod = db.financialPeriods.find((p) => p.monthLabel === monthPrefix && p.locked);
    if (lockedPeriod && (payload.status || 'Posted') === 'Posted') {
      return {
        ok: false,
        error: `Financial Period "${lockedPeriod.displayName}" is locked. Unlock or select an open period.`,
      };
    }

    const entry: JournalEntry = {
      ...payload,
      id: `jv-${Date.now()}`,
      entryNumber: `JV-2026-${String(db.journalEntries.length + 1).padStart(4, '0')}`,
      status: payload.status || 'Posted',
      postedAt: (payload.status || 'Posted') === 'Posted' ? new Date().toISOString() : undefined,
    };

    mutate((prev) => ({
      ...prev,
      journalEntries: [entry, ...prev.journalEntries],
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          timestamp: new Date().toISOString(),
          actorName: payload.createdBy,
          actorRole: 'accountant',
          action: `JOURNAL_${entry.status.toUpperCase()}`,
          entity: 'journal_entries',
          details: `${entry.entryNumber} (${entry.voucherType}): ${entry.narration}`,
        },
        ...prev.auditLogs,
      ],
    }));
    pushToast(`Journal ${entry.entryNumber} ${entry.status.toLowerCase()}`, `Balanced ₹${totalDebit.toLocaleString('en-IN')}.`);
    return { ok: true, entry };
  };

  const reverseJournalEntry: StoreContextValue['reverseJournalEntry'] = (entryId, reason, actorName) => {
    const orig = db.journalEntries.find((j) => j.id === entryId);
    if (!orig) return { ok: false, error: 'Original journal entry not found.' };
    if (orig.status !== 'Posted') return { ok: false, error: 'Only Posted entries can be reversed.' };
    if (orig.reversedByEntryId) return { ok: false, error: 'Entry has already been reversed.' };

    const revId = `jv-rev-${Date.now()}`;
    const revNum = `JV-2026-${String(db.journalEntries.length + 1).padStart(4, '0')}`;
    const revEntry: JournalEntry = {
      id: revId,
      entryNumber: revNum,
      date: todayISO(),
      branchId: orig.branchId,
      financialYearId: orig.financialYearId,
      voucherType: 'Reversal',
      referenceModule: orig.referenceModule,
      referenceId: orig.id,
      narration: `REVERSAL of ${orig.entryNumber}: ${reason}`,
      status: 'Posted',
      lines: orig.lines.map((l, idx) => ({
        id: `jl-rev-${Date.now()}-${idx}`,
        accountId: l.accountId,
        description: `Reversal: ${l.description}`,
        debit: l.credit,
        credit: l.debit,
      })),
      createdBy: actorName,
      approvedBy: actorName,
      postedAt: new Date().toISOString(),
      reversesEntryId: orig.id,
    };

    mutate((prev) => ({
      ...prev,
      journalEntries: [
        revEntry,
        ...prev.journalEntries.map((j) =>
          j.id === entryId ? { ...j, status: 'Reversed' as const, reversedByEntryId: revId } : j
        ),
      ],
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          timestamp: new Date().toISOString(),
          actorName,
          actorRole: 'accountant',
          action: 'JOURNAL_REVERSED',
          entity: 'journal_entries',
          details: `${orig.entryNumber} reversed via ${revNum} (${reason})`,
        },
        ...prev.auditLogs,
      ],
    }));
    pushToast('Controlled reversal posted', `${orig.entryNumber} reversed cleanly by ${revNum}.`);
    return { ok: true };
  };

  const togglePeriodLock: StoreContextValue['togglePeriodLock'] = (periodId, actorName) => {
    mutate((prev) => ({
      ...prev,
      financialPeriods: prev.financialPeriods.map((p) =>
        p.id === periodId
          ? { ...p, locked: !p.locked, lockedBy: !p.locked ? actorName : undefined, lockedAt: !p.locked ? todayISO() : undefined }
          : p
      ),
    }));
    pushToast('Financial period updated');
  };

  const reconcileBankItem: StoreContextValue['reconcileBankItem'] = (itemId, journalEntryId) => {
    mutate((prev) => ({
      ...prev,
      bankReconciliations: prev.bankReconciliations.map((b) =>
        b.id === itemId ? { ...b, reconciled: !b.reconciled, matchedJournalEntryId: journalEntryId || b.matchedJournalEntryId } : b
      ),
    }));
    pushToast('Bank reconciliation updated');
  };

  const upsertFeeStructure: StoreContextValue['upsertFeeStructure'] = (fs) => {
    mutate((prev) => ({
      ...prev,
      feeStructures: prev.feeStructures.some((f) => f.id === fs.id)
        ? prev.feeStructures.map((f) => (f.id === fs.id ? fs : f))
        : [fs, ...prev.feeStructures],
    }));
    pushToast('Fee structure updated');
  };

  const submitExpense: StoreContextValue['submitExpense'] = (payload) => {
    const exp: ExpenseRecord = {
      ...payload,
      id: `exp-${Date.now()}`,
      expenseCode: `EXP-26-${String(db.expenses.length + 1).padStart(3, '0')}`,
      status: 'Submitted',
    };
    const apr: ApprovalRequest = {
      id: `apr-exp-${Date.now()}`,
      requestCode: `APR-26-${Math.floor(200 + Math.random() * 799)}`,
      category: 'Expense Request',
      title: `${exp.category}: ${exp.vendorName}`,
      description: exp.description,
      branchId: exp.branchId,
      amountInr: exp.amount,
      requestedByUserId: exp.submittedByUserId,
      requestedByName: exp.submittedByName,
      requestedAt: todayISO(),
      approverRole: 'accountant',
      enforceSegregationOfDuties: true,
      status: 'Pending',
      referenceModule: 'finance',
      referenceId: exp.id,
      history: [{ actorName: exp.submittedByName, actorRole: 'employee', action: 'Submitted', comment: exp.description, timestamp: todayISO() }],
    };
    mutate((prev) => ({
      ...prev,
      expenses: [exp, ...prev.expenses],
      approvals: [apr, ...prev.approvals],
    }));
    pushToast('Expense submitted', `${exp.expenseCode} routed to Manager & Finance approval.`);
    return exp;
  };

  const advanceExpenseWorkflow: StoreContextValue['advanceExpenseWorkflow'] = (
    expenseId,
    nextStatus,
    actorUserId,
    actorName,
    actorRole
  ) => {
    const exp = db.expenses.find((e) => e.id === expenseId);
    if (!exp) return { ok: false, error: 'Expense record not found.' };
    if (exp.submittedByUserId === actorUserId && nextStatus !== 'Rejected' && actorRole !== 'owner') {
      return { ok: false, error: 'Segregation of Duties: Submitter cannot approve their own expense request.' };
    }

    mutate((prev) => {
      const cat = prev.expenseCategories.find((c) => c.name === exp.category);
      const glExpAcc = cat?.glAccountId || 'acc-5080';
      const glPayAcc = exp.paymentMethod === 'Cash' ? 'acc-1010' : 'acc-1020';
      let jvId = exp.journalEntryId;
      const nextJournals = [...prev.journalEntries];

      if (nextStatus === 'Paid' && !jvId) {
        jvId = `jv-exp-${Date.now()}`;
        nextJournals.unshift({
          id: jvId,
          entryNumber: `JV-2026-${String(prev.journalEntries.length + 1).padStart(4, '0')}`,
          date: todayISO(),
          branchId: exp.branchId,
          financialYearId: 'fy-26-27',
          voucherType: 'Expense',
          referenceModule: 'expenses',
          referenceId: exp.id,
          narration: `${exp.expenseCode} Paid: ${exp.category} — ${exp.vendorName}`,
          status: 'Posted',
          lines: [
            { id: `jl-${Date.now()}-1`, accountId: glExpAcc, description: exp.description, debit: exp.amount, credit: 0 },
            { id: `jl-${Date.now()}-2`, accountId: glPayAcc, description: `Paid via ${exp.paymentMethod}`, debit: 0, credit: exp.amount },
          ],
          createdBy: actorName,
          approvedBy: exp.financeApprovedBy || actorName,
          postedAt: new Date().toISOString(),
        });
      }

      return {
        ...prev,
        expenses: prev.expenses.map((e) =>
          e.id === expenseId
            ? {
                ...e,
                status: nextStatus,
                managerApprovedBy: nextStatus === 'Manager Approved' ? actorName : e.managerApprovedBy,
                financeApprovedBy: nextStatus === 'Finance Approved' ? actorName : e.financeApprovedBy,
                journalEntryId: jvId,
              }
            : e
        ),
        journalEntries: nextJournals,
        approvals:
          nextStatus === 'Paid' || nextStatus === 'Finance Approved' || nextStatus === 'Rejected'
            ? prev.approvals.map((a) =>
                a.referenceId === expenseId
                  ? { ...a, status: nextStatus === 'Rejected' ? 'Rejected' : 'Approved' }
                  : a
              )
            : prev.approvals,
      };
    });
    pushToast(`Expense marked ${nextStatus}`, nextStatus === 'Paid' ? 'Posted automatically to General Ledger.' : undefined);
    return { ok: true };
  };

  // =============================================
  // HRMS & PAYROLL
  // =============================================
  const addEmployee: StoreContextValue['addEmployee'] = (emp) => {
    const created: Employee = {
      ...emp,
      id: `emp-${Date.now()}`,
      empCode: `NEEV-EMP-${String(db.employees.length + 101)}`,
      documents: [{ name: 'Offer Letter & Onboarding Pack.pdf', status: 'Pending', uploadedAt: todayISO() }],
    };
    mutate((prev) => ({
      ...prev,
      employees: [created, ...prev.employees],
    }));
    pushToast('Employee onboarded', `${created.name} (${created.empCode}) added to HR directory.`);
    return created;
  };

  const markEmployeeAttendance: StoreContextValue['markEmployeeAttendance'] = (date, branchId, statuses) => {
    mutate((prev) => {
      const filtered = prev.employeeAttendance.filter((a) => a.date !== date);
      const recs: EmployeeAttendanceRecord[] = Object.entries(statuses).map(([employeeId, status]) => ({
        id: `eatt-${date}-${employeeId}`,
        date,
        employeeId,
        branchId,
        status,
        checkIn: status === 'Present' ? '09:28' : undefined,
        checkOut: status === 'Present' ? '18:30' : undefined,
        overtimeHours: 0,
      }));
      return { ...prev, employeeAttendance: [...recs, ...filtered] };
    });
    pushToast('Staff attendance saved', `Recorded attendance for ${date}.`);
  };

  const generateDraftPayrollRun: StoreContextValue['generateDraftPayrollRun'] = (
    monthLabel,
    monthDisplay,
    branchId,
    createdBy
  ) => {
    const activeEmps = db.employees.filter(
      (e) => e.status !== 'Offboarded' && (branchId === 'all' || e.branchId === branchId)
    );
    const items: PayrollItem[] = activeEmps.map((emp) => {
      const empAbsences = db.employeeAttendance.filter(
        (a) => a.employeeId === emp.id && a.date.startsWith(monthLabel) && a.status === 'Absent'
      ).length;
      const unpaidLeaveDays = Math.max(0, empAbsences);
      const workingDays = 26;
      const presentDays = Math.max(0, workingDays - unpaidLeaveDays);
      const perDayBasic = Math.round(emp.basicSalary / workingDays);
      const unpaidDed = unpaidLeaveDays * perDayBasic;
      const gross = emp.basicSalary + emp.hra + emp.academicAllowance;
      const pf = emp.pfEnabled ? Math.round((emp.basicSalary * emp.pfPercent) / 100) : 0;
      const esi = emp.esiEnabled ? Math.round((gross * emp.esiPercent) / 100) : 0;
      const tds = Math.round((gross * emp.tdsPercent) / 100);
      const statutory = pf + esi + tds;
      const activeAdvance = db.salaryAdvances.find((a) => a.employeeId === emp.id && a.status === 'Active');
      const advRec = activeAdvance ? Math.min(2000, activeAdvance.remainingAmount) : 0;
      const totalDed = statutory + unpaidDed + advRec;
      return {
        employeeId: emp.id,
        employeeName: emp.name,
        empCode: emp.empCode,
        department: emp.designation,
        workingDays,
        presentDays,
        unpaidLeaveDays,
        basicSalary: emp.basicSalary,
        allowances: emp.hra + emp.academicAllowance,
        incentivesBonus: 0,
        overtimePay: 0,
        unpaidLeaveDeduction: unpaidDed,
        advanceRecovery: advRec,
        statutoryDeductions: statutory,
        otherDeductions: 0,
        grossSalary: gross,
        netSalary: Math.max(0, gross - totalDed),
      };
    });

    const totalGross = items.reduce((s, i) => s + i.grossSalary, 0);
    const totalDeductions = items.reduce((s, i) => s + i.statutoryDeductions + i.unpaidLeaveDeduction + i.advanceRecovery, 0);
    const totalNet = items.reduce((s, i) => s + i.netSalary, 0);

    const run: PayrollRun = {
      id: `pr-${Date.now()}`,
      runCode: `PAY-${monthLabel.replace('-', '')}`,
      monthLabel,
      monthDisplay,
      branchId: branchId === 'all' ? 'br-sonipat-main' : branchId,
      status: 'Draft',
      items,
      totalGross,
      totalDeductions,
      totalNet,
      createdBy,
    };

    mutate((prev) => ({ ...prev, payrollRuns: [run, ...prev.payrollRuns] }));
    pushToast('Draft payroll generated', `${run.runCode} calculated from attendance & salary structures.`);
    return run;
  };

  const updatePayrollItemAdjustment: StoreContextValue['updatePayrollItemAdjustment'] = (
    runId,
    employeeId,
    field,
    value
  ) => {
    mutate((prev) => ({
      ...prev,
      payrollRuns: prev.payrollRuns.map((pr) => {
        if (pr.id !== runId || pr.status === 'Approved' || pr.status === 'Paid') return pr;
        const items = pr.items.map((it) => {
          if (it.employeeId !== employeeId) return it;
          const nextIt = { ...it, [field]: Math.max(0, value) };
          const gross = nextIt.basicSalary + nextIt.allowances + nextIt.incentivesBonus + nextIt.overtimePay;
          const ded = nextIt.statutoryDeductions + nextIt.unpaidLeaveDeduction + nextIt.advanceRecovery + nextIt.otherDeductions;
          return { ...nextIt, grossSalary: gross, netSalary: Math.max(0, gross - ded) };
        });
        return {
          ...pr,
          items,
          totalGross: items.reduce((s, i) => s + i.grossSalary, 0),
          totalDeductions: items.reduce((s, i) => s + i.statutoryDeductions + i.unpaidLeaveDeduction + i.advanceRecovery + i.otherDeductions, 0),
          totalNet: items.reduce((s, i) => s + i.netSalary, 0),
        };
      }),
    }));
  };

  const advancePayrollWorkflow: StoreContextValue['advancePayrollWorkflow'] = (
    runId,
    nextStatus,
    actorName,
    actorRole
  ) => {
    const run = db.payrollRuns.find((r) => r.id === runId);
    if (!run) return { ok: false, error: 'Payroll run not found.' };
    if (nextStatus === 'Approved' && run.createdBy === actorName && actorRole !== 'owner') {
      return { ok: false, error: 'Segregation of Duties: Payroll creator cannot self-approve final run.' };
    }

    mutate((prev) => {
      const nextJournals = [...prev.journalEntries];
      let liabId = run.liabilityJournalId;
      let payId = run.paymentJournalId;

      if (nextStatus === 'Approved' && !liabId) {
        liabId = `jv-payliab-${Date.now()}`;
        const statDed = run.items.reduce((s, i) => s + i.statutoryDeductions, 0);
        const otherDed = run.totalGross - run.totalNet - statDed;
        nextJournals.unshift({
          id: liabId,
          entryNumber: `JV-2026-${String(prev.journalEntries.length + 1).padStart(4, '0')}`,
          date: todayISO(),
          branchId: run.branchId,
          financialYearId: 'fy-26-27',
          voucherType: 'Payroll',
          referenceModule: 'payroll',
          referenceId: run.id,
          narration: `${run.monthDisplay} Payroll Approved & Liability Accrued`,
          status: 'Posted',
          lines: [
            { id: `jl-${Date.now()}-1`, accountId: 'acc-5010', description: 'Payroll Expense', debit: run.totalGross, credit: 0 },
            { id: `jl-${Date.now()}-2`, accountId: 'acc-2020', description: 'Net Salaries Payable', debit: 0, credit: run.totalNet + otherDed },
            { id: `jl-${Date.now()}-3`, accountId: 'acc-2030', description: 'Configurable Statutory Deductions', debit: 0, credit: statDed },
          ],
          createdBy: actorName,
          approvedBy: actorName,
          postedAt: new Date().toISOString(),
        });
      }

      if (nextStatus === 'Paid' && !payId) {
        payId = `jv-paydisb-${Date.now()}`;
        nextJournals.unshift({
          id: payId,
          entryNumber: `JV-2026-${String(nextJournals.length + 1).padStart(4, '0')}`,
          date: todayISO(),
          branchId: run.branchId,
          financialYearId: 'fy-26-27',
          voucherType: 'Payment',
          referenceModule: 'payroll',
          referenceId: run.id,
          narration: `${run.monthDisplay} Salaries Disbursed via HDFC Bank`,
          status: 'Posted',
          lines: [
            { id: `jl-${Date.now()}-4`, accountId: 'acc-2020', description: 'Salaries Payable Settled', debit: run.totalNet, credit: 0 },
            { id: `jl-${Date.now()}-5`, accountId: 'acc-1020', description: 'HDFC Bank Salary Transfer', debit: 0, credit: run.totalNet },
          ],
          createdBy: actorName,
          approvedBy: actorName,
          postedAt: new Date().toISOString(),
        });
      }

      return {
        ...prev,
        payrollRuns: prev.payrollRuns.map((pr) =>
          pr.id === runId
            ? {
                ...pr,
                status: nextStatus,
                approvedBy: nextStatus === 'Approved' ? actorName : pr.approvedBy,
                paidDate: nextStatus === 'Paid' ? todayISO() : pr.paidDate,
                liabilityJournalId: liabId,
                paymentJournalId: payId,
              }
            : pr
        ),
        journalEntries: nextJournals,
      };
    });

    pushToast(`Payroll ${nextStatus}`, nextStatus === 'Approved' || nextStatus === 'Paid' ? 'Posted automatically to General Ledger.' : undefined);
    return { ok: true };
  };

  // =============================================
  // PROCUREMENT & INVENTORY
  // =============================================
  const createVendor: StoreContextValue['createVendor'] = (vendor) => {
    const created: Vendor = {
      ...vendor,
      id: `ven-${Date.now()}`,
      code: `VND-${String(db.vendors.length + 1).padStart(3, '0')}`,
      outstandingPayable: 0,
      status: 'Active',
    };
    mutate((prev) => ({ ...prev, vendors: [created, ...prev.vendors] }));
    pushToast('Vendor added', created.name);
    return created;
  };

  const createPurchaseOrder: StoreContextValue['createPurchaseOrder'] = (po) => {
    const created: PurchaseOrder = {
      ...po,
      id: `po-${Date.now()}`,
      poNumber: `PO-NEEV-26-${String(db.purchaseOrders.length + 14)}`,
      paidAmount: 0,
      workflowStatus: 'Purchase Request',
    };
    mutate((prev) => ({ ...prev, purchaseOrders: [created, ...prev.purchaseOrders] }));
    pushToast('Purchase request raised', created.poNumber);
    return created;
  };

  const advancePurchaseOrder: StoreContextValue['advancePurchaseOrder'] = (poId, nextStatus, actorName) => {
    mutate((prev) => {
      const po = prev.purchaseOrders.find((p) => p.id === poId);
      if (!po) return prev;
      let nextInv = prev.inventoryItems;
      const nextMovements = [...prev.stockMovements];
      let nextVendors = prev.vendors;
      const nextJournals = [...prev.journalEntries];
      let grn = po.grnNumber;

      if (nextStatus === 'Goods Received' && po.workflowStatus !== 'Goods Received') {
        grn = `GRN-26-${Math.floor(100 + Math.random() * 899)}`;
        nextInv = prev.inventoryItems.map((item) => {
          const line = po.items.find((pi) => pi.inventoryItemId === item.id);
          if (!line) return item;
          nextMovements.unshift({
            id: `sm-${Date.now()}-${item.id}`,
            date: todayISO(),
            inventoryItemId: item.id,
            branchId: po.branchId,
            type: 'Receipt (GRN)',
            quantityDelta: line.qty,
            referenceCode: grn!,
            remarks: `Received via ${po.poNumber}`,
            actorName,
          });
          return { ...item, currentStock: item.currentStock + line.qty };
        });
        // Credit Vendor AP & Debit Inventory Asset
        nextVendors = prev.vendors.map((v) =>
          v.id === po.vendorId ? { ...v, outstandingPayable: v.outstandingPayable + po.totalAmount } : v
        );
        nextJournals.unshift({
          id: `jv-grn-${Date.now()}`,
          entryNumber: `JV-2026-${String(prev.journalEntries.length + 1).padStart(4, '0')}`,
          date: todayISO(),
          branchId: po.branchId,
          financialYearId: 'fy-26-27',
          voucherType: 'Journal',
          referenceModule: 'procurement',
          referenceId: po.id,
          narration: `${grn} Goods Received against ${po.poNumber}`,
          status: 'Posted',
          lines: [
            { id: `jl-${Date.now()}-1`, accountId: 'acc-1200', description: `Inventory Received (${grn})`, debit: po.totalAmount, credit: 0 },
            { id: `jl-${Date.now()}-2`, accountId: 'acc-2010', description: 'Accounts Payable (Vendor)', debit: 0, credit: po.totalAmount },
          ],
          createdBy: actorName,
          postedAt: new Date().toISOString(),
        });
      }

      if (nextStatus === 'Paid' && po.paidAmount < po.totalAmount) {
        const balance = po.totalAmount - po.paidAmount;
        nextVendors = prev.vendors.map((v) =>
          v.id === po.vendorId ? { ...v, outstandingPayable: Math.max(0, v.outstandingPayable - balance) } : v
        );
        nextJournals.unshift({
          id: `jv-vpay-${Date.now()}`,
          entryNumber: `JV-2026-${String(nextJournals.length + 1).padStart(4, '0')}`,
          date: todayISO(),
          branchId: po.branchId,
          financialYearId: 'fy-26-27',
          voucherType: 'Payment',
          referenceModule: 'procurement',
          referenceId: po.id,
          narration: `Vendor Payment Settled for ${po.poNumber}`,
          status: 'Posted',
          lines: [
            { id: `jl-${Date.now()}-3`, accountId: 'acc-2010', description: `AP Cleared (${po.poNumber})`, debit: balance, credit: 0 },
            { id: `jl-${Date.now()}-4`, accountId: 'acc-1020', description: 'HDFC Bank Vendor Transfer', debit: 0, credit: balance },
          ],
          createdBy: actorName,
          postedAt: new Date().toISOString(),
        });
      }

      return {
        ...prev,
        purchaseOrders: prev.purchaseOrders.map((p) =>
          p.id === poId
            ? {
                ...p,
                workflowStatus: nextStatus,
                grnNumber: grn,
                paidAmount: nextStatus === 'Paid' ? p.totalAmount : p.paidAmount,
              }
            : p
        ),
        inventoryItems: nextInv,
        stockMovements: nextMovements,
        vendors: nextVendors,
        journalEntries: nextJournals,
      };
    });
    pushToast(`Purchase Order → ${nextStatus}`);
  };

  const addInventoryItem: StoreContextValue['addInventoryItem'] = (item) => {
    const created: InventoryItem = { ...item, id: `inv-itm-${Date.now()}` };
    mutate((prev) => ({ ...prev, inventoryItems: [created, ...prev.inventoryItems] }));
    pushToast('Inventory item added', created.name);
    return created;
  };

  const adjustInventoryStock: StoreContextValue['adjustInventoryStock'] = (itemId, delta, type, remarks, actorName) => {
    const item = db.inventoryItems.find((i) => i.id === itemId);
    if (!item) return { ok: false, error: 'Inventory item not found.' };
    if (item.currentStock + delta < 0 && !item.allowNegativeOverride) {
      return { ok: false, error: `Insufficient stock (${item.currentStock} available). Negative stock is blocked by policy.` };
    }
    mutate((prev) => ({
      ...prev,
      inventoryItems: prev.inventoryItems.map((i) =>
        i.id === itemId
          ? {
              ...i,
              currentStock: i.currentStock + delta,
              damagedQty: type === 'Damage / Write-off' ? i.damagedQty + Math.abs(delta) : i.damagedQty,
            }
          : i
      ),
      stockMovements: [
        {
          id: `sm-${Date.now()}`,
          date: todayISO(),
          inventoryItemId: itemId,
          branchId: item.branchId,
          type,
          quantityDelta: delta,
          referenceCode: `STK-${Date.now().toString().slice(-5)}`,
          remarks,
          actorName,
        },
        ...prev.stockMovements,
      ],
    }));
    pushToast('Stock updated', `${item.name} (${delta > 0 ? `+${delta}` : delta})`);
    return { ok: true };
  };

  const issueMaterialToStudents: StoreContextValue['issueMaterialToStudents'] = (itemId, studentIds, batchId, actorName) => {
    const item = db.inventoryItems.find((i) => i.id === itemId);
    if (!item) return { ok: false, error: 'Item not found.' };
    const totalQty = studentIds.length;
    if (item.currentStock < totalQty && !item.allowNegativeOverride) {
      return { ok: false, error: `Only ${item.currentStock} units in stock; ${totalQty} requested.` };
    }
    mutate((prev) => ({
      ...prev,
      inventoryItems: prev.inventoryItems.map((i) => (i.id === itemId ? { ...i, currentStock: i.currentStock - totalQty } : i)),
      materialIssues: [
        ...studentIds.map((studentId, idx) => ({
          id: `mis-${Date.now()}-${idx}`,
          date: todayISO(),
          studentId,
          batchId,
          inventoryItemId: itemId,
          quantity: 1,
          issuedBy: actorName,
        })),
        ...prev.materialIssues,
      ],
      stockMovements: [
        {
          id: `sm-${Date.now()}`,
          date: todayISO(),
          inventoryItemId: itemId,
          branchId: item.branchId,
          type: studentIds.length > 1 ? 'Issue to Batch' : 'Issue to Student',
          quantityDelta: -totalQty,
          referenceCode: batchId,
          remarks: `Issued to ${totalQty} student(s)`,
          actorName,
        },
        ...prev.stockMovements,
      ],
    }));
    pushToast('Study materials issued', `${totalQty} unit(s) of ${item.name} distributed.`);
    return { ok: true };
  };

  // =============================================
  // ASSETS, LIBRARY & FRONT OFFICE
  // =============================================
  const addAsset: StoreContextValue['addAsset'] = (asset) => {
    const created: FixedAsset = { ...asset, id: `ast-${Date.now()}`, assetCode: `NEEV-AST-${101 + db.assets.length}` };
    mutate((prev) => ({ ...prev, assets: [created, ...prev.assets] }));
    pushToast('Fixed asset registered', created.assetCode);
    return created;
  };

  const createMaintenanceRequest: StoreContextValue['createMaintenanceRequest'] = (req) => {
    const created: MaintenanceRequest = {
      ...req,
      id: `mnt-${Date.now()}`,
      ticketCode: `MNT-26-${String(db.maintenanceRequests.length + 12)}`,
      reportedDate: todayISO(),
      status: 'Open',
    };
    mutate((prev) => ({ ...prev, maintenanceRequests: [created, ...prev.maintenanceRequests] }));
    pushToast('Maintenance ticket created', created.ticketCode);
    return created;
  };

  const updateMaintenanceStatus: StoreContextValue['updateMaintenanceStatus'] = (reqId, status) => {
    mutate((prev) => ({
      ...prev,
      maintenanceRequests: prev.maintenanceRequests.map((m) => (m.id === reqId ? { ...m, status } : m)),
    }));
    pushToast('Maintenance status updated');
  };

  const addLibraryBook: StoreContextValue['addLibraryBook'] = (book) => {
    const created: LibraryBook = { ...book, id: `lib-${Date.now()}`, barcodeCode: `NEEV-LIB-${String(db.libraryBooks.length + 1).padStart(4, '0')}` };
    mutate((prev) => ({ ...prev, libraryBooks: [created, ...prev.libraryBooks] }));
    pushToast('Book catalogued', created.barcodeCode);
    return created;
  };

  const issueLibraryBook: StoreContextValue['issueLibraryBook'] = (bookId, studentId, dueDate) => {
    const book = db.libraryBooks.find((b) => b.id === bookId);
    if (!book || book.availableCopies <= 0) {
      return { ok: false, error: 'No available copies left in library.' };
    }
    mutate((prev) => ({
      ...prev,
      libraryBooks: prev.libraryBooks.map((b) => (b.id === bookId ? { ...b, availableCopies: b.availableCopies - 1 } : b)),
      libraryTransactions: [
        {
          id: `ltx-${Date.now()}`,
          bookId,
          copyCode: `${book.barcodeCode}-C${book.availableCopies}`,
          studentId,
          issueDate: todayISO(),
          dueDate,
          fineInr: 0,
          status: 'Issued',
        },
        ...prev.libraryTransactions,
      ],
    }));
    pushToast('Book issued', `${book.title} issued until ${dueDate}.`);
    return { ok: true };
  };

  const returnLibraryBook: StoreContextValue['returnLibraryBook'] = (txId) => {
    mutate((prev) => {
      const tx = prev.libraryTransactions.find((t) => t.id === txId);
      if (!tx || tx.status === 'Returned') return prev;
      return {
        ...prev,
        libraryBooks: prev.libraryBooks.map((b) =>
          b.id === tx.bookId ? { ...b, availableCopies: Math.min(b.totalCopies, b.availableCopies + 1) } : b
        ),
        libraryTransactions: prev.libraryTransactions.map((t) =>
          t.id === txId ? { ...t, status: 'Returned', returnDate: todayISO() } : t
        ),
      };
    });
    pushToast('Book returned to shelf');
  };

  const logVisitor: StoreContextValue['logVisitor'] = (visitor) => {
    const created: VisitorRecord = {
      ...visitor,
      id: `vis-${Date.now()}`,
      visitorCode: `${visitor.type === 'Phone Enquiry' ? 'TEL' : visitor.type === 'Document In/Out' ? 'DOC' : 'VIS'}-26-${Math.floor(405 + Math.random() * 500)}`,
      date: todayISO(),
    };
    mutate((prev) => ({ ...prev, visitors: [created, ...prev.visitors] }));
    pushToast('Front office entry logged', created.visitorCode);
    return created;
  };

  const checkOutVisitor: StoreContextValue['checkOutVisitor'] = (visitorId) => {
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    mutate((prev) => ({
      ...prev,
      visitors: prev.visitors.map((v) => (v.id === visitorId ? { ...v, checkOutTime: hhmm } : v)),
    }));
    pushToast('Visitor checked out', hhmm);
  };

  // =============================================
  // MARKETING, APPROVALS, COMMS, DOCS, GOVERNANCE
  // =============================================
  const createCampaign: StoreContextValue['createCampaign'] = (cmp) => {
    const created: MarketingCampaign = {
      ...cmp,
      id: `cmp-${Date.now()}`,
      code: `CMP-26-${String(db.campaigns.length + 10)}`,
      leadsGenerated: 0,
      admissionsConverted: 0,
    };
    mutate((prev) => ({ ...prev, campaigns: [created, ...prev.campaigns] }));
    pushToast('Campaign launched', created.name);
    return created;
  };

  const addReferral: StoreContextValue['addReferral'] = (ref) => {
    const created: ReferralRecord = { ...ref, id: `ref-${Date.now()}`, createdAt: todayISO() };
    mutate((prev) => ({ ...prev, referrals: [created, ...prev.referrals] }));
    pushToast('Referral logged');
    return created;
  };

  const decideApproval: StoreContextValue['decideApproval'] = (
    approvalId,
    decision,
    actorUserId,
    actorName,
    actorRole,
    comment
  ) => {
    const apr = db.approvals.find((a) => a.id === approvalId);
    if (!apr) return { ok: false, error: 'Approval request not found.' };
    if (apr.enforceSegregationOfDuties && apr.requestedByUserId === actorUserId && actorRole !== 'owner') {
      return {
        ok: false,
        error: 'Segregation of Duties enforced: You cannot approve your own submitted request.',
      };
    }

    // Cascade into linked entity
    if (apr.category === 'Employee Leave' && apr.referenceId) {
      updateLeaveStatus(apr.referenceId, decision);
    } else if (apr.category === 'Expense Request' && apr.referenceId) {
      advanceExpenseWorkflow(
        apr.referenceId,
        decision === 'Approved' ? 'Paid' : 'Rejected',
        actorUserId,
        actorName,
        actorRole
      );
    }

    mutate((prev) => ({
      ...prev,
      approvals: prev.approvals.map((a) =>
        a.id === approvalId
          ? {
              ...a,
              status: decision,
              history: [
                ...a.history,
                { actorName, actorRole, action: decision, comment: comment || decision, timestamp: todayISO() },
              ],
            }
          : a
      ),
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          timestamp: new Date().toISOString(),
          actorName,
          actorRole,
          action: `APPROVAL_${decision.toUpperCase()}`,
          entity: 'approvals',
          details: `${apr.requestCode} (${apr.title}) ${decision}`,
        },
        ...prev.auditLogs,
      ],
    }));
    pushToast(`Request ${decision.toLowerCase()}`, apr.requestCode);
    return { ok: true };
  };

  const sendCommunication: StoreContextValue['sendCommunication'] = (payload) => {
    const log: CommunicationLog = {
      id: `clog-${Date.now()}`,
      sentAt: todayISO(),
      channel: payload.channel,
      audienceLabel: payload.audienceLabel,
      recipientCount: payload.recipientCount,
      subject: payload.subject,
      previewText: payload.previewText,
      status: 'Simulated Delivered',
      sentBy: payload.sentBy,
    };
    mutate((prev) => ({
      ...prev,
      commLogs: [log, ...prev.commLogs],
      notifications: payload.alsoNotifyRoles?.length
        ? [
            {
              id: `not-comm-${Date.now()}`,
              title: payload.subject,
              message: payload.previewText.slice(0, 120),
              roleTargets: payload.alsoNotifyRoles,
              createdAt: todayISO(),
              read: false,
            },
            ...prev.notifications,
          ]
        : prev.notifications,
    }));
    pushToast(`Message sent (${payload.channel})`, `Simulated delivery to ${payload.recipientCount} recipients.`);
    return log;
  };

  const addManagedDocument: StoreContextValue['addManagedDocument'] = (doc) => {
    const created: ManagedDocument = {
      ...doc,
      id: `doc-${Date.now()}`,
      docNumber: `DOC-NEEV-26-${String(db.documents.length + 1).padStart(4, '0')}`,
      uploadedAt: todayISO(),
    };
    mutate((prev) => ({ ...prev, documents: [created, ...prev.documents] }));
    pushToast('Document vaulted', created.docNumber);
    return created;
  };

  const addErpTask: StoreContextValue['addErpTask'] = (task) => {
    const created: ErpTask = { ...task, id: `tsk-${Date.now()}`, completed: false };
    mutate((prev) => ({ ...prev, tasks: [created, ...prev.tasks] }));
    pushToast('Task added');
    return created;
  };

  const toggleErpTask: StoreContextValue['toggleErpTask'] = (taskId) => {
    mutate((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)),
    }));
  };

  const updateLessonPlanProgress: StoreContextValue['updateLessonPlanProgress'] = (planId, completedHours) => {
    mutate((prev) => ({
      ...prev,
      lessonPlans: prev.lessonPlans.map((lp) =>
        lp.id === planId
          ? {
              ...lp,
              completedHours: Math.min(lp.plannedHours, Math.max(0, completedHours)),
              status: completedHours >= lp.plannedHours ? 'Completed' : completedHours >= lp.plannedHours * 0.7 ? 'On Track' : 'Behind Schedule',
            }
          : lp
      ),
    }));
    pushToast('Syllabus progress updated');
  };

  const resolveRecheckRequest: StoreContextValue['resolveRecheckRequest'] = (planId, studentId, questionNo, status) => {
    mutate((prev) => ({
      ...prev,
      examHallPlans: prev.examHallPlans.map((eh) =>
        eh.id === planId
          ? {
              ...eh,
              recheckRequests: eh.recheckRequests.map((r) =>
                r.studentId === studentId && r.questionNo === questionNo ? { ...r, status } : r
              ),
            }
          : eh
      ),
    }));
    pushToast('Recheck request resolved');
  };

  const publishExamResult: StoreContextValue['publishExamResult'] = (examId, actorName) => {
    mutate((prev) => ({
      ...prev,
      examinations: prev.examinations.map((ex) => (ex.id === examId ? { ...ex, status: 'Completed' } : ex)),
      notifications: [
        {
          id: `not-res-${Date.now()}`,
          title: 'Exam Result Published',
          message: `Official rank & analytics published by ${actorName}.`,
          roleTargets: ['student', 'parent', 'academic_coordinator'],
          createdAt: todayISO(),
          read: false,
          link: '/portal/student/exams',
        },
        ...prev.notifications,
      ],
    }));
    pushToast('Examination results published');
  };

  const addBranch: StoreContextValue['addBranch'] = (branch) => {
    const created: Branch = { ...branch, id: `br-${Date.now()}` };
    mutate((prev) => ({ ...prev, branches: [...prev.branches, created] }));
    pushToast('Branch profile added', created.name);
    return created;
  };

  const updateRolePermission: StoreContextValue['updateRolePermission'] = (role, module, actions) => {
    mutate((prev) => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [role]: {
          ...(prev.permissions[role] || {}),
          [module]: actions,
        },
      },
    }));
    pushToast('RBAC permissions updated', `${role} → ${module}`);
  };

  return (
    <StoreContext.Provider
      value={{
        db,
        toasts,
        pushToast,
        dismissToast,
        resetAllDemoData,
        submitEnquiry,
        updateEnquiryStage,
        submitAdmissionApplication,
        createStudent,
        updateStudentBatch,
        archiveStudent,
        markBatchAttendance,
        createAssignment,
        submitAssignment,
        evaluateSubmission,
        submitExamAttempt,
        createExamination,
        recordPayment,
        verifyPayment,
        publishAnnouncement,
        markNotificationRead,
        upsertCourse,
        toggleCoursePublish,
        updateSettings,
        updateScholarshipConfig,
        submitDoubt,
        resolveDoubt,
        addStudyMaterial,
        toggleBookmarkMaterial,
        registerScholarship,
        schedulePTM,
        addTimetableSlot,
        addBatch,
        submitLeaveRequest,
        updateLeaveStatus,
        confirmAdmissionFromEnquiry,
        updateStudentLifecycle,
        bulkImportStudentsCSV,
        issueFeeRefund,
        postJournalEntry,
        reverseJournalEntry,
        togglePeriodLock,
        reconcileBankItem,
        upsertFeeStructure,
        submitExpense,
        advanceExpenseWorkflow,
        addEmployee,
        markEmployeeAttendance,
        generateDraftPayrollRun,
        updatePayrollItemAdjustment,
        advancePayrollWorkflow,
        createVendor,
        createPurchaseOrder,
        advancePurchaseOrder,
        addInventoryItem,
        adjustInventoryStock,
        issueMaterialToStudents,
        addAsset,
        createMaintenanceRequest,
        updateMaintenanceStatus,
        addLibraryBook,
        issueLibraryBook,
        returnLibraryBook,
        logVisitor,
        checkOutVisitor,
        createCampaign,
        addReferral,
        decideApproval,
        sendCommunication,
        addManagedDocument,
        addErpTask,
        toggleErpTask,
        updateLessonPlanProgress,
        resolveRecheckRequest,
        publishExamResult,
        addBranch,
        updateRolePermission,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
