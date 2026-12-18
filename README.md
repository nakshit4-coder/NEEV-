# NEEV The Foundation – Digital Coaching Institute Platform

**Tagline:** Strong Foundations. Extraordinary Futures.  
**Campus:** 1st Floor, Bharat Hospital Complex, Sector-14, Sonipat, Haryana – 131001, India  
**Helpline:** +91 83548 57000 · +91 95996 63606  

---

## 1. Demo Mode Architecture (Zero External Keys Required)

This platform runs completely locally in Demo Mode using a centralized reactive data store (`src/services/demoStore.ts` + `src/contexts/StoreContext.tsx`) and `localStorage` persistence:
- **120 Students**, **80 Parents** (including multi-child parent linking), **12 Faculty**, **10 Courses**, **15 Batches**, **8 Subjects**, **30 Examinations** (including interactive JEE & NEET CBT mock tests), **50 Assignments**, **100 Payment Transactions**, **40 Admission Enquiries**, and **20 Announcements**.
- **7 One-Click Demo Portals** via `/explore-demo` or `/login`: Student, Parent, Faculty, Institute Admin, Accountant, Admission Counsellor, and Super Admin.
- **Reset Demo Data** available anytime in the Portal Demo Switcher or on `/explore-demo`.

> **Security Note:** Client-side demo authentication (`src/contexts/AuthContext.tsx`) is strictly for demonstration. Production authorization uses Supabase Auth JWTs and PostgreSQL Row Level Security (`supabase/migrations/0001_initial_schema.sql`).

---

## 2. Production Deployment: Cloudflare Pages

1. Push repository to GitHub/GitLab.
2. Connect project in **Cloudflare Pages**:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
3. Add SPA fallback rule (`_redirects` or Cloudflare Pages SPA routing) so deep links resolve to `index.html`.
4. Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_RAZORPAY_KEY_ID`, and `VITE_DEMO_MODE=false` in Cloudflare Pages Environment Variables.

---

## 3. Supabase Integration Guide

1. Create a Supabase project and run `supabase/migrations/0001_initial_schema.sql` followed by `supabase/seed.sql`.
2. Configure **Supabase Auth** (Email/Password + OTP) and map new signups into `profiles` & `user_roles`.
3. Replace `src/services/demoStore.ts` calls inside `StoreContext` with typed Supabase queries.
4. For file uploads (assignment PDFs, study modules, doubt images), generate signed upload URLs via a Cloudflare Worker or Supabase Edge Function backed by **Cloudflare R2**.

---

## 4. Razorpay Payment Integration Guide (Production)

In Demo Mode, `src/components/SimulatedRazorpayModal.tsx` simulates **Success**, **Pending**, and **Failure** states without collecting real card details.

For production:
1. **Server-Side Order Creation:** Frontend calls `POST /api/payments/create-order` (Cloudflare Worker / Edge Function). Server authenticates user, computes exact installment/registration amount from PostgreSQL, and creates a Razorpay Order using `RAZORPAY_KEY_SECRET`.
2. **Checkout:** Frontend opens Razorpay Checkout with `key_id` and `order_id`.
3. **Signature & Webhook Verification:** Server verifies `razorpay_signature` (`HMAC-SHA256`) and listens to `payment.captured` webhooks with `RAZORPAY_WEBHOOK_SECRET`, updating `payments` and `fee_installments` idempotently using `razorpay_payment_id` unique constraints.

---

## 5. Optional Gemini AI Academic Assistant

`src/components/AIAssistantDrawer.tsx` provides an interactive demo mentor without requiring an API key. In production, route chat requests to a server-side endpoint (`/api/ai-assistant`) calling `@google/genai` with `process.env.GEMINI_API_KEY`.

---

## 6. Production Readiness Checklist

- [ ] Replace `DEMO_ACCOUNTS` client auth with Supabase Auth JWT verification.
- [ ] Run `0001_initial_schema.sql` and verify RLS policies for every role.
- [ ] Connect Razorpay server-side order creation & HMAC webhook verification.
- [ ] Upload verified institute logo, faculty photos, and verified student results via CMS.
- [ ] Review and approve Draft Privacy Policy, Terms & Conditions, and Refund Policy.
- [ ] Configure Cloudflare R2 bucket for student assignment PDFs and study modules.
- [ ] Enable rate limiting on public `/contact`, `/apply`, and `/scholarships` endpoints.
