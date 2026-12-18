import React, { useState } from 'react';
import { CheckCircle2, FileText, FolderArchive, MessageSquare, Printer, Send, ShieldCheck, X, XCircle } from 'lucide-react';
import { PortalCard, PortalPageHeader, PortalStatCard } from '../../../components/portal/PortalUI';
import { useAuth } from '../../../contexts/AuthContext';
import { useStore } from '../../../contexts/StoreContext';
import { CommunicationLog, ManagedDocument } from '../../../types';
import { formatDateIN, formatINR } from '../../../utils/format';
import { ErpModuleProps } from '../erpTypes';

interface Props extends ErpModuleProps {
  mode: 'communication' | 'documents' | 'approvals';
}

const PRINT_TEMPLATES = [
  'Student ID Card',
  'Employee ID Card',
  'Bonafide Certificate',
  'Admission Confirmation Letter',
  'Course Completion Certificate',
  'Fee Receipt Voucher',
  'Employee Salary Slip',
  'Exam Admit Card',
] as const;

export const CommunicationDocsApprovalsModule: React.FC<Props> = ({ mode, branchId, can }) => {
  const { user } = useAuth();
  const { db, sendCommunication, addManagedDocument, decideApproval } = useStore();

  // Communication state
  const [channel, setChannel] = useState<CommunicationLog['channel']>('WhatsApp (Simulated)');
  const [audience, setAudience] = useState('All Active Students & Parents');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');

  // Document Vault & Template state
  const [docTitle, setDocTitle] = useState('');
  const [docCat, setDocCat] = useState<ManagedDocument['category']>('Institute Policy');
  const [previewTemplate, setPreviewTemplate] = useState<string | null>(null);
  const [templateStudentId, setTemplateStudentId] = useState(db.students[0]?.id || '');

  // Approvals state
  const [decisionNote, setDecisionNote] = useState<Record<string, string>>({});

  // ==========================
  // COMMUNICATION MODE
  // ==========================
  if (mode === 'communication') {
    return (
      <div className="space-y-6">
        <PortalPageHeader
          kicker="Omnichannel Dispatch & Templates"
          title="Communication Centre (Email, SMS, WhatsApp & In-App)"
          subtitle="Broadcast targeted fee reminders, attendance alerts, PTM notices & exam updates. External SMS/WhatsApp carriers operate in explicit Simulation Mode with opt-out audit tracking."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <PortalCard title="Compose Campaign / Notice" className="lg:col-span-5">
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium mb-1">Apply Quick Template</label>
                <select
                  onChange={(e) => {
                    const tpl = db.commTemplates.find((t) => t.id === e.target.value);
                    if (tpl) {
                      setChannel(tpl.channel);
                      setSubject(tpl.subject);
                      setBody(tpl.body);
                    }
                  }}
                  className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value="">-- Choose Saved Template --</option>
                  {db.commTemplates.map((t) => (
                    <option key={t.id} value={t.id}>{t.name} ({t.channel})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={channel}
                  onChange={(e) => setChannel(e.target.value as CommunicationLog['channel'])}
                  className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value="WhatsApp (Simulated)">WhatsApp (Simulated)</option>
                  <option value="SMS">SMS (Simulated)</option>
                  <option value="Email">Email (Simulated)</option>
                  <option value="In-App">In-App Notification</option>
                </select>
                <select
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value="All Active Students & Parents">All Students & Parents</option>
                  <option value="Pending Fee Installments">Pending Fee Installments</option>
                  <option value="All Batch Faculty">All Batch Faculty</option>
                </select>
              </div>
              <input
                placeholder="Subject / Header"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <textarea
                rows={4}
                placeholder="Message body (supports {{student_name}}, {{due_amount}})..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <button
                disabled={!can('create') || !subject.trim()}
                onClick={() => {
                  sendCommunication({
                    channel,
                    audienceLabel: audience,
                    recipientCount: audience.includes('Faculty') ? db.faculty.length : db.students.length,
                    subject,
                    previewText: body || subject,
                    sentBy: user?.name || 'Admin',
                    alsoNotifyRoles: ['student', 'parent'],
                  });
                  setSubject('');
                  setBody('');
                }}
                className="w-full h-9 rounded-lg bg-[#0B1739] hover:bg-[#162961] disabled:opacity-50 text-white font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" /> Dispatch Message Batch
              </button>
            </div>
          </PortalCard>

          <PortalCard title="Delivery Audit Logs" className="lg:col-span-7">
            <div className="space-y-2.5 text-xs">
              {db.commLogs.map((log) => (
                <div key={log.id} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-[#2563EB]" /> {log.subject}
                    </span>
                    <span className="text-[11px] font-mono-num text-emerald-600 font-semibold">{log.status}</span>
                  </div>
                  <p className="text-slate-500">{log.previewText}</p>
                  <p className="text-[11px] text-slate-400">
                    {log.channel} · {log.audienceLabel} ({log.recipientCount} recipients) · {formatDateIN(log.sentAt)}
                  </p>
                </div>
              ))}
            </div>
          </PortalCard>
        </div>
      </div>
    );
  }

  // ==========================
  // DOCUMENTS & PRINTABLE TEMPLATES MODE
  // ==========================
  if (mode === 'documents') {
    const stu = db.students.find((s) => s.id === templateStudentId) || db.students[0];
    return (
      <div className="space-y-6">
        <PortalPageHeader
          kicker="Document Vault & Official Printables"
          title="Managed Document Repository & 8 Certificate Templates"
          subtitle="Versioned digital vault for student/staff files and instant printable ID cards, bonafide letters, receipts, and admit cards."
        />

        <PortalCard title="Instant Official Printable Templates" subtitle="Generate verified NEEV documents with unique document identifiers">
          <div className="flex flex-wrap items-center gap-3 mb-4 text-xs">
            <span>Target Student:</span>
            <select
              value={templateStudentId}
              onChange={(e) => setTemplateStudentId(e.target.value)}
              className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
              {db.students.slice(0, 25).map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.studentCode})</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            {PRINT_TEMPLATES.map((tpl) => (
              <button
                key={tpl}
                onClick={() => setPreviewTemplate(tpl)}
                className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-[#2563EB] text-left space-y-1 transition-colors"
              >
                <FileText className="w-4 h-4 text-[#2563EB]" />
                <p className="font-semibold text-slate-900 dark:text-white">{tpl}</p>
                <p className="text-[11px] text-slate-400">Print / PDF Preview</p>
              </button>
            ))}
          </div>
        </PortalCard>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <PortalCard title="Archived Document Vault" className="lg:col-span-8">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2 pr-3">Document # & Title</th>
                    <th className="py-2 px-3">Category</th>
                    <th className="py-2 px-3">Owner</th>
                    <th className="py-2 pl-3 text-right">Version & Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {db.documents.map((doc) => (
                    <tr key={doc.id}>
                      <td className="py-2.5 pr-3">
                        <p className="font-semibold flex items-center gap-1.5">
                          <FolderArchive className="w-3.5 h-3.5 text-[#2563EB]" /> {doc.title}
                        </p>
                        <p className="font-mono-num text-[11px] text-slate-400">{doc.docNumber}</p>
                      </td>
                      <td className="py-2.5 px-3">{doc.category}</td>
                      <td className="py-2.5 px-3 text-slate-500">{doc.ownerName}</td>
                      <td className="py-2.5 pl-3 text-right font-mono-num">
                        {doc.version} · {formatDateIN(doc.uploadedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </PortalCard>

          <PortalCard title="Register Document Record" className="lg:col-span-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!docTitle.trim()) return;
                addManagedDocument({
                  title: docTitle,
                  category: docCat,
                  ownerName: user?.name || 'Admin',
                  branchId: branchId === 'all' ? 'br-sonipat-main' : branchId,
                  accessRoles: ['owner', 'institute_admin', 'super_admin'],
                  version: 'v1.0',
                });
                setDocTitle('');
              }}
              className="space-y-3 text-xs"
            >
              <input
                required
                placeholder="Document Title"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <select
                value={docCat}
                onChange={(e) => setDocCat(e.target.value as ManagedDocument['category'])}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option value="Institute Policy">Institute Policy</option>
                <option value="Admission Form">Admission Form</option>
                <option value="Contract">Contract</option>
                <option value="Invoice / Receipt">Invoice / Receipt</option>
                <option value="Academic Certificate">Academic Certificate</option>
              </select>
              <button type="submit" disabled={!can('create')} className="w-full h-9 rounded-lg bg-[#0B1739] text-white font-semibold">
                Save to Vault
              </button>
            </form>
          </PortalCard>
        </div>

        {previewTemplate && stu && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <div className="flex justify-between items-center border-b pb-3">
                <h3 className="font-display font-bold text-base">{previewTemplate}</h3>
                <button onClick={() => setPreviewTemplate(null)}><X className="w-4 h-4" /></button>
              </div>
              <div className="p-5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="font-bold text-[#0B1739] dark:text-white">NEEV THE FOUNDATION · SONIPAT</span>
                  <span className="font-mono-num text-slate-400">DOC-NEEV-26-{stu.studentCode.slice(-4)}</span>
                </div>
                <p className="text-sm font-bold pt-2">{previewTemplate.toUpperCase()}</p>
                <p>
                  This certifies official institutional record for <strong>{stu.name}</strong> ({stu.studentCode}),{' '}
                  {stu.currentClass}, enrolled in{' '}
                  <strong>{db.courses.find((c) => c.id === stu.courseId)?.title}</strong>.
                </p>
                <p className="text-slate-500 pt-2">Authorized Signatory: Managing Director / Academic Controller</p>
              </div>
              <button
                onClick={() => window.print()}
                className="w-full h-9 rounded-lg bg-[#0B1739] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> Print Document
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==========================
  // WORKFLOW & APPROVALS MODE
  // ==========================
  const pending = db.approvals.filter((a) => a.status === 'Pending');
  const history = db.approvals.filter((a) => a.status !== 'Pending');

  return (
    <div className="space-y-6">
      <PortalPageHeader
        kicker="Governance & Segregation of Duties"
        title="Central Approval Queue"
        subtitle="Review fee waivers, expense claims, purchase orders, payroll runs, and exam publications. Segregation of Duties blocks self-approval of your own requests."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <PortalStatCard label="Pending Approvals" value={pending.length} tone="amber" />
        <PortalStatCard label="Approved" value={db.approvals.filter((a) => a.status === 'Approved').length} tone="emerald" />
        <PortalStatCard label="Rejected" value={db.approvals.filter((a) => a.status === 'Rejected').length} tone="rose" />
      </div>

      <PortalCard title="Pending Decision Queue">
        {pending.length === 0 ? (
          <p className="text-xs text-slate-500 py-4">No pending approval items.</p>
        ) : (
          <div className="space-y-3 text-xs">
            {pending.map((req) => (
              <div key={req.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex flex-wrap justify-between items-start gap-2">
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-[#2563EB]" /> {req.title}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {req.requestCode} · {req.category} · Requested by {req.requestedByName} ({formatDateIN(req.requestedAt)})
                    </p>
                  </div>
                  {req.amountInr !== undefined && (
                    <span className="font-mono-num text-sm font-bold">{formatINR(req.amountInr)}</span>
                  )}
                </div>
                <p className="text-slate-600 dark:text-slate-300">{req.description}</p>
                {can('approve') && (
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <input
                      placeholder="Decision remarks..."
                      value={decisionNote[req.id] || ''}
                      onChange={(e) => setDecisionNote({ ...decisionNote, [req.id]: e.target.value })}
                      className="min-w-0 w-full sm:flex-1 sm:min-w-[180px] h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                    />
                    <button
                      onClick={() =>
                        decideApproval(req.id, 'Approved', user!.id, user!.name, user!.role, decisionNote[req.id] || 'Approved')
                      }
                      className="h-8 px-3 rounded-lg bg-emerald-600 text-white font-semibold inline-flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                    </button>
                    <button
                      onClick={() =>
                        decideApproval(req.id, 'Rejected', user!.id, user!.name, user!.role, decisionNote[req.id] || 'Rejected')
                      }
                      className="h-8 px-3 rounded-lg border border-rose-300 text-rose-600 font-semibold inline-flex items-center gap-1"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </PortalCard>

      <PortalCard title="Completed Approval Trail">
        <div className="space-y-2 text-xs">
          {history.map((req) => (
            <div key={req.id} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex justify-between">
              <span>
                <strong>{req.title}</strong> <span className="text-slate-400">({req.requestCode})</span>
              </span>
              <span className={`font-semibold ${req.status === 'Approved' ? 'text-emerald-600' : 'text-rose-600'}`}>
                {req.status}
              </span>
            </div>
          ))}
        </div>
      </PortalCard>
    </div>
  );
};
