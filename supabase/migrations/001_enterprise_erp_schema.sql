-- ============================================================================
-- NEEV The Foundation — Enterprise Integrated ERP PostgreSQL / Supabase DDL
-- Version: 2.0
-- Monetary Precision: NUMERIC(14, 2)
-- Accounting Integrity: Balanced Double-Entry Trigger + Immutable Posted Ledger
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. Multi-Branch, Sessions, Fiscal Years & Governance
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS branches (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  address TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  manager_name TEXT NOT NULL,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL CHECK (status IN ('Active', 'Expansion Planned', 'Inactive')),
  capacity_students INTEGER NOT NULL DEFAULT 200,
  monthly_rent_inr NUMERIC(14, 2) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS academic_sessions (
  id TEXT PRIMARY KEY,
  label TEXT UNIQUE NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_current BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL CHECK (status IN ('Active', 'Upcoming', 'Archived'))
);

CREATE TABLE IF NOT EXISTS financial_years (
  id TEXT PRIMARY KEY,
  label TEXT UNIQUE NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_current BOOLEAN NOT NULL DEFAULT FALSE,
  closed BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS financial_periods (
  id TEXT PRIMARY KEY,
  financial_year_id TEXT NOT NULL REFERENCES financial_years(id) ON DELETE CASCADE,
  month_label TEXT NOT NULL,
  display_name TEXT NOT NULL,
  locked BOOLEAN NOT NULL DEFAULT FALSE,
  locked_by TEXT,
  locked_at TIMESTAMPTZ,
  UNIQUE (financial_year_id, month_label)
);

CREATE TABLE IF NOT EXISTS erp_role_permissions (
  role_name TEXT NOT NULL,
  module_key TEXT NOT NULL,
  actions TEXT[] NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (role_name, module_key)
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actor_name TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  details TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS erp_tasks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  module TEXT NOT NULL,
  assigned_to_role TEXT NOT NULL,
  assigned_to_name TEXT NOT NULL,
  due_date DATE NOT NULL,
  priority TEXT NOT NULL CHECK (priority IN ('High', 'Medium', 'Low')),
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 2. Marketing & Admissions CRM
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS marketing_campaigns (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  source TEXT NOT NULL,
  branch_id TEXT NOT NULL REFERENCES branches(id),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  budget_inr NUMERIC(14, 2) NOT NULL DEFAULT 0,
  spend_inr NUMERIC(14, 2) NOT NULL DEFAULT 0,
  leads_generated INTEGER NOT NULL DEFAULT 0,
  admissions_converted INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('Active', 'Paused', 'Completed'))
);

CREATE TABLE IF NOT EXISTS admission_enquiries (
  id TEXT PRIMARY KEY,
  student_name TEXT NOT NULL,
  parent_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  current_class TEXT NOT NULL,
  interested_course TEXT NOT NULL,
  preferred_time TEXT,
  message TEXT,
  source TEXT NOT NULL,
  stage TEXT NOT NULL,
  assigned_counsellor_id TEXT,
  follow_up_date DATE,
  marketing_source TEXT,
  campaign_id TEXT REFERENCES marketing_campaigns(id),
  lead_score INTEGER,
  branch_id TEXT REFERENCES branches(id),
  lost_reason TEXT,
  created_at DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE IF NOT EXISTS admission_applications (
  id TEXT PRIMARY KEY,
  application_code TEXT UNIQUE NOT NULL,
  student_name TEXT NOT NULL,
  parent_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  current_class TEXT NOT NULL,
  course_id TEXT NOT NULL,
  previous_school TEXT,
  percentage_last_class NUMERIC(5, 2),
  status TEXT NOT NULL,
  submitted_at DATE NOT NULL DEFAULT CURRENT_DATE
);

-- ----------------------------------------------------------------------------
-- 3. Student Information System & Academics
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS courses (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  short_code TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL,
  target_exam TEXT NOT NULL,
  duration TEXT NOT NULL,
  batch_type TEXT NOT NULL,
  fee_total NUMERIC(14, 2) NOT NULL,
  installment_count INTEGER NOT NULL DEFAULT 3,
  published BOOLEAN NOT NULL DEFAULT TRUE,
  archived BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS classrooms (
  id TEXT PRIMARY KEY,
  branch_id TEXT REFERENCES branches(id),
  name TEXT NOT NULL,
  floor TEXT,
  capacity INTEGER NOT NULL,
  has_smart_board BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS batches (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  course_id TEXT NOT NULL REFERENCES courses(id),
  branch_id TEXT REFERENCES branches(id),
  academic_session TEXT NOT NULL,
  capacity INTEGER NOT NULL,
  enrolled_count INTEGER NOT NULL DEFAULT 0,
  lead_faculty_id TEXT,
  classroom_id TEXT REFERENCES classrooms(id),
  schedule TEXT,
  timing TEXT,
  status TEXT NOT NULL CHECK (status IN ('Active', 'Upcoming', 'Completed'))
);

CREATE TABLE IF NOT EXISTS parents (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  relation TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  occupation TEXT,
  activated BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS students (
  id TEXT PRIMARY KEY,
  student_code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  gender TEXT NOT NULL CHECK (gender IN ('Male', 'Female')),
  current_class TEXT NOT NULL,
  course_id TEXT NOT NULL REFERENCES courses(id),
  batch_id TEXT NOT NULL REFERENCES batches(id),
  parent_id TEXT REFERENCES parents(id),
  branch_id TEXT NOT NULL REFERENCES branches(id),
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  enrollment_date DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Active', 'Archived', 'Pending')),
  lifecycle_stage TEXT NOT NULL DEFAULT 'Active Student',
  attendance_percent NUMERIC(5, 2) NOT NULL DEFAULT 100,
  latest_score_percent NUMERIC(5, 2) NOT NULL DEFAULT 0,
  batch_rank INTEGER NOT NULL DEFAULT 0,
  total_fee NUMERIC(14, 2) NOT NULL,
  paid_fee NUMERIC(14, 2) NOT NULL DEFAULT 0,
  discount_amount NUMERIC(14, 2) NOT NULL DEFAULT 0,
  scholarship_percent NUMERIC(5, 2) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS referrals (
  id TEXT PRIMARY KEY,
  referrer_student_id TEXT NOT NULL REFERENCES students(id),
  referred_student_name TEXT NOT NULL,
  referred_phone TEXT NOT NULL,
  target_course TEXT NOT NULL,
  status TEXT NOT NULL,
  reward_amount_inr NUMERIC(14, 2) NOT NULL DEFAULT 0,
  created_at DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE IF NOT EXISTS student_lifecycle_events (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  event_date DATE NOT NULL,
  event_type TEXT NOT NULL,
  title TEXT NOT NULL,
  notes TEXT,
  actor_name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS student_attendance (
  id TEXT PRIMARY KEY,
  attendance_date DATE NOT NULL,
  batch_id TEXT NOT NULL REFERENCES batches(id),
  student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  subject_name TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Present', 'Absent', 'Late')),
  marked_by_faculty_id TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS lesson_plans (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL REFERENCES courses(id),
  subject_name TEXT NOT NULL,
  chapter TEXT NOT NULL,
  faculty_id TEXT NOT NULL,
  planned_hours INTEGER NOT NULL,
  completed_hours INTEGER NOT NULL DEFAULT 0,
  target_date DATE,
  status TEXT NOT NULL CHECK (status IN ('On Track', 'Completed', 'Behind Schedule'))
);

CREATE TABLE IF NOT EXISTS timetable_slots (
  id TEXT PRIMARY KEY,
  batch_id TEXT NOT NULL REFERENCES batches(id),
  day_of_week TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  subject_name TEXT NOT NULL,
  faculty_id TEXT NOT NULL,
  classroom_id TEXT NOT NULL REFERENCES classrooms(id),
  status TEXT NOT NULL DEFAULT 'Scheduled'
);

CREATE TABLE IF NOT EXISTS examinations (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  exam_type TEXT NOT NULL,
  target_track TEXT NOT NULL,
  course_id TEXT NOT NULL REFERENCES courses(id),
  batch_id TEXT NOT NULL REFERENCES batches(id),
  scheduled_date DATE NOT NULL,
  duration_minutes INTEGER NOT NULL,
  total_marks NUMERIC(10, 2) NOT NULL,
  negative_marking BOOLEAN NOT NULL DEFAULT TRUE,
  mode TEXT NOT NULL CHECK (mode IN ('Online', 'Offline OMR')),
  status TEXT NOT NULL CHECK (status IN ('Published', 'Draft', 'Completed'))
);

CREATE TABLE IF NOT EXISTS exam_hall_plans (
  id TEXT PRIMARY KEY,
  exam_id TEXT NOT NULL REFERENCES examinations(id) ON DELETE CASCADE,
  classroom_id TEXT NOT NULL REFERENCES classrooms(id),
  invigilator_faculty_id TEXT NOT NULL,
  seat_range TEXT NOT NULL,
  recheck_requests JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE IF NOT EXISTS exam_attempts (
  id TEXT PRIMARY KEY,
  exam_id TEXT NOT NULL REFERENCES examinations(id),
  student_id TEXT NOT NULL REFERENCES students(id),
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  time_spent_seconds INTEGER NOT NULL,
  total_marks NUMERIC(10, 2) NOT NULL,
  obtained_marks NUMERIC(10, 2) NOT NULL,
  accuracy_percent NUMERIC(5, 2) NOT NULL,
  subject_breakdown JSONB NOT NULL DEFAULT '[]'::jsonb
);

-- ----------------------------------------------------------------------------
-- 4. Double-Entry Accounting, Invoices, Fee Receipts & Expenses
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Asset', 'Liability', 'Equity', 'Income', 'Expense')),
  sub_type TEXT NOT NULL,
  opening_balance NUMERIC(14, 2) NOT NULL DEFAULT 0,
  is_system BOOLEAN NOT NULL DEFAULT FALSE,
  active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS journal_entries (
  id TEXT PRIMARY KEY,
  entry_number TEXT UNIQUE NOT NULL,
  entry_date DATE NOT NULL,
  branch_id TEXT NOT NULL REFERENCES branches(id),
  financial_year_id TEXT NOT NULL REFERENCES financial_years(id),
  voucher_type TEXT NOT NULL,
  reference_module TEXT NOT NULL,
  reference_id TEXT,
  narration TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Draft', 'Pending Approval', 'Posted', 'Reversed')),
  created_by TEXT NOT NULL,
  approved_by TEXT,
  posted_at TIMESTAMPTZ,
  reversed_by_entry_id TEXT REFERENCES journal_entries(id),
  reverses_entry_id TEXT REFERENCES journal_entries(id)
);

CREATE TABLE IF NOT EXISTS journal_entry_lines (
  id TEXT PRIMARY KEY,
  journal_entry_id TEXT NOT NULL REFERENCES journal_entries(id) ON DELETE CASCADE,
  account_id TEXT NOT NULL REFERENCES accounts(id),
  description TEXT,
  debit NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (debit >= 0),
  credit NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (credit >= 0),
  CHECK ((debit > 0 AND credit = 0) OR (credit > 0 AND debit = 0))
);

-- Enforce balanced debits = credits before a journal entry can transition to Posted
CREATE OR REPLACE FUNCTION check_balanced_journal_before_post()
RETURNS TRIGGER AS $$
DECLARE
  v_dr NUMERIC(14, 2);
  v_cr NUMERIC(14, 2);
BEGIN
  IF NEW.status = 'Posted' THEN
    SELECT COALESCE(SUM(debit), 0), COALESCE(SUM(credit), 0)
    INTO v_dr, v_cr
    FROM journal_entry_lines
    WHERE journal_entry_id = NEW.id;

    IF v_dr <= 0 OR ABS(v_dr - v_cr) > 0.01 THEN
      RAISE EXCEPTION 'Unbalanced journal entry %: debits (%) != credits (%)', NEW.entry_number, v_dr, v_cr;
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_check_balanced_journal ON journal_entries;
CREATE CONSTRAINT TRIGGER trg_check_balanced_journal
AFTER INSERT OR UPDATE OF status ON journal_entries
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW EXECUTE FUNCTION check_balanced_journal_before_post();

-- Prevent silent modification or deletion of already-Posted journal lines
CREATE OR REPLACE FUNCTION prevent_posted_journal_line_mutation()
RETURNS TRIGGER AS $$
DECLARE
  v_status TEXT;
BEGIN
  SELECT status INTO v_status FROM journal_entries WHERE id = COALESCE(OLD.journal_entry_id, NEW.journal_entry_id);
  IF v_status = 'Posted' THEN
    RAISE EXCEPTION 'Posted journal entries are immutable. Use controlled reversal workflow.';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_immutable_posted_lines ON journal_entry_lines;
CREATE TRIGGER trg_immutable_posted_lines
BEFORE UPDATE OR DELETE ON journal_entry_lines
FOR EACH ROW EXECUTE FUNCTION prevent_posted_journal_line_mutation();

CREATE TABLE IF NOT EXISTS bank_accounts (
  id TEXT PRIMARY KEY,
  branch_id TEXT NOT NULL REFERENCES branches(id),
  bank_name TEXT NOT NULL,
  account_name TEXT NOT NULL,
  account_number_masked TEXT NOT NULL,
  ifsc_code TEXT NOT NULL,
  gl_account_id TEXT NOT NULL REFERENCES accounts(id),
  opening_balance NUMERIC(14, 2) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS bank_reconciliation_items (
  id TEXT PRIMARY KEY,
  bank_account_id TEXT NOT NULL REFERENCES bank_accounts(id),
  txn_date DATE NOT NULL,
  particulars TEXT NOT NULL,
  reference_no TEXT NOT NULL,
  amount NUMERIC(14, 2) NOT NULL,
  matched_journal_entry_id TEXT REFERENCES journal_entries(id),
  reconciled BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS fee_structures (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL REFERENCES courses(id),
  branch_id TEXT NOT NULL REFERENCES branches(id),
  academic_session TEXT NOT NULL,
  admission_fee NUMERIC(14, 2) NOT NULL DEFAULT 0,
  tuition_fee NUMERIC(14, 2) NOT NULL DEFAULT 0,
  registration_fee NUMERIC(14, 2) NOT NULL DEFAULT 0,
  exam_fee NUMERIC(14, 2) NOT NULL DEFAULT 0,
  study_material_fee NUMERIC(14, 2) NOT NULL DEFAULT 0,
  gst_applicable BOOLEAN NOT NULL DEFAULT FALSE,
  gst_rate_percent NUMERIC(5, 2) NOT NULL DEFAULT 0,
  late_fee_per_day NUMERIC(14, 2) NOT NULL DEFAULT 0,
  installments_allowed INTEGER NOT NULL DEFAULT 3
);

CREATE TABLE IF NOT EXISTS financial_invoices (
  id TEXT PRIMARY KEY,
  invoice_number TEXT UNIQUE NOT NULL,
  student_id TEXT NOT NULL REFERENCES students(id),
  branch_id TEXT NOT NULL REFERENCES branches(id),
  course_id TEXT NOT NULL REFERENCES courses(id),
  issue_date DATE NOT NULL,
  due_date DATE NOT NULL,
  items JSONB NOT NULL,
  gross_amount NUMERIC(14, 2) NOT NULL,
  discount_amount NUMERIC(14, 2) NOT NULL DEFAULT 0,
  tax_amount NUMERIC(14, 2) NOT NULL DEFAULT 0,
  net_amount NUMERIC(14, 2) NOT NULL,
  paid_amount NUMERIC(14, 2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL,
  journal_entry_id TEXT REFERENCES journal_entries(id)
);

CREATE TABLE IF NOT EXISTS fee_installments (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  installment_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  amount NUMERIC(14, 2) NOT NULL,
  due_date DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Paid', 'Pending', 'Overdue')),
  paid_date DATE
);

CREATE TABLE IF NOT EXISTS payment_transactions (
  id TEXT PRIMARY KEY,
  receipt_number TEXT UNIQUE NOT NULL,
  student_id TEXT NOT NULL REFERENCES students(id),
  installment_id TEXT REFERENCES fee_installments(id),
  amount NUMERIC(14, 2) NOT NULL,
  mode TEXT NOT NULL,
  purpose TEXT NOT NULL,
  status TEXT NOT NULL,
  payment_date DATE NOT NULL,
  recorded_by TEXT NOT NULL,
  reference_id TEXT
);

CREATE TABLE IF NOT EXISTS expense_categories (
  id TEXT PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  gl_account_id TEXT NOT NULL REFERENCES accounts(id),
  monthly_budget NUMERIC(14, 2) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS expenses (
  id TEXT PRIMARY KEY,
  expense_code TEXT UNIQUE NOT NULL,
  branch_id TEXT NOT NULL REFERENCES branches(id),
  expense_date DATE NOT NULL,
  category TEXT NOT NULL,
  department TEXT NOT NULL,
  vendor_name TEXT NOT NULL,
  amount NUMERIC(14, 2) NOT NULL,
  payment_method TEXT NOT NULL,
  description TEXT NOT NULL,
  submitted_by_user_id TEXT NOT NULL,
  submitted_by_name TEXT NOT NULL,
  manager_approved_by TEXT,
  finance_approved_by TEXT,
  status TEXT NOT NULL,
  journal_entry_id TEXT REFERENCES journal_entries(id)
);

-- ----------------------------------------------------------------------------
-- 5. HRMS & Payroll
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS departments (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  head_name TEXT NOT NULL,
  branch_id TEXT NOT NULL REFERENCES branches(id)
);

CREATE TABLE IF NOT EXISTS designations (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  department_id TEXT NOT NULL REFERENCES departments(id),
  level TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS employees (
  id TEXT PRIMARY KEY,
  emp_code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  role_name TEXT NOT NULL,
  department_id TEXT REFERENCES departments(id),
  designation TEXT NOT NULL,
  branch_id TEXT NOT NULL REFERENCES branches(id),
  email TEXT UNIQUE NOT NULL,
  phone TEXT NOT NULL,
  joining_date DATE NOT NULL,
  contract_type TEXT NOT NULL,
  work_schedule TEXT,
  status TEXT NOT NULL,
  basic_salary NUMERIC(14, 2) NOT NULL,
  hra NUMERIC(14, 2) NOT NULL DEFAULT 0,
  academic_allowance NUMERIC(14, 2) NOT NULL DEFAULT 0,
  pf_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  pf_percent NUMERIC(5, 2) NOT NULL DEFAULT 12,
  esi_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  esi_percent NUMERIC(5, 2) NOT NULL DEFAULT 0,
  tds_percent NUMERIC(5, 2) NOT NULL DEFAULT 0,
  leave_balance_casual INTEGER NOT NULL DEFAULT 8,
  leave_balance_sick INTEGER NOT NULL DEFAULT 6,
  leave_balance_earned INTEGER NOT NULL DEFAULT 12,
  linked_faculty_id TEXT
);

CREATE TABLE IF NOT EXISTS employee_attendance (
  id TEXT PRIMARY KEY,
  attendance_date DATE NOT NULL,
  employee_id TEXT NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  branch_id TEXT NOT NULL REFERENCES branches(id),
  status TEXT NOT NULL,
  overtime_hours NUMERIC(5, 2) NOT NULL DEFAULT 0,
  UNIQUE (attendance_date, employee_id)
);

CREATE TABLE IF NOT EXISTS holidays (
  id TEXT PRIMARY KEY,
  holiday_date DATE NOT NULL,
  title TEXT NOT NULL,
  branch_id TEXT NOT NULL,
  holiday_type TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS job_openings (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  department TEXT NOT NULL,
  branch_id TEXT NOT NULL REFERENCES branches(id),
  positions INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL,
  applicants JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE IF NOT EXISTS payroll_runs (
  id TEXT PRIMARY KEY,
  run_code TEXT UNIQUE NOT NULL,
  month_label TEXT NOT NULL,
  month_display TEXT NOT NULL,
  branch_id TEXT NOT NULL REFERENCES branches(id),
  status TEXT NOT NULL CHECK (status IN ('Draft', 'In Review', 'Approved', 'Paid')),
  total_gross NUMERIC(14, 2) NOT NULL DEFAULT 0,
  total_deductions NUMERIC(14, 2) NOT NULL DEFAULT 0,
  total_net NUMERIC(14, 2) NOT NULL DEFAULT 0,
  created_by TEXT NOT NULL,
  approved_by TEXT,
  paid_date DATE,
  liability_journal_id TEXT REFERENCES journal_entries(id),
  payment_journal_id TEXT REFERENCES journal_entries(id)
);

CREATE TABLE IF NOT EXISTS payroll_items (
  id TEXT PRIMARY KEY,
  payroll_run_id TEXT NOT NULL REFERENCES payroll_runs(id) ON DELETE CASCADE,
  employee_id TEXT NOT NULL REFERENCES employees(id),
  working_days INTEGER NOT NULL,
  present_days NUMERIC(5, 2) NOT NULL,
  unpaid_leave_days NUMERIC(5, 2) NOT NULL DEFAULT 0,
  basic_salary NUMERIC(14, 2) NOT NULL,
  allowances NUMERIC(14, 2) NOT NULL DEFAULT 0,
  incentives_bonus NUMERIC(14, 2) NOT NULL DEFAULT 0,
  overtime_pay NUMERIC(14, 2) NOT NULL DEFAULT 0,
  unpaid_leave_deduction NUMERIC(14, 2) NOT NULL DEFAULT 0,
  advance_recovery NUMERIC(14, 2) NOT NULL DEFAULT 0,
  statutory_deductions NUMERIC(14, 2) NOT NULL DEFAULT 0,
  other_deductions NUMERIC(14, 2) NOT NULL DEFAULT 0,
  gross_salary NUMERIC(14, 2) NOT NULL,
  net_salary NUMERIC(14, 2) NOT NULL
);

CREATE TABLE IF NOT EXISTS salary_advances (
  id TEXT PRIMARY KEY,
  employee_id TEXT NOT NULL REFERENCES employees(id),
  amount NUMERIC(14, 2) NOT NULL,
  remaining_amount NUMERIC(14, 2) NOT NULL,
  issued_date DATE NOT NULL,
  reason TEXT,
  status TEXT NOT NULL
);

-- ----------------------------------------------------------------------------
-- 6. Procurement, Inventory, Assets, Library, Front Office, Comms & Approvals
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS vendors (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  contact_person TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  gst_number TEXT,
  city TEXT NOT NULL,
  outstanding_payable NUMERIC(14, 2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Active'
);

CREATE TABLE IF NOT EXISTS purchase_orders (
  id TEXT PRIMARY KEY,
  po_number TEXT UNIQUE NOT NULL,
  branch_id TEXT NOT NULL REFERENCES branches(id),
  vendor_id TEXT NOT NULL REFERENCES vendors(id),
  requested_by TEXT NOT NULL,
  request_date DATE NOT NULL,
  expected_date DATE NOT NULL,
  items JSONB NOT NULL,
  total_amount NUMERIC(14, 2) NOT NULL,
  paid_amount NUMERIC(14, 2) NOT NULL DEFAULT 0,
  workflow_status TEXT NOT NULL,
  grn_number TEXT,
  vendor_invoice_number TEXT,
  journal_entry_id TEXT REFERENCES journal_entries(id)
);

CREATE TABLE IF NOT EXISTS inventory_items (
  id TEXT PRIMARY KEY,
  sku TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  uom TEXT NOT NULL,
  branch_id TEXT NOT NULL REFERENCES branches(id),
  storage_location TEXT,
  purchase_cost NUMERIC(14, 2) NOT NULL,
  selling_price NUMERIC(14, 2) NOT NULL DEFAULT 0,
  current_stock INTEGER NOT NULL DEFAULT 0 CHECK (current_stock >= 0),
  min_stock_level INTEGER NOT NULL DEFAULT 10,
  damaged_qty INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS stock_movements (
  id TEXT PRIMARY KEY,
  movement_date DATE NOT NULL,
  inventory_item_id TEXT NOT NULL REFERENCES inventory_items(id),
  branch_id TEXT NOT NULL REFERENCES branches(id),
  movement_type TEXT NOT NULL,
  quantity_delta INTEGER NOT NULL,
  reference_code TEXT NOT NULL,
  remarks TEXT,
  actor_name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS student_material_issues (
  id TEXT PRIMARY KEY,
  issue_date DATE NOT NULL,
  student_id TEXT NOT NULL REFERENCES students(id),
  batch_id TEXT NOT NULL REFERENCES batches(id),
  inventory_item_id TEXT NOT NULL REFERENCES inventory_items(id),
  quantity INTEGER NOT NULL DEFAULT 1,
  issued_by TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS fixed_assets (
  id TEXT PRIMARY KEY,
  asset_code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  branch_id TEXT NOT NULL REFERENCES branches(id),
  purchase_date DATE NOT NULL,
  purchase_value NUMERIC(14, 2) NOT NULL,
  depreciation_rate_percent NUMERIC(5, 2) NOT NULL,
  assigned_location TEXT,
  assigned_employee_name TEXT,
  warranty_until DATE,
  condition TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS maintenance_requests (
  id TEXT PRIMARY KEY,
  ticket_code TEXT UNIQUE NOT NULL,
  asset_id TEXT NOT NULL REFERENCES fixed_assets(id),
  branch_id TEXT NOT NULL REFERENCES branches(id),
  reported_date DATE NOT NULL,
  issue TEXT NOT NULL,
  technician_name TEXT,
  estimated_cost NUMERIC(14, 2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS library_books (
  id TEXT PRIMARY KEY,
  isbn TEXT NOT NULL,
  barcode_code TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  subject TEXT NOT NULL,
  branch_id TEXT NOT NULL REFERENCES branches(id),
  total_copies INTEGER NOT NULL DEFAULT 1,
  available_copies INTEGER NOT NULL DEFAULT 1 CHECK (available_copies >= 0),
  shelf_location TEXT,
  fine_per_day_inr NUMERIC(10, 2) NOT NULL DEFAULT 10
);

CREATE TABLE IF NOT EXISTS library_transactions (
  id TEXT PRIMARY KEY,
  book_id TEXT NOT NULL REFERENCES library_books(id),
  copy_code TEXT NOT NULL,
  student_id TEXT NOT NULL REFERENCES students(id),
  issue_date DATE NOT NULL,
  due_date DATE NOT NULL,
  return_date DATE,
  fine_inr NUMERIC(10, 2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS visitor_records (
  id TEXT PRIMARY KEY,
  visitor_code TEXT UNIQUE NOT NULL,
  branch_id TEXT NOT NULL REFERENCES branches(id),
  visit_date DATE NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  purpose TEXT NOT NULL,
  person_to_meet TEXT NOT NULL,
  check_in_time TEXT NOT NULL,
  check_out_time TEXT,
  notes TEXT,
  record_type TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS communication_templates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  channel TEXT NOT NULL,
  category TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS communication_logs (
  id TEXT PRIMARY KEY,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  channel TEXT NOT NULL,
  audience_label TEXT NOT NULL,
  recipient_count INTEGER NOT NULL,
  subject TEXT NOT NULL,
  preview_text TEXT NOT NULL,
  status TEXT NOT NULL,
  sent_by TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS managed_documents (
  id TEXT PRIMARY KEY,
  doc_number TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  branch_id TEXT NOT NULL REFERENCES branches(id),
  access_roles TEXT[] NOT NULL,
  version TEXT NOT NULL DEFAULT 'v1.0',
  uploaded_at DATE NOT NULL DEFAULT CURRENT_DATE,
  expiry_date DATE
);

CREATE TABLE IF NOT EXISTS approval_requests (
  id TEXT PRIMARY KEY,
  request_code TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  branch_id TEXT NOT NULL REFERENCES branches(id),
  amount_inr NUMERIC(14, 2),
  requested_by_user_id TEXT NOT NULL,
  requested_by_name TEXT NOT NULL,
  requested_at DATE NOT NULL DEFAULT CURRENT_DATE,
  approver_role TEXT NOT NULL,
  enforce_segregation_of_duties BOOLEAN NOT NULL DEFAULT TRUE,
  status TEXT NOT NULL CHECK (status IN ('Pending', 'Approved', 'Rejected')),
  reference_module TEXT NOT NULL,
  reference_id TEXT NOT NULL,
  history JSONB NOT NULL DEFAULT '[]'::jsonb
);

-- ----------------------------------------------------------------------------
-- 7. Performance Indexes
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_students_branch_batch ON students(branch_id, batch_id);
CREATE INDEX IF NOT EXISTS idx_journal_entries_branch_date ON journal_entries(branch_id, entry_date);
CREATE INDEX IF NOT EXISTS idx_journal_lines_account ON journal_entry_lines(account_id);
CREATE INDEX IF NOT EXISTS idx_invoices_student ON financial_invoices(student_id);
CREATE INDEX IF NOT EXISTS idx_expenses_branch_status ON expenses(branch_id, status);
CREATE INDEX IF NOT EXISTS idx_stock_movements_item ON stock_movements(inventory_item_id);

-- ----------------------------------------------------------------------------
-- 8. Row Level Security (Enable & Example Policies)
-- ----------------------------------------------------------------------------
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE payroll_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

-- Example RLS Policies (assumes Supabase JWT claims `user_role` and `branch_id`)
CREATE POLICY "erp_staff_read_students" ON students
  FOR SELECT USING (
    (auth.jwt() ->> 'user_role') IN ('owner', 'super_admin', 'institute_admin', 'accountant', 'faculty', 'academic_coordinator')
    OR ((auth.jwt() ->> 'user_role') = 'branch_manager' AND branch_id = (auth.jwt() ->> 'branch_id'))
    OR ((auth.jwt() ->> 'user_role') = 'student' AND id = (auth.jwt() ->> 'linked_entity_id'))
  );

CREATE POLICY "erp_finance_ledger_access" ON journal_entries
  FOR SELECT USING (
    (auth.jwt() ->> 'user_role') IN ('owner', 'super_admin', 'institute_admin', 'accountant')
  );

CREATE POLICY "erp_payroll_restricted_access" ON payroll_runs
  FOR SELECT USING (
    (auth.jwt() ->> 'user_role') IN ('owner', 'super_admin', 'hr_manager', 'accountant')
  );
