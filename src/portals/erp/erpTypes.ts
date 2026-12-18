import { ErpModuleKey, PermissionAction } from '../../types';

export interface ErpModuleProps {
  branchId: string;
  academicSession: string;
  financialYearId: string;
  onNavigateModule: (module: ErpModuleKey) => void;
  onOpenAI: () => void;
  can: (action: PermissionAction) => boolean;
}
