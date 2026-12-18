import { buildErpSeedData } from '../data/erpSeed';
import { createInitialDemoDatabase } from '../data/mockGenerator';
import { NeevDemoDatabase } from '../types';

const STORAGE_KEY = 'neev_the_foundation_demo_db_v2';
const LEGACY_KEY_V1 = 'neev_the_foundation_demo_db_v1';

export function loadDemoDatabase(): NeevDemoDatabase {
  try {
    const rawV2 = localStorage.getItem(STORAGE_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as NeevDemoDatabase;
      if (parsed && parsed.version === 2 && Array.isArray(parsed.accounts) && Array.isArray(parsed.employees)) {
        return parsed;
      }
    }

    // Migrate v1 seamlessly if present
    const rawV1 = localStorage.getItem(LEGACY_KEY_V1);
    if (rawV1) {
      const v1 = JSON.parse(rawV1) as NeevDemoDatabase;
      if (v1 && Array.isArray(v1.students) && Array.isArray(v1.courses)) {
        const erpSeed = buildErpSeedData(v1);
        const migrated: NeevDemoDatabase = {
          ...v1,
          version: 2,
          students: erpSeed.enrichedStudents,
          enquiries: erpSeed.enrichedEnquiries,
          branches: erpSeed.branches,
          academicSessions: erpSeed.academicSessions,
          financialYears: erpSeed.financialYears,
          financialPeriods: erpSeed.financialPeriods,
          permissions: erpSeed.permissions,
          tasks: erpSeed.tasks,
          lifecycleEvents: erpSeed.lifecycleEvents,
          accounts: erpSeed.accounts,
          journalEntries: erpSeed.journalEntries,
          bankAccounts: erpSeed.bankAccounts,
          bankReconciliations: erpSeed.bankReconciliations,
          feeStructures: erpSeed.feeStructures,
          invoices: erpSeed.invoices,
          expenseCategories: erpSeed.expenseCategories,
          expenses: erpSeed.expenses,
          departments: erpSeed.departments,
          designations: erpSeed.designations,
          employees: erpSeed.employees,
          employeeAttendance: erpSeed.employeeAttendance,
          holidays: erpSeed.holidays,
          jobOpenings: erpSeed.jobOpenings,
          payrollRuns: erpSeed.payrollRuns,
          salaryAdvances: erpSeed.salaryAdvances,
          vendors: erpSeed.vendors,
          purchaseOrders: erpSeed.purchaseOrders,
          inventoryItems: erpSeed.inventoryItems,
          stockMovements: erpSeed.stockMovements,
          materialIssues: erpSeed.materialIssues,
          assets: erpSeed.assets,
          maintenanceRequests: erpSeed.maintenanceRequests,
          libraryBooks: erpSeed.libraryBooks,
          libraryTransactions: erpSeed.libraryTransactions,
          visitors: erpSeed.visitors,
          campaigns: erpSeed.campaigns,
          referrals: erpSeed.referrals,
          approvals: erpSeed.approvals,
          commTemplates: erpSeed.commTemplates,
          commLogs: erpSeed.commLogs,
          documents: erpSeed.documents,
          lessonPlans: erpSeed.lessonPlans,
          examHallPlans: erpSeed.examHallPlans,
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
        return migrated;
      }
    }

    const fresh = createInitialDemoDatabase();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    return fresh;
  } catch {
    return createInitialDemoDatabase();
  }
}

export function saveDemoDatabase(db: NeevDemoDatabase): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (err) {
    console.warn('Could not persist demo state to localStorage:', err);
  }
}

export function resetDemoDatabase(): NeevDemoDatabase {
  const fresh = createInitialDemoDatabase();
  saveDemoDatabase(fresh);
  return fresh;
}
