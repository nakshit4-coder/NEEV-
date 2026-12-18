import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { ErpLayout } from '../../layouts/ErpLayout';
import { useAuth } from '../../contexts/AuthContext';
import { useStore } from '../../contexts/StoreContext';
import { ALL_ERP_MODULES, getAccessibleErpModules, hasErpPermission } from '../../services/rbac';
import { ErpModuleKey, PermissionAction } from '../../types';

const ExecutiveModule = lazy(() =>
  import('./modules/ExecutiveModule').then((m) => ({ default: m.ExecutiveModule }))
);
const AdmissionsAndMarketingModule = lazy(() =>
  import('./modules/AdmissionsAndMarketingModule').then((m) => ({ default: m.AdmissionsAndMarketingModule }))
);
const StudentLifecycleModule = lazy(() =>
  import('./modules/StudentLifecycleModule').then((m) => ({ default: m.StudentLifecycleModule }))
);
const AcademicErpModule = lazy(() =>
  import('./modules/AcademicErpModule').then((m) => ({ default: m.AcademicErpModule }))
);
const ExaminationsErpModule = lazy(() =>
  import('./modules/ExaminationsErpModule').then((m) => ({ default: m.ExaminationsErpModule }))
);
const FinanceAccountingModule = lazy(() =>
  import('./modules/FinanceAccountingModule').then((m) => ({ default: m.FinanceAccountingModule }))
);
const HrAndPayrollModule = lazy(() =>
  import('./modules/HrAndPayrollModule').then((m) => ({ default: m.HrAndPayrollModule }))
);
const ProcurementAndInventoryModule = lazy(() =>
  import('./modules/ProcurementAndInventoryModule').then((m) => ({ default: m.ProcurementAndInventoryModule }))
);
const AssetsLibraryFrontOfficeModule = lazy(() =>
  import('./modules/AssetsLibraryFrontOfficeModule').then((m) => ({ default: m.AssetsLibraryFrontOfficeModule }))
);
const CommunicationDocsApprovalsModule = lazy(() =>
  import('./modules/CommunicationDocsApprovalsModule').then((m) => ({ default: m.CommunicationDocsApprovalsModule }))
);
const ReportsBranchesAdminModule = lazy(() =>
  import('./modules/ReportsBranchesAdminModule').then((m) => ({ default: m.ReportsBranchesAdminModule }))
);

interface ErpWorkspaceProps {
  onOpenSearch: () => void;
  onOpenAI: () => void;
}

const VALID_MODULE_KEYS = new Set<ErpModuleKey>(ALL_ERP_MODULES.map((m) => m.key));

