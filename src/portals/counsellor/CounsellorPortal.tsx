import React, { useState } from 'react';
import {
  CalendarClock,
  Kanban,
  PhoneCall,
  Table2,
  TrendingUp,
  X,
} from 'lucide-react';
import { PortalLayout, PortalNavItem } from '../../layouts/PortalLayout';
import { useAuth } from '../../contexts/AuthContext';
import { useStore } from '../../contexts/StoreContext';
import { AdmissionEnquiry, EnquiryStage } from '../../types';
import { formatDateIN, todayISO } from '../../utils/format';
import { PortalCard, PortalPageHeader, PortalStatCard } from '../../components/portal/PortalUI';

interface Props {
  onOpenSearch: () => void;
  onOpenAI: () => void;
}

const STAGES: EnquiryStage[] = [
  'New Enquiry',
  'Contacted',
  'Counselling Scheduled',
  'Interested',
  'Application Submitted',
  'Enrolled',
  'Closed',
];

const NAV_ITEMS: PortalNavItem[] = [
  { id: 'pipeline', label: 'Enquiry Pipeline CRM', icon: <Kanban className="w-4 h-4" />, group: 'Admissions CRM' },
  { id: 'followups', label: 'Follow-ups & Calls', icon: <CalendarClock className="w-4 h-4" />, group: 'Admissions CRM' },
  { id: 'analytics', label: 'Conversion Reports', icon: <TrendingUp className="w-4 h-4" />, group: 'Analytics' },
];

