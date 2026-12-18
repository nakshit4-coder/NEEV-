# NEEV The Foundation — Enterprise ERP Architecture & Production Checklist

## 1. Platform Overview
This application integrates the public **NEEV The Foundation** coaching platform, 7 classic role portals (`/portal/*`), and a 21-module **Enterprise Integrated ERP** (`/erp/*`).

- **Current Execution Mode (Client Demo)**: All data and transactions persist locally in `localStorage` (`neev_the_foundation_demo_db_v2`, with automatic migration from `v1`) for instant zero-backend client demonstrations.
- **Database Migration Ready**: Full PostgreSQL / Supabase DDL (`/supabase/migrations/001_enterprise_erp_schema.sql`) and seed data (`/supabase/seed.sql`) are included for production rollout.

## 2. Core Accounting & Integrity Guarantees
1. **Strict Double-Entry General Ledger**: Every fee billing invoice, verified receipt, fee refund (credit note), approved payroll run, salary disbursement, paid expense, and GRN/vendor settlement posts balanced Debit and Credit journal lines (`Debits === Credits`).
2. **Immutable Posted Entries**: Posted journal vouchers cannot be silently edited or deleted in the UI or in PostgreSQL (enforced via `trg_immutable_posted_lines`). Errors are corrected only through controlled reversal vouchers (`reverseJournalEntry`).
3. **Financial Period Locking**: Monthly accounting periods can be locked by Directors/Admins to prevent backdated postings or reversals into closed months.
4. **Live Statement Derivation**: Executive KPIs, Trial Balance, Profit & Loss Statement, Balance Sheet (`Assets === Liabilities + Equity`), Cash Flow Statement, and Course Profitability are calculated directly from the underlying posted ledger and student records.

## 3. Cross-Module Event Chains
- **Admission Confirmation → Student Profile + Fee Invoice + Installments + GL Receivable Entry**
- **Fee Collection / Verification → Payment Receipt + Student Paid Balance + Cash/Bank Debit & AR Credit GL**
- **Fee Refund → Student Paid Adjustment + Credit Note GL Entry**
- **Staff Daily Attendance → Monthly Payroll Run LOP Calculation → Payroll Liability GL → Bank Disbursement GL**
- **Purchase Order Goods Receipt (GRN) → Inventory Stock Increment + Vendor AP Credit & Inventory Asset Debit**
- **Vendor Settlement → AP Clearance + Bank Outflow GL**
- **Batch Material Issue → Inventory Stock Decrement (Non-Negative Guard) + Student Kit Record**
- **Walk-In Receptionist Capture → Front Office Visitor Log + Counsellor CRM Pipeline**

## 4. Security & RBAC Controls
- **15-Role RBAC Matrix (`src/services/rbac.ts`)**: Granular `view`, `create`, `edit`, `archive`, `export`, `approve`, `publish`, `manage` controls across all 21 ERP modules, dynamically customizable in **System Administration**.
- **Segregation of Duties (SoD)**: Approval workflows (Expense Claims, Payroll Runs, Fee Waivers/Refunds) prohibit the requester from approving their own submission (enforced in `StoreContext.tsx`; Owner fallback override explicitly permitted for solo demo testing).
- **Privacy Scoping**: Receptionist lookup in **Front Office** masks sensitive financial balances and academic grades.

## 5. Production Cutover Checklist (When Moving Beyond Browser Demo)
1. Provision Supabase PostgreSQL and execute `/supabase/migrations/001_enterprise_erp_schema.sql` followed by `/supabase/seed.sql`.
2. Replace 1-click Demo Auth in `AuthContext.tsx` with Supabase Auth + MFA for Finance/Admin/Owner accounts.
3. Move simulated Razorpay payment links and SMS/WhatsApp carriers behind server-side Cloudflare Workers / Supabase Edge Functions with HMAC webhook signature verification (`RAZORPAY_WEBHOOK_SECRET`).
4. Review and lock statutory rules (`gstRatePercent` in `fee_structures` and `pfPercent` / `esiPercent` / `tdsPercent` in `employees`) with a Chartered Accountant prior to live tax/payroll filings.
5. Configure automated daily `pg_dump` backups and Cloudflare R2 object storage for uploaded student/HR documents.
