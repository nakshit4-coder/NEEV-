-- ============================================================================
-- NEEV The Foundation — Enterprise ERP Seed Script (PostgreSQL / Supabase)
-- ============================================================================

INSERT INTO branches (id, code, name, city, address, phone, email, manager_name, is_primary, status, capacity_students, monthly_rent_inr)
VALUES
  ('br-sonipat-main', 'SNP-01', 'NEEV Sonipat Main Campus', 'Sonipat', 'SCO 42–44, Sector 14 Market, Sonipat, Haryana 131001', '+91 98120 01401', 'sonipat@neevfoundation.in', 'Dr. Arvind Malhotra', TRUE, 'Active', 420, 145000.00),
  ('br-model-town', 'SNP-02', 'NEEV Model Town Wing', 'Sonipat', 'Plot 18, Subhash Chowk, Model Town, Sonipat 131001', '+91 98120 01402', 'modeltown@neevfoundation.in', 'Sanjay Kaushik', FALSE, 'Active', 240, 88000.00),
  ('br-kundli', 'NCR-03', 'NEEV Kundli Extension', 'Kundli NCR', 'TDI Mall Wing B, NH-44, Kundli, Sonipat 131028', '+91 98120 01403', 'kundli@neevfoundation.in', 'Kavita Sharma', FALSE, 'Active', 180, 72000.00)
ON CONFLICT (id) DO NOTHING;

INSERT INTO academic_sessions (id, label, start_date, end_date, is_current, status)
VALUES
  ('ses-2026-27', '2026-27', '2026-04-01', '2027-03-31', TRUE, 'Active'),
  ('ses-2025-26', '2025-26', '2025-04-01', '2026-03-31', FALSE, 'Archived'),
  ('ses-2027-28', '2027-28', '2027-04-01', '2028-03-31', FALSE, 'Upcoming')
ON CONFLICT (id) DO NOTHING;

INSERT INTO financial_years (id, label, start_date, end_date, is_current, closed)
VALUES
  ('fy-2026-27', 'FY 2026-27', '2026-04-01', '2027-03-31', TRUE, FALSE),
  ('fy-2025-26', 'FY 2025-26', '2025-04-01', '2026-03-31', FALSE, TRUE)
ON CONFLICT (id) DO NOTHING;

-- Chart of Accounts (Balanced Opening Trial Balance: Assets 4,150,000 = Liabilities 150,000 + Equity 4,000,000)
INSERT INTO accounts (id, code, name, category, sub_type, opening_balance, is_system, active)
VALUES
  ('acc-1010', '1010', 'Cash in Hand (Main Vault)', 'Asset', 'Cash', 280000.00, TRUE, TRUE),
  ('acc-1020', '1020', 'HDFC Bank Current Account', 'Asset', 'Bank', 1420000.00, TRUE, TRUE),
  ('acc-1030', '1030', 'SBI Bank Fee Collection Account', 'Asset', 'Bank', 850000.00, TRUE, TRUE),
  ('acc-1100', '1100', 'Student Fee Receivables (AR)', 'Asset', 'Receivable', 0.00, TRUE, TRUE),
  ('acc-1200', '1200', 'Study Material Inventory Asset', 'Asset', 'Inventory', 320000.00, TRUE, TRUE),
  ('acc-1500', '1500', 'Campus Equipment & Fixed Assets', 'Asset', 'Fixed Asset', 1280000.00, TRUE, TRUE),
  ('acc-2010', '2010', 'Vendor Accounts Payable (AP)', 'Liability', 'Payable', 95000.00, TRUE, TRUE),
  ('acc-2020', '2020', 'Salaries & Wages Payable', 'Liability', 'Payable', 0.00, TRUE, TRUE),
  ('acc-2100', '2100', 'GST & TDS Statutory Payable', 'Liability', 'Tax / Statutory Payable', 55000.00, TRUE, TRUE),
  ('acc-2200', '2200', 'Advance / Unearned Student Fees', 'Liability', 'Deferred Income', 0.00, TRUE, TRUE),
  ('acc-3010', '3010', 'Institute Capital Fund', 'Equity', 'Capital', 3400000.00, TRUE, TRUE),
  ('acc-3020', '3020', 'Retained Operating Surplus', 'Equity', 'Retained Earnings', 600000.00, TRUE, TRUE),
  ('acc-4010', '4010', 'Coaching Tuition & Admission Fees', 'Income', 'Fee Income', 0.00, TRUE, TRUE),
  ('acc-4020', '4020', 'Test Series & Study Kit Income', 'Income', 'Other Income', 0.00, TRUE, TRUE),
  ('acc-5010', '5010', 'Faculty & Staff Payroll Expense', 'Expense', 'Payroll Expense', 0.00, TRUE, TRUE),
  ('acc-5020', '5020', 'Campus Rent & Lease Expense', 'Expense', 'Operating Expense', 0.00, TRUE, TRUE),
  ('acc-5030', '5030', 'Electricity, Internet & Utilities', 'Expense', 'Operating Expense', 0.00, TRUE, TRUE),
  ('acc-5040', '5040', 'Marketing & Admissions Promotion', 'Expense', 'Operating Expense', 0.00, TRUE, TRUE),
  ('acc-5050', '5050', 'Printing, Stationery & Campus Maintenance', 'Expense', 'Operating Expense', 0.00, TRUE, TRUE),
  ('acc-5060', '5060', 'Scholarship Discounts & Fee Refunds', 'Expense', 'Operating Expense', 0.00, TRUE, TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO expense_categories (id, name, gl_account_id, monthly_budget)
VALUES
  ('ec-rent', 'Rent', 'acc-5020', 320000.00),
  ('ec-elec', 'Electricity', 'acc-5030', 65000.00),
  ('ec-net', 'Internet', 'acc-5030', 18000.00),
  ('ec-mkt', 'Marketing', 'acc-5040', 85000.00),
  ('ec-print', 'Printing', 'acc-5050', 45000.00),
  ('ec-maint', 'Maintenance', 'acc-5050', 35000.00)
ON CONFLICT (id) DO NOTHING;