export const CounsellorPortal: React.FC<Props> = ({ onOpenSearch, onOpenAI }) => {
  const { user } = useAuth();
  const { db, updateEnquiryStage } = useStore();
  const [activeTab, setActiveTab] = useState('pipeline');
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [selectedEnquiry, setSelectedEnquiry] = useState<AdmissionEnquiry | null>(null);
  const [noteInput, setNoteInput] = useState('');
  const [followDateInput, setFollowDateInput] = useState(todayISO());
  const [stageInput, setStageInput] = useState<EnquiryStage>('Contacted');

  const openDetail = (enq: AdmissionEnquiry) => {
    setSelectedEnquiry(enq);
    setStageInput(enq.stage);
    setFollowDateInput(enq.followUpDate || todayISO());
    setNoteInput('');
  };

  const enrolledCount = db.enquiries.filter((e) => e.stage === 'Enrolled').length;
  const conversionPct = db.enquiries.length
    ? Math.round((enrolledCount / db.enquiries.length) * 100)
    : 0;

  return (
    <PortalLayout
      requiredRole="counsellor"
      portalTitle="Admission Counsellor CRM"
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onOpenSearch={onOpenSearch}
      onOpenAI={onOpenAI}
    >
      {activeTab === 'pipeline' && (
        <div className="space-y-5">
          <PortalPageHeader
            kicker="Admissions Desk · Sonipat"
            title={`Enquiry Pipeline (${db.enquiries.length} Leads)`}
            subtitle="Public website counselling submissions appear instantly in “New Enquiry”."
            actions={
              <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                <button
                  onClick={() => setViewMode('kanban')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    viewMode === 'kanban'
                      ? 'bg-white dark:bg-slate-900 text-[#0B1739] dark:text-white shadow-xs'
                      : 'text-slate-500'
                  }`}
                >
                  <Kanban className="w-3.5 h-3.5" /> Kanban
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    viewMode === 'table'
                      ? 'bg-white dark:bg-slate-900 text-[#0B1739] dark:text-white shadow-xs'
                      : 'text-slate-500'
                  }`}
                >
                  <Table2 className="w-3.5 h-3.5" /> Table
                </button>
              </div>
            }
          />

          {viewMode === 'kanban' ? (
            <div className="flex gap-4 overflow-x-auto pb-4">
              {STAGES.map((stage) => {
                const cards = db.enquiries.filter((e) => e.stage === stage);
                return (
                  <div
                    key={stage}
                    className="w-72 shrink-0 rounded-2xl bg-slate-100/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 space-y-2.5"
                  >
                    <div className="flex items-center justify-between px-1">
                      <span className="text-xs font-bold text-[#0B1739] dark:text-white">
                        {stage}
                      </span>
                      <span className="font-mono-num text-xs font-semibold text-slate-500">
                        {cards.length}
                      </span>
                    </div>
                    <div className="space-y-2 max-h-[60vh] overflow-y-auto">
                      {cards.map((enq) => (
                        <button
                          key={enq.id}
                          onClick={() => openDetail(enq)}
                          className="w-full text-left p-3.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-[#2563EB] space-y-1 transition-colors"
                        >
                          <p className="font-bold text-xs text-[#0B1739] dark:text-white">
                            {enq.studentName}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {enq.interestedCourse}
                          </p>
                          <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                            <span>
                              {enq.currentClass} · {enq.source}
                            </span>
                            <span className="font-mono-num">{formatDateIN(enq.followUpDate)}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <PortalCard>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <tr>
                      <th className="py-2.5 pr-4">Student</th>
                      <th className="py-2.5 px-3">Parent & Phone</th>
                      <th className="py-2.5 px-3">Course</th>
                      <th className="py-2.5 px-3">Stage</th>
                      <th className="py-2.5 px-3">Follow-Up</th>
                      <th className="py-2.5 px-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {db.enquiries.map((enq) => (
                      <tr key={enq.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="py-3 pr-4 font-semibold">
                          {enq.studentName} ({enq.currentClass})
                        </td>
                        <td className="py-3 px-3">
                          {enq.parentName} · <span className="font-mono-num">{enq.phone}</span>
                        </td>
                        <td className="py-3 px-3">{enq.interestedCourse}</td>
                        <td className="py-3 px-3 font-semibold text-[#2563EB]">{enq.stage}</td>
                        <td className="py-3 px-3 font-mono-num">{formatDateIN(enq.followUpDate)}</td>
                        <td className="py-3 px-3">
                          <button
                            onClick={() => openDetail(enq)}
                            className="text-[#2563EB] font-semibold hover:underline"
                          >
                            Update
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </PortalCard>
          )}
        </div>
      )}

      {activeTab === 'followups' && (
        <PortalCard
          title="Scheduled Follow-Ups & Call Queue"
          subtitle="Active prospective leads requiring counselling follow-up"
        >
          <div className="space-y-2.5">
            {db.enquiries
              .filter((e) => e.stage !== 'Closed' && e.stage !== 'Enrolled')
              .slice(0, 15)
              .map((enq) => (
                <div
                  key={enq.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-sm">
                      {enq.studentName} — {enq.interestedCourse}
                    </p>
                    <p className="text-slate-500 mt-0.5">
                      {enq.parentName} · <span className="font-mono-num">{enq.phone}</span> · Preferred:{' '}
                      {enq.preferredTime}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono-num text-amber-600 font-semibold">
                      Follow-up: {formatDateIN(enq.followUpDate)}
                    </span>
                    <button
                      onClick={() => openDetail(enq)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B1739] dark:bg-[#2563EB] text-white font-semibold"
                    >
                      <PhoneCall className="w-3.5 h-3.5" /> Log Call
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </PortalCard>
      )}

      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <PortalPageHeader
            kicker="Admissions Funnel"
            title="Conversion Reports"
            subtitle="Real-time pipeline conversion across walk-ins, website forms, and parent callbacks."
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <PortalStatCard
              label="Total Enquiries"
              value={db.enquiries.length}
              sub="All funnel sources"
            />
            <PortalStatCard
              label="Enrolled Leads"
              value={enrolledCount}
              sub="Confirmed admissions"
              tone="emerald"
            />
            <PortalStatCard
              label="Conversion Rate"
              value={`${conversionPct}%`}
              sub="Enquiry to enrollment"
              tone="blue"
            />
          </div>
        </div>
      )}

      {/* Slide-over Lead Detail Modal */}
      {selectedEnquiry && (
        <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col">
          <div className="px-5 py-4 bg-[#0B1739] text-white flex items-center justify-between">
            <div>
              <p className="text-xs text-[#F5B942]">{selectedEnquiry.source}</p>
              <h3 className="font-display font-bold text-lg">{selectedEnquiry.studentName}</h3>
            </div>
            <button onClick={() => setSelectedEnquiry(null)} aria-label="Close lead panel">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 space-y-1">
              <p>
                <strong>Parent:</strong> {selectedEnquiry.parentName}
              </p>
              <p>
                <strong>Mobile:</strong> <span className="font-mono-num">{selectedEnquiry.phone}</span>
              </p>
              <p>
                <strong>Course:</strong> {selectedEnquiry.interestedCourse}
              </p>
              <p>
                <strong>Message:</strong> {selectedEnquiry.message}
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block font-semibold mb-1">Update Pipeline Stage</label>
                <select
                  value={stageInput}
                  onChange={(e) => setStageInput(e.target.value as EnquiryStage)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  {STAGES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">Next Follow-Up Date</label>
                <input
                  type="date"
                  value={followDateInput}
                  onChange={(e) => setFollowDateInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Add Call / Counselling Note</label>
                <textarea
                  rows={3}
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Parent feedback, campus visit scheduled..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <button
                onClick={() => {
                  updateEnquiryStage(
                    selectedEnquiry.id,
                    stageInput,
                    followDateInput,
                    noteInput,
                    user?.name || 'Priya Hooda'
                  );
                  setSelectedEnquiry(null);
                }}
                className="w-full py-2.5 rounded-xl bg-[#2563EB] text-white font-semibold"
              >
                Save Lead Update
              </button>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <p className="font-semibold text-slate-500">Communication History</p>
              {selectedEnquiry.notes.map((n, i) => (
                <div key={i} className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/70">
                  <p className="font-semibold">
                    {n.author} · {formatDateIN(n.date)}
                  </p>
                  <p className="text-slate-600 dark:text-slate-300 mt-0.5">{n.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </PortalLayout>
  );
};