export const ErpWorkspace: React.FC<ErpWorkspaceProps> = ({ onOpenSearch, onOpenAI }) => {
  const { module: urlModule } = useParams<{ module?: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { db } = useStore();

  const [branchId, setBranchId] = useState<string>('all');
  const [academicSession, setAcademicSession] = useState<string>(
    db.academicSessions.find((s) => s.isCurrent)?.label || '2026-27'
  );
  const [financialYearId, setFinancialYearId] = useState<string>(
    db.financialYears.find((f) => f.isCurrent)?.id || 'fy-2026-27'
  );

  const accessibleModules = useMemo(() => {
    if (!user) return [] as ErpModuleKey[];
    return getAccessibleErpModules(db.permissions, user.role);
  }, [db.permissions, user]);

  const activeModule: ErpModuleKey = useMemo(() => {
    if (urlModule && VALID_MODULE_KEYS.has(urlModule as ErpModuleKey)) {
      return urlModule as ErpModuleKey;
    }
    return accessibleModules[0] || 'executive';
  }, [urlModule, accessibleModules]);

  // If user is on /erp with no module param or unauthorized module after role change, default cleanly
  useEffect(() => {
    if (!urlModule && accessibleModules.length > 0) {
      navigate(`/erp/${accessibleModules[0]}`, { replace: true });
    }
  }, [urlModule, accessibleModules, navigate]);

  const handleSelectModule = (mod: ErpModuleKey) => {
    navigate(`/erp/${mod}`);
  };

  const can = (action: PermissionAction) => {
    if (!user) return false;
    return hasErpPermission(db.permissions, user.role, activeModule, action);
  };

  const hasViewPermission = user ? hasErpPermission(db.permissions, user.role, activeModule, 'view') : false;

  const moduleProps = {
    branchId,
    academicSession,
    financialYearId,
    onNavigateModule: handleSelectModule,
    onOpenAI,
    can,
  };

  const renderModule = () => {
    if (!hasViewPermission) {
      return (
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center max-w-lg mx-auto mt-10 space-y-3">
          <ShieldAlert className="w-10 h-10 text-amber-500 mx-auto" />
          <h2 className="font-display font-bold text-lg text-[#0B1739] dark:text-white">
            Restricted Module ({activeModule.replace(/_/g, ' ')})
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Your role ({user?.roleLabel}) does not hold view permission for this ERP module under current RBAC rules.
          </p>
          {accessibleModules.length > 0 && (
            <button
              onClick={() => handleSelectModule(accessibleModules[0])}
              className="px-4 py-2 rounded-lg bg-[#0B1739] text-white text-xs font-semibold"
            >
              Return to Permitted Workspace
            </button>
          )}
        </div>
      );
    }

    switch (activeModule) {
      case 'executive':
        return <ExecutiveModule {...moduleProps} />;
      case 'admissions':
        return <AdmissionsAndMarketingModule {...moduleProps} mode="admissions" />;
      case 'marketing':
        return <AdmissionsAndMarketingModule {...moduleProps} mode="marketing" />;
      case 'students':
        return <StudentLifecycleModule {...moduleProps} />;
      case 'academics':
        return <AcademicErpModule {...moduleProps} />;
      case 'examinations':
        return <ExaminationsErpModule {...moduleProps} />;
      case 'finance':
        return <FinanceAccountingModule {...moduleProps} />;
      case 'hr':
        return <HrAndPayrollModule {...moduleProps} mode="hr" />;
      case 'payroll':
        return <HrAndPayrollModule {...moduleProps} mode="payroll" />;
      case 'employee_self_service':
        return <HrAndPayrollModule {...moduleProps} mode="employee_self_service" />;
      case 'procurement':
        return <ProcurementAndInventoryModule {...moduleProps} mode="procurement" />;
      case 'inventory':
        return <ProcurementAndInventoryModule {...moduleProps} mode="inventory" />;
      case 'assets':
        return <AssetsLibraryFrontOfficeModule {...moduleProps} mode="assets" />;
      case 'library':
        return <AssetsLibraryFrontOfficeModule {...moduleProps} mode="library" />;
      case 'front_office':
        return <AssetsLibraryFrontOfficeModule {...moduleProps} mode="front_office" />;
      case 'communication':
        return <CommunicationDocsApprovalsModule {...moduleProps} mode="communication" />;
      case 'documents':
        return <CommunicationDocsApprovalsModule {...moduleProps} mode="documents" />;
      case 'approvals':
        return <CommunicationDocsApprovalsModule {...moduleProps} mode="approvals" />;
      case 'reports':
        return <ReportsBranchesAdminModule {...moduleProps} mode="reports" />;
      case 'branches':
        return <ReportsBranchesAdminModule {...moduleProps} mode="branches" />;
      case 'admin':
        return <ReportsBranchesAdminModule {...moduleProps} mode="admin" />;
      default:
        return <ExecutiveModule {...moduleProps} />;
    }
  };

  return (
    <ErpLayout
      activeModule={activeModule}
      onSelectModule={handleSelectModule}
      branchId={branchId}
      onChangeBranchId={setBranchId}
      academicSession={academicSession}
      onChangeAcademicSession={setAcademicSession}
      financialYearId={financialYearId}
      onChangeFinancialYearId={setFinancialYearId}
      onOpenSearch={onOpenSearch}
      onOpenAI={onOpenAI}
    >
      <Suspense
        fallback={
          <div className="space-y-4 animate-pulse">
            <div className="h-12 w-72 bg-slate-200 dark:bg-slate-800 rounded-lg" />
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-xl" />
              <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-xl" />
              <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-xl" />
              <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-xl" />
            </div>
          </div>
        }
      >
        {renderModule()}
      </Suspense>
    </ErpLayout>
  );
};
