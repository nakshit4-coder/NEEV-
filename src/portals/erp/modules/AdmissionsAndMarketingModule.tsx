import React, { useMemo, useState } from 'react';
import { CheckCircle2, Kanban, List, Megaphone, Plus, Search, UserPlus, X } from 'lucide-react';
import { PortalCard, PortalPageHeader, PortalStatCard } from '../../../components/portal/PortalUI';
import { useAuth } from '../../../contexts/AuthContext';
import { useStore } from '../../../contexts/StoreContext';
import { AdmissionEnquiry, EnquiryStage, MarketingSource } from '../../../types';
import { formatDateIN, formatINR } from '../../../utils/format';
import { ErpModuleProps } from '../erpTypes';

const STAGES: EnquiryStage[] = [
  'New Enquiry',
  'Contacted',
  'Counselling Scheduled',
  'Interested',
  'Application Submitted',
  'Enrolled',
  'Closed',
];

interface Props extends ErpModuleProps {
  mode: 'admissions' | 'marketing';
}

export const AdmissionsAndMarketingModule: React.FC<Props> = ({ mode, branchId, can }) => {
  const { user } = useAuth();
  const {
    db,
    submitEnquiry,
    updateEnquiryStage,
    confirmAdmissionFromEnquiry,
    createCampaign,
    addReferral,
  } = useStore();

  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState<string>('all');

  // Convert to Admission modal
  const [convertEnq, setConvertEnq] = useState<AdmissionEnquiry | null>(null);
  const [convertCourseId, setConvertCourseId] = useState(db.courses[0]?.id || '');
  const [convertBatchId, setConvertBatchId] = useState(db.batches[0]?.id || '');
  const [convertScholarship, setConvertScholarship] = useState(0);

  // Quick New Lead modal
  const [showNewLead, setShowNewLead] = useState(false);
  const [leadForm, setLeadForm] = useState({
    studentName: '',
    parentName: '',
    phone: '',
    email: '',
    currentClass: 'Class 11',
    interestedCourse: db.courses[0]?.title || 'Lakshya 2-Year IIT-JEE Program',
    marketingSource: 'Website' as MarketingSource,
    message: '',
  });

  // New Campaign form
  const [showNewCmp, setShowNewCmp] = useState(false);
  const [cmpForm, setCmpForm] = useState({
    name: '',
    source: 'Instagram' as MarketingSource,
    startDate: '2026-12-01',
    endDate: '2027-02-28',
    budgetInr: 45000,
    spendInr: 12000,
  });

  // New Referral form
  const [refForm, setRefForm] = useState({
    referrerStudentId: db.students[0]?.id || '',
    referredStudentName: '',
    referredPhone: '',
    targetCourse: db.courses[0]?.title || '',
    rewardAmountInr: 2500,
  });

  const filteredEnquiries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.enquiries.filter((e) => {
      if (branchId !== 'all' && (e.branchId || 'br-sonipat-main') !== branchId) return false;
      if (stageFilter !== 'all' && e.stage !== stageFilter) return false;
      if (!q) return true;
      return (
        e.studentName.toLowerCase().includes(q) ||
        e.parentName.toLowerCase().includes(q) ||
        e.phone.includes(q) ||
        e.interestedCourse.toLowerCase().includes(q)
      );
    });
  }, [db.enquiries, branchId, stageFilter, search]);

  const filteredCampaigns = useMemo(
    () => db.campaigns.filter((c) => branchId === 'all' || c.branchId === branchId),
    [db.campaigns, branchId]
  );

  const handleConfirmAdmission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!convertEnq) return;
    confirmAdmissionFromEnquiry(
      convertEnq.id,
      convertCourseId,
      convertBatchId,
      Number(convertScholarship) || 0,
      user?.name || 'Admin'
    );
    setConvertEnq(null);
  };

  if (mode === 'marketing') {
    const totalSpend = filteredCampaigns.reduce((s, c) => s + c.spendInr, 0);
    const totalLeads = filteredCampaigns.reduce((s, c) => s + c.leadsGenerated, 0);
    const totalConverted = filteredCampaigns.reduce((s, c) => s + c.admissionsConverted, 0);
    const cac = totalConverted ? Math.round(totalSpend / totalConverted) : 0;

    return (
      <div className="space-y-6">
        <PortalPageHeader
          kicker="Growth & Attribution"
          title="Marketing Campaigns & Referral Engine"
          subtitle="Track campaign CAC, enquiry-to-admission funnel conversion, and student referral rewards."
          actions={
            can('create') && (
              <button
                onClick={() => setShowNewCmp(true)}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#0B1739] hover:bg-[#162961] text-white text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                Launch Campaign
              </button>
            )
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <PortalStatCard label="Active Spend" value={formatINR(totalSpend)} sub="Across active channels" tone="amber" />
          <PortalStatCard label="Leads Generated" value={totalLeads} sub="Captured via CRM & forms" tone="blue" />
          <PortalStatCard label="Converted Admissions" value={totalConverted} sub="Fee-billed enrollments" tone="emerald" />
          <PortalStatCard label="Cost Per Admission (CAC)" value={formatINR(cac)} sub="Spend / Converted students" />
        </div>

        <PortalCard title="Campaign Attribution Ledger" subtitle="Marketing spend, leads & verified enrollment conversions">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2.5 pr-3 font-semibold">Campaign</th>
                  <th className="py-2.5 px-3 font-semibold">Channel</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Budget</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Spend</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Leads</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Admissions</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Conv %</th>
                  <th className="py-2.5 pl-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredCampaigns.map((c) => {
                  const conv = c.leadsGenerated ? Math.round((c.admissionsConverted / c.leadsGenerated) * 100) : 0;
                  return (
                    <tr key={c.id}>
                      <td className="py-2.5 pr-3">
                        <p className="font-semibold text-slate-900 dark:text-white">{c.name}</p>
                        <p className="font-mono-num text-[11px] text-slate-400">{c.code}</p>
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{c.source}</td>
                      <td className="py-2.5 px-3 text-right font-mono-num">{formatINR(c.budgetInr)}</td>
                      <td className="py-2.5 px-3 text-right font-mono-num">{formatINR(c.spendInr)}</td>
                      <td className="py-2.5 px-3 text-right font-mono-num">{c.leadsGenerated}</td>
                      <td className="py-2.5 px-3 text-right font-mono-num font-bold text-emerald-600">{c.admissionsConverted}</td>
                      <td className="py-2.5 px-3 text-right font-mono-num">{conv}%</td>
                      <td className="py-2.5 pl-3 font-medium text-slate-700 dark:text-slate-200">{c.status}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </PortalCard>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <PortalCard title="Student Referral Tracker" className="lg:col-span-7">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2 pr-3">Referred Student</th>
                    <th className="py-2 px-3">Referrer</th>
                    <th className="py-2 px-3">Course</th>
                    <th className="py-2 px-3 text-right">Reward</th>
                    <th className="py-2 pl-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {db.referrals.map((r) => {
                    const refStu = db.students.find((s) => s.id === r.referrerStudentId);
                    return (
                      <tr key={r.id}>
                        <td className="py-2.5 pr-3">
                          <p className="font-semibold text-slate-900 dark:text-white">{r.referredStudentName}</p>
                          <p className="text-[11px] text-slate-400">{r.referredPhone}</p>
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{refStu?.name || r.referrerStudentId}</td>
                        <td className="py-2.5 px-3 text-slate-500">{r.targetCourse}</td>
                        <td className="py-2.5 px-3 text-right font-mono-num">{formatINR(r.rewardAmountInr)}</td>
                        <td className="py-2.5 pl-3 font-semibold text-[#2563EB]">{r.status}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </PortalCard>

          <PortalCard title="Log New Referral" className="lg:col-span-5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!refForm.referredStudentName.trim()) return;
                addReferral({ ...refForm, status: 'Pending' });
                setRefForm({ ...refForm, referredStudentName: '', referredPhone: '' });
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="block font-medium text-slate-600 dark:text-slate-300 mb-1">Referring Student</label>
                <select
                  value={refForm.referrerStudentId}
                  onChange={(e) => setRefForm({ ...refForm, referrerStudentId: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  {db.students.slice(0, 20).map((s) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.studentCode})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  required
                  placeholder="Referred Student Name"
                  value={refForm.referredStudentName}
                  onChange={(e) => setRefForm({ ...refForm, referredStudentName: e.target.value })}
                  className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
                <input
                  required
                  placeholder="Phone Number"
                  value={refForm.referredPhone}
                  onChange={(e) => setRefForm({ ...refForm, referredPhone: e.target.value })}
                  className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <button
                type="submit"
                disabled={!can('create')}
                className="w-full h-9 rounded-lg bg-[#0B1739] hover:bg-[#162961] disabled:opacity-50 text-white font-semibold"
              >
                Register Referral Lead
              </button>
            </form>
          </PortalCard>
        </div>

        {showNewCmp && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-lg text-[#0B1739] dark:text-white flex items-center gap-2">
                  <Megaphone className="w-4 h-4 text-[#2563EB]" /> New Marketing Campaign
                </h3>
                <button onClick={() => setShowNewCmp(false)} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  createCampaign({
                    ...cmpForm,
                    branchId: branchId === 'all' ? 'br-sonipat-main' : branchId,
                    status: 'Active',
                  });
                  setShowNewCmp(false);
                }}
                className="space-y-3 text-xs"
              >
                <input
                  required
                  placeholder="Campaign Name (e.g. NEET Dropper Drive)"
                  value={cmpForm.name}
                  onChange={(e) => setCmpForm({ ...cmpForm, name: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={cmpForm.source}
                    onChange={(e) => setCmpForm({ ...cmpForm, source: e.target.value as MarketingSource })}
                    className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                  >
                    <option value="Instagram">Instagram</option>
                    <option value="Google">Google</option>
                    <option value="Facebook">Facebook</option>
                    <option value="Offline Campaign">Offline Campaign</option>
                    <option value="Scholarship Exam">Scholarship Exam</option>
                  </select>
                  <input
                    type="number"
                    placeholder="Budget INR"
                    value={cmpForm.budgetInr}
                    onChange={(e) => setCmpForm({ ...cmpForm, budgetInr: Number(e.target.value) })}
                    className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </div>
                <button type="submit" className="w-full h-9 rounded-lg bg-[#0B1739] text-white font-semibold">
                  Create Campaign
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Admissions ERP Mode
  const enrolledCount = filteredEnquiries.filter((e) => e.stage === 'Enrolled').length;
  const openCount = filteredEnquiries.filter((e) => e.stage !== 'Enrolled' && e.stage !== 'Closed').length;

  return (
    <div className="space-y-6">
      <PortalPageHeader
        kicker="Admissions CRM & Enrollment"
        title="Admissions Pipeline & 1-Click Conversion"
        subtitle="Manage enquiries across Kanban stages, score leads, and convert approved candidates directly into Student Profile + Fee Invoice + GL Journal."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5">
              <button
                onClick={() => setViewMode('kanban')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold inline-flex items-center gap-1 ${
                  viewMode === 'kanban' ? 'bg-[#0B1739] text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Kanban className="w-3.5 h-3.5" /> Kanban
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold inline-flex items-center gap-1 ${
                  viewMode === 'table' ? 'bg-[#0B1739] text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <List className="w-3.5 h-3.5" /> Table
              </button>
            </div>
            {can('create') && (
              <button
                onClick={() => setShowNewLead(true)}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#0B1739] hover:bg-[#162961] text-white text-xs font-semibold"
              >
                <UserPlus className="w-3.5 h-3.5" /> New Enquiry
              </button>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <PortalStatCard label="Total Enquiries" value={filteredEnquiries.length} tone="blue" />
        <PortalStatCard label="Active Pipeline Leads" value={openCount} tone="amber" />
        <PortalStatCard label="Confirmed Admissions" value={enrolledCount} tone="emerald" />
        <PortalStatCard label="Applications Pending" value={db.applications.filter((a) => a.status !== 'Enrolled').length} />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-auto sm:flex-1 sm:min-w-[220px] max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search student, parent, phone..."
            className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
          />
        </div>
        <select
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
          className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
        >
          <option value="all">All Pipeline Stages</option>
          {STAGES.map((st) => (
            <option key={st} value={st}>{st}</option>
          ))}
        </select>
      </div>

      {viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {STAGES.filter((s) => stageFilter === 'all' || stageFilter === s).map((stage) => {
            const items = filteredEnquiries.filter((e) => e.stage === stage);
            return (
              <div key={stage} className="rounded-xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-3 flex flex-col gap-2.5">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-bold text-[#0B1739] dark:text-white">{stage}</span>
                  <span className="font-mono-num text-[11px] font-bold text-slate-500">{items.length}</span>
                </div>
                <div className="space-y-2.5 max-h-[460px] overflow-y-auto">
                  {items.map((enq) => (
                    <div key={enq.id} className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold text-slate-900 dark:text-white">{enq.studentName}</p>
                          <p className="text-[11px] text-slate-500">{enq.currentClass} · {enq.parentName}</p>
                        </div>
                        {enq.leadScore !== undefined && (
                          <span className="font-mono-num text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950 text-[#2563EB]">
                            Score {enq.leadScore}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 truncate">{enq.interestedCourse}</p>
                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span>{enq.marketingSource || enq.source}</span>
                        <span>{formatDateIN(enq.createdAt)}</span>
                      </div>
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                        <select
                          aria-label={`Stage for ${enq.studentName}`}
                          value={enq.stage}
                          disabled={!can('edit')}
                          onChange={(e) => updateEnquiryStage(enq.id, e.target.value as EnquiryStage, undefined, `Moved to ${e.target.value}`, user?.name)}
                          className="h-7 px-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-[11px]"
                        >
                          {STAGES.map((st) => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                        {enq.stage !== 'Enrolled' && can('create') && (
                          <button
                            onClick={() => setConvertEnq(enq)}
                            className="h-7 px-2 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold inline-flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3 h-3" /> Confirm
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <PortalCard title="All Admissions Enquiries">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2 pr-3">Applicant</th>
                  <th className="py-2 px-3">Parent & Phone</th>
                  <th className="py-2 px-3">Course Interest</th>
                  <th className="py-2 px-3">Source</th>
                  <th className="py-2 px-3">Stage</th>
                  <th className="py-2 pl-3 text-right">Workflow</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredEnquiries.map((enq) => (
                  <tr key={enq.id}>
                    <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-white">
                      {enq.studentName} <span className="text-[11px] font-normal text-slate-400">({enq.currentClass})</span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                      {enq.parentName} · {enq.phone}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">{enq.interestedCourse}</td>
                    <td className="py-2.5 px-3 text-slate-500">{enq.marketingSource || enq.source}</td>
                    <td className="py-2.5 px-3 font-medium">{enq.stage}</td>
                    <td className="py-2.5 pl-3 text-right">
                      {enq.stage !== 'Enrolled' && can('create') ? (
                        <button
                          onClick={() => setConvertEnq(enq)}
                          className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold"
                        >
                          Confirm Admission
                        </button>
                      ) : (
                        <span className="text-[11px] text-emerald-600 font-semibold">Enrolled</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </PortalCard>
      )}

      {/* 1-Click Confirm Admission Modal */}
      {convertEnq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-[#0B1739] dark:text-white">
                Confirm Admission & Generate Invoice
              </h3>
              <button onClick={() => setConvertEnq(null)} className="text-slate-400"><X className="w-4 h-4" /></button>
            </div>
            <p className="text-xs text-slate-500">
              Converting <strong>{convertEnq.studentName}</strong> creates an Active Student record, Parent link, Fee Installments, Invoice, and balanced Receivable GL Journal Entry.
            </p>
            <form onSubmit={handleConfirmAdmission} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium mb-1">Course Program</label>
                <select
                  value={convertCourseId}
                  onChange={(e) => setConvertCourseId(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  {db.courses.map((c) => (
                    <option key={c.id} value={c.id}>{c.title} ({formatINR(c.feeTotal)})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Target Batch</label>
                <select
                  value={convertBatchId}
                  onChange={(e) => setConvertBatchId(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  {db.batches.map((b) => (
                    <option key={b.id} value={b.id}>{b.name} ({b.enrolledCount}/{b.capacity})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Scholarship Waiver (%)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={convertScholarship}
                  onChange={(e) => setConvertScholarship(Number(e.target.value))}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <button type="submit" className="w-full h-9 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold">
                Complete Admission & Post GL Invoice
              </button>
            </form>
          </div>
        </div>
      )}

      {/* New Enquiry Modal */}
      {showNewLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-[#0B1739] dark:text-white">Log Admission Enquiry</h3>
              <button onClick={() => setShowNewLead(false)} className="text-slate-400"><X className="w-4 h-4" /></button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitEnquiry({
                  ...leadForm,
                  preferredTime: 'Morning 10–12 AM',
                  source: 'Walk-in Sonipat',
                  branchId: branchId === 'all' ? 'br-sonipat-main' : branchId,
                });
                setShowNewLead(false);
                setLeadForm({ ...leadForm, studentName: '', parentName: '', phone: '', email: '', message: '' });
              }}
              className="space-y-3 text-xs"
            >
              <input
                required
                placeholder="Student Name"
                value={leadForm.studentName}
                onChange={(e) => setLeadForm({ ...leadForm, studentName: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  required
                  placeholder="Parent Name"
                  value={leadForm.parentName}
                  onChange={(e) => setLeadForm({ ...leadForm, parentName: e.target.value })}
                  className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
                <input
                  required
                  placeholder="Phone"
                  value={leadForm.phone}
                  onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })}
                  className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <select
                value={leadForm.interestedCourse}
                onChange={(e) => setLeadForm({ ...leadForm, interestedCourse: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                {db.courses.map((c) => (
                  <option key={c.id} value={c.title}>{c.title}</option>
                ))}
              </select>
              <button type="submit" className="w-full h-9 rounded-lg bg-[#0B1739] text-white font-semibold">
                Save to CRM Pipeline
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
