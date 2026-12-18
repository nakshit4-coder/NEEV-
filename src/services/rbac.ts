import { ErpModuleKey, PermissionAction, RolePermissionMatrix, UserRole } from '../types';

export const ALL_ACTIONS: PermissionAction[] = [
  'view',
  'create',
  'edit',
  'archive',
  'export',
  'approve',
  'publish',
  'manage',
];

export const ALL_ERP_MODULES: { key: ErpModuleKey; label: string; group: string }[] = [
  { key: 'executive', label: 'Executive Dashboard', group: 'Command & Intelligence' },
  { key: 'reports', label: 'Reports & Analytics', group: 'Command & Intelligence' },
  { key: 'approvals', label: 'Workflow & Approvals', group: 'Command & Intelligence' },
  { key: 'admissions', label: 'Admissions', group: 'Admissions & Students' },
  { key: 'marketing', label: 'Marketing', group: 'Admissions & Students' },
  { key: 'students', label: 'Student Management', group: 'Admissions & Students' },
  { key: 'academics', label: 'Academic Management', group: 'Academics & Exams' },
  { key: 'examinations', label: 'Examination Management', group: 'Academics & Exams' },
  { key: 'finance', label: 'Finance & Accounting', group: 'Finance & People' },
  { key: 'hr', label: 'Human Resources', group: 'Finance & People' },
  { key: 'payroll', label: 'Payroll', group: 'Finance & People' },
  { key: 'employee_self_service', label: 'Employee Self-Service', group: 'Finance & People' },
  { key: 'procurement', label: 'Procurement', group: 'Operations & Campus' },
  { key: 'inventory', label: 'Inventory', group: 'Operations & Campus' },
  { key: 'assets', label: 'Asset Management', group: 'Operations & Campus' },
  { key: 'library', label: 'Library', group: 'Operations & Campus' },
  { key: 'front_office', label: 'Front Office', group: 'Operations & Campus' },
  { key: 'communication', label: 'Communication', group: 'Engagement & Governance' },
  { key: 'documents', label: 'Documents', group: 'Engagement & Governance' },
  { key: 'branches', label: 'Branch Management', group: 'Engagement & Governance' },
  { key: 'admin', label: 'System Administration', group: 'Engagement & Governance' },
];

const FULL: PermissionAction[] = [...ALL_ACTIONS];
const READ_EXPORT: PermissionAction[] = ['view', 'export'];
const CRUD_EXPORT: PermissionAction[] = ['view', 'create', 'edit', 'export'];
const CRUD_APPROVE: PermissionAction[] = ['view', 'create', 'edit', 'export', 'approve'];

export const DEFAULT_ROLE_PERMISSIONS: RolePermissionMatrix = {
  owner: Object.fromEntries(ALL_ERP_MODULES.map((m) => [m.key, FULL])),
  super_admin: Object.fromEntries(ALL_ERP_MODULES.map((m) => [m.key, FULL])),
  institute_admin: {
    executive: FULL,
    admissions: FULL,
    students: FULL,
    academics: FULL,
    examinations: FULL,
    finance: ['view', 'create', 'edit', 'export', 'approve'],
    hr: ['view', 'create', 'edit', 'export', 'approve'],
    payroll: ['view', 'approve', 'export'],
    procurement: CRUD_APPROVE,
    inventory: FULL,
    assets: FULL,
    library: FULL,
    front_office: FULL,
    communication: FULL,
    marketing: FULL,
    documents: FULL,
    approvals: CRUD_APPROVE,
    reports: READ_EXPORT,
    branches: ['view', 'edit', 'manage'],
    admin: ['view', 'create', 'edit', 'export'],
    employee_self_service: ['view', 'create'],
  },
  branch_manager: {
    executive: READ_EXPORT,
    admissions: CRUD_EXPORT,
    students: CRUD_EXPORT,
    academics: CRUD_APPROVE,
    examinations: CRUD_APPROVE,
    finance: ['view', 'create', 'export', 'approve'],
    hr: ['view', 'create', 'approve'],
    payroll: ['view'],
    procurement: CRUD_APPROVE,
    inventory: CRUD_EXPORT,
    assets: CRUD_EXPORT,
    library: ['view', 'export'],
    front_office: CRUD_EXPORT,
    communication: ['view', 'create', 'publish'],
    marketing: CRUD_EXPORT,
    documents: CRUD_EXPORT,
    approvals: CRUD_APPROVE,
    reports: READ_EXPORT,
    branches: ['view'],
    employee_self_service: ['view', 'create'],
  },
  academic_coordinator: {
    executive: ['view'],
    students: ['view', 'edit', 'export'],
    academics: FULL,
    examinations: FULL,
    library: ['view', 'create', 'edit'],
    communication: ['view', 'create', 'publish'],
    documents: ['view', 'create'],
    approvals: ['view', 'approve'],
    reports: ['view', 'export'],
    employee_self_service: ['view', 'create'],
  },
  accountant: {
    executive: READ_EXPORT,
    students: ['view', 'export'],
    finance: FULL,
    payroll: CRUD_APPROVE,
    procurement: ['view', 'create', 'edit', 'approve', 'export'],
    inventory: ['view', 'export'],
    assets: ['view', 'create', 'edit', 'export'],
    documents: ['view', 'create', 'export'],
    approvals: ['view', 'approve'],
    reports: READ_EXPORT,
    employee_self_service: ['view', 'create'],
  },
  hr_manager: {
    hr: FULL,
    payroll: FULL,
    finance: ['view', 'create'], // expense submissions only
    documents: CRUD_EXPORT,
    communication: ['view', 'create', 'publish'],
    approvals: ['view', 'approve'],
    reports: READ_EXPORT,
    employee_self_service: ['view', 'create'],
  },
  counsellor: {
    admissions: FULL,
    marketing: CRUD_EXPORT,
    students: ['view', 'create'],
    front_office: ['view', 'create', 'edit'],
    communication: ['view', 'create'],
    documents: ['view', 'create'],
    reports: ['view', 'export'],
    employee_self_service: ['view', 'create'],
  },
  faculty: {
    students: ['view'],
    academics: ['view', 'create', 'edit'],
    examinations: ['view', 'create', 'edit'],
    library: ['view'],
    communication: ['view', 'create'],
    documents: ['view'],
    employee_self_service: ['view', 'create'],
  },
  receptionist: {
    front_office: FULL,
    admissions: ['view', 'create'],
    students: ['view'], // restricted student lookup without financial ledgers
    library: ['view'],
    communication: ['view'],
    documents: ['view', 'create'],
    employee_self_service: ['view', 'create'],
  },
  inventory_manager: {
    procurement: FULL,
    inventory: FULL,
    assets: FULL,
    students: ['view'],
    documents: ['view', 'create'],
    reports: READ_EXPORT,
    employee_self_service: ['view', 'create'],
  },
  librarian: {
    library: FULL,
    students: ['view'],
    documents: ['view', 'create'],
    reports: ['view', 'export'],
    employee_self_service: ['view', 'create'],
  },
  employee: {
    employee_self_service: FULL,
    finance: ['view', 'create'], // submit own expense request
    communication: ['view'],
    documents: ['view'],
  },
  student: {
    documents: ['view'],
  },
  parent: {
    documents: ['view'],
  },
};

export function hasErpPermission(
  matrix: RolePermissionMatrix | undefined,
  role: UserRole | undefined,
  module: ErpModuleKey,
  action: PermissionAction = 'view'
): boolean {
  if (!role) return false;
  const roleRules = (matrix && matrix[role]) || DEFAULT_ROLE_PERMISSIONS[role];
  if (!roleRules) return false;
  const allowed = roleRules[module];
  if (!allowed) return false;
  if (allowed.includes('manage')) return true;
  return allowed.includes(action);
}

export function getAccessibleErpModules(
  matrix: RolePermissionMatrix | undefined,
  role: UserRole | undefined
): ErpModuleKey[] {
  if (!role) return [];
  return ALL_ERP_MODULES.filter((m) => hasErpPermission(matrix, role, m.key, 'view')).map((m) => m.key);
}

export function canAccessErpWorkspace(role: UserRole | undefined): boolean {
  if (!role) return false;
  return role !== 'student' && role !== 'parent';
}
