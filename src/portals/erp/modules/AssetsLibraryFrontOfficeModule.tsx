import React, { useMemo, useState } from 'react';
import { BookMarked, ClipboardCheck, LogOut, Plus, QrCode, Search, UserPlus, Wrench, X } from 'lucide-react';
import { PortalCard, PortalPageHeader, PortalStatCard } from '../../../components/portal/PortalUI';
import { useAuth } from '../../../contexts/AuthContext';
import { useStore } from '../../../contexts/StoreContext';
import { FixedAsset, VisitorRecord } from '../../../types';
import { addDaysISO, formatDateIN, formatINR, todayISO } from '../../../utils/format';
import { ErpModuleProps } from '../erpTypes';

interface Props extends ErpModuleProps {
  mode: 'assets' | 'library' | 'front_office';
}

export const AssetsLibraryFrontOfficeModule: React.FC<Props> = ({ mode, branchId, can }) => {
  const { user } = useAuth();
  const {
    db,
    addAsset,
    createMaintenanceRequest,
    updateMaintenanceStatus,
    addLibraryBook,
    issueLibraryBook,
    returnLibraryBook,
    logVisitor,
    checkOutVisitor,
    submitEnquiry,
  } = useStore();

  // Assets state
  const [assetForm, setAssetForm] = useState({
    name: '',
    category: 'Smart Boards' as FixedAsset['category'],
    purchaseValue: 85000,
    depreciationRatePercent: 15,
    assignedLocation: 'Room 101 · Sonipat',
    assignedEmployeeName: 'Faculty / IT Cell',
    warrantyUntil: addDaysISO(365),
  });
  const [maintAssetId, setMaintAssetId] = useState(db.assets[0]?.id || '');
  const [maintIssue, setMaintIssue] = useState('');
  const [maintTech, setMaintTech] = useState('Rajesh IT Solutions');

  // Library state
  const [bookSearch, setBookSearch] = useState('');
  const [issueBookId, setIssueBookId] = useState(db.libraryBooks[0]?.id || '');
  const [issueStudentId, setIssueStudentId] = useState(db.students[0]?.id || '');
  const [newBook, setNewBook] = useState({
    isbn: '',
    title: '',
    author: '',
    subject: 'Physics',
    totalCopies: 5,
    shelfLocation: 'Rack B-4',
    finePerDayInr: 10,
  });
  const [barcodeBookId, setBarcodeBookId] = useState<string | null>(null);

  // Front Office state
  const [visForm, setVisForm] = useState({
    name: '',
    phone: '',
    purpose: 'Walk-in Admission Enquiry' as VisitorRecord['purpose'],
    personToMeet: 'Priya Hooda (Counsellor)',
    notes: '',
    type: 'Visitor' as VisitorRecord['type'],
  });
  const [stuLookup, setStuLookup] = useState('');
  const [pushEnq, setPushEnq] = useState(true);

  const branchAssets = useMemo(
    () => db.assets.filter((a) => branchId === 'all' || a.branchId === branchId),
    [db.assets, branchId]
  );

  // ==========================
  // ASSET MANAGEMENT MODE
  // ==========================
  if (mode === 'assets') {
    const totalGross = branchAssets.reduce((s, a) => s + a.purchaseValue, 0);
    const annualDep = branchAssets.reduce((s, a) => s + Math.round((a.purchaseValue * a.depreciationRatePercent) / 100), 0);

    return (
      <div className="space-y-6">
        <PortalPageHeader
          kicker="Infrastructure & Fixed Assets"
          title="Asset Register, Depreciation & Maintenance"
          subtitle="Track smart boards, computers, AC units & furniture with configurable straight-line depreciation, warranty tracking, and service tickets."
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <PortalStatCard label="Registered Assets" value={branchAssets.length} tone="blue" />
          <PortalStatCard label="Gross Asset Value" value={formatINR(totalGross)} tone="emerald" />
          <PortalStatCard label="Est. Annual Depreciation" value={formatINR(annualDep)} tone="amber" />
          <PortalStatCard
            label="Open Service Tickets"
            value={db.maintenanceRequests.filter((m) => m.status !== 'Completed').length}
            tone="rose"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <PortalCard title="Fixed Asset Register" className="lg:col-span-8">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2 pr-3">Asset & Code</th>
                    <th className="py-2 px-3">Location & Custodian</th>
                    <th className="py-2 px-3 text-right">Purchase Val</th>
                    <th className="py-2 px-3 text-right">Dep %</th>
                    <th className="py-2 pl-3">Condition</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {branchAssets.map((a) => (
                    <tr key={a.id}>
                      <td className="py-2.5 pr-3">
                        <p className="font-semibold text-slate-900 dark:text-white">{a.name}</p>
                        <p className="font-mono-num text-[11px] text-slate-400">{a.assetCode} · {a.category}</p>
                      </td>
                      <td className="py-2.5 px-3 text-slate-500">{a.assignedLocation} · {a.assignedEmployeeName}</td>
                      <td className="py-2.5 px-3 text-right font-mono-num">{formatINR(a.purchaseValue)}</td>
                      <td className="py-2.5 px-3 text-right font-mono-num">{a.depreciationRatePercent}%</td>
                      <td className="py-2.5 pl-3 font-semibold">{a.condition}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </PortalCard>

          <PortalCard title="Register Asset & Log Maintenance" className="lg:col-span-4 space-y-5 text-xs">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!assetForm.name.trim()) return;
                addAsset({
                  ...assetForm,
                  branchId: branchId === 'all' ? 'br-sonipat-main' : branchId,
                  purchaseDate: todayISO(),
                  condition: 'Excellent',
                });
                setAssetForm({ ...assetForm, name: '' });
              }}
              className="space-y-2.5"
            >
              <p className="font-bold flex items-center gap-1.5"><Plus className="w-3.5 h-3.5" /> Add Fixed Asset</p>
              <input
                required
                placeholder="Asset Description"
                value={assetForm.name}
                onChange={(e) => setAssetForm({ ...assetForm, name: e.target.value })}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  placeholder="Value INR"
                  value={assetForm.purchaseValue}
                  onChange={(e) => setAssetForm({ ...assetForm, purchaseValue: Number(e.target.value) })}
                  className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num"
                />
                <input
                  type="number"
                  placeholder="Dep %"
                  value={assetForm.depreciationRatePercent}
                  onChange={(e) => setAssetForm({ ...assetForm, depreciationRatePercent: Number(e.target.value) })}
                  className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num"
                />
              </div>
              <button type="submit" disabled={!can('create')} className="w-full h-8 rounded-lg bg-[#0B1739] text-white font-semibold">
                Save Asset
              </button>
            </form>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!maintIssue.trim()) return;
                createMaintenanceRequest({
                  assetId: maintAssetId,
                  branchId: branchId === 'all' ? 'br-sonipat-main' : branchId,
                  issue: maintIssue,
                  technicianName: maintTech,
                  estimatedCost: 1500,
                });
                setMaintIssue('');
              }}
              className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5"
            >
              <p className="font-bold flex items-center gap-1.5"><Wrench className="w-3.5 h-3.5 text-amber-600" /> Log Maintenance Ticket</p>
              <select
                value={maintAssetId}
                onChange={(e) => setMaintAssetId(e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                {branchAssets.map((a) => (
                  <option key={a.id} value={a.id}>{a.assetCode} · {a.name}</option>
                ))}
              </select>
              <input
                required
                placeholder="Describe fault / service needed"
                value={maintIssue}
                onChange={(e) => setMaintIssue(e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <button type="submit" disabled={!can('create')} className="w-full h-8 rounded-lg bg-amber-600 text-white font-semibold">
                Dispatch Technician
              </button>
            </form>
          </PortalCard>
        </div>

        <PortalCard title="Maintenance Queue">
          <div className="space-y-2 text-xs">
            {db.maintenanceRequests.map((m) => (
              <div key={m.id} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono-num font-bold">{m.ticketCode}</span> · {m.issue}{' '}
                  <span className="text-slate-400">({m.technicianName})</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[#2563EB]">{m.status}</span>
                  {m.status !== 'Completed' && can('edit') && (
                    <button
                      onClick={() => updateMaintenanceStatus(m.id, 'Completed')}
                      className="px-2.5 py-1 rounded bg-emerald-600 text-white font-semibold"
                    >
                      Mark Repaired
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </PortalCard>
      </div>
    );
  }

  // ==========================
  // LIBRARY MODE
  // ==========================
  if (mode === 'library') {
    const filteredBooks = db.libraryBooks.filter((b) => {
      if (branchId !== 'all' && b.branchId !== branchId) return false;
      const q = bookSearch.trim().toLowerCase();
      return !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.isbn.includes(q);
    });
    const activeIssues = db.libraryTransactions.filter((tx) => tx.status === 'Issued' || tx.status === 'Overdue');
    const barcodeBook = db.libraryBooks.find((b) => b.id === barcodeBookId);

    return (
      <div className="space-y-6">
        <PortalPageHeader
          kicker="Academic Library & Lending Desk"
          title="Library Catalog, Issue/Return & Barcodes"
          subtitle="Manage JEE/NEET reference books, student issue/return circulation, overdue fine calculation, and printable barcode book labels."
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <PortalStatCard label="Catalog Titles" value={filteredBooks.length} tone="blue" />
          <PortalStatCard label="Available Copies" value={filteredBooks.reduce((s, b) => s + b.availableCopies, 0)} tone="emerald" />
          <PortalStatCard label="Active Borrowings" value={activeIssues.length} tone="amber" />
          <PortalStatCard
            label="Fines Assessed"
            value={formatINR(db.libraryTransactions.reduce((s, t) => s + t.fineInr, 0))}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <PortalCard
            title="Book Catalog"
            className="lg:col-span-8"
            rightSlot={
              <input
                value={bookSearch}
                onChange={(e) => setBookSearch(e.target.value)}
                placeholder="Search title, author, ISBN..."
                className="h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2 pr-3">Title & Author</th>
                    <th className="py-2 px-3">Shelf & Barcode</th>
                    <th className="py-2 px-3 text-right">Available</th>
                    <th className="py-2 pl-3 text-right">Label</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredBooks.map((b) => (
                    <tr key={b.id}>
                      <td className="py-2.5 pr-3">
                        <p className="font-semibold text-slate-900 dark:text-white">{b.title}</p>
                        <p className="text-[11px] text-slate-400">{b.author} · {b.subject}</p>
                      </td>
                      <td className="py-2.5 px-3 font-mono-num text-[11px]">{b.shelfLocation} · {b.barcodeCode}</td>
                      <td className="py-2.5 px-3 text-right font-mono-num font-bold">{b.availableCopies}/{b.totalCopies}</td>
                      <td className="py-2.5 pl-3 text-right">
                        <button
                          onClick={() => setBarcodeBookId(b.id)}
                          className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold inline-flex items-center gap-1"
                        >
                          <QrCode className="w-3 h-3" /> Barcode
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </PortalCard>

          <PortalCard title="Issue Book & Add Title" className="lg:col-span-4 space-y-5 text-xs">
            <div className="space-y-2.5">
              <p className="font-bold flex items-center gap-1.5"><BookMarked className="w-3.5 h-3.5 text-[#2563EB]" /> Issue Book to Student</p>
              <select
                value={issueBookId}
                onChange={(e) => setIssueBookId(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                {filteredBooks.map((b) => (
                  <option key={b.id} value={b.id}>{b.title} ({b.availableCopies} avail)</option>
                ))}
              </select>
              <select
                value={issueStudentId}
                onChange={(e) => setIssueStudentId(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                {db.students.slice(0, 30).map((s) => (
                  <option key={s.id} value={s.id}>{s.name} ({s.studentCode})</option>
                ))}
              </select>
              <button
                disabled={!can('edit')}
                onClick={() => issueLibraryBook(issueBookId, issueStudentId, addDaysISO(14))}
                className="w-full h-9 rounded-lg bg-[#0B1739] text-white font-semibold"
              >
                Issue for 14 Days
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newBook.title.trim()) return;
                addLibraryBook({
                  ...newBook,
                  branchId: branchId === 'all' ? 'br-sonipat-main' : branchId,
                  availableCopies: Number(newBook.totalCopies),
                });
                setNewBook({ ...newBook, title: '', author: '', isbn: '' });
              }}
              className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2"
            >
              <p className="font-bold">Catalog New Reference Book</p>
              <input
                required
                placeholder="Book Title"
                value={newBook.title}
                onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <input
                required
                placeholder="Author"
                value={newBook.author}
                onChange={(e) => setNewBook({ ...newBook, author: e.target.value })}
                className="w-full h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <button type="submit" disabled={!can('create')} className="w-full h-8 rounded-lg bg-emerald-600 text-white font-semibold">
                Add Book to Library
              </button>
            </form>
          </PortalCard>
        </div>

        <PortalCard title="Active Circulation & Return Desk">
          <div className="space-y-2 text-xs">
            {db.libraryTransactions.map((tx) => {
              const bk = db.libraryBooks.find((b) => b.id === tx.bookId);
              const stu = db.students.find((s) => s.id === tx.studentId);
              return (
                <div key={tx.id} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold">{bk?.title || tx.bookId} → {stu?.name || tx.studentId}</p>
                    <p className="text-[11px] text-slate-400">
                      Issued {formatDateIN(tx.issueDate)} · Due {formatDateIN(tx.dueDate)} · Fine {formatINR(tx.fineInr)}
                    </p>
                  </div>
                  {tx.status !== 'Returned' ? (
                    <button
                      disabled={!can('edit')}
                      onClick={() => returnLibraryBook(tx.id)}
                      className="px-3 py-1 rounded bg-emerald-600 text-white font-semibold"
                    >
                      Mark Returned
                    </button>
                  ) : (
                    <span className="text-slate-400 font-semibold">Returned {formatDateIN(tx.returnDate)}</span>
                  )}
                </div>
              );
            })}
          </div>
        </PortalCard>

        {barcodeBook && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 text-center space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold">Printable Book Spine Label</span>
                <button onClick={() => setBarcodeBookId(null)}><X className="w-4 h-4" /></button>
              </div>
              <div className="p-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 space-y-1">
                <p className="text-xs font-bold">NEEV LIBRARY · {barcodeBook.shelfLocation}</p>
                <p className="text-xs">{barcodeBook.title}</p>
                <p className="font-mono-num text-lg font-extrabold tracking-widest py-2">{barcodeBook.barcodeCode}</p>
              </div>
              <button onClick={() => window.print()} className="w-full h-9 rounded-lg bg-[#0B1739] text-white text-xs font-semibold">
                Print Barcode Label
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==========================
  // FRONT OFFICE / RECEPTIONIST MODE
  // ==========================
  const isStrictReceptionist = user?.role === 'receptionist';
  const lookupResults = stuLookup.trim().length >= 2
    ? db.students.filter(
        (s) =>
          s.name.toLowerCase().includes(stuLookup.toLowerCase()) ||
          s.studentCode.toLowerCase().includes(stuLookup.toLowerCase())
      ).slice(0, 6)
    : [];

  return (
    <div className="space-y-6">
      <PortalPageHeader
        kicker="Reception & Campus Front Desk"
        title="Front Office, Visitors & Walk-In Enquiries"
        subtitle="Check in campus visitors, capture walk-in enquiries straight into Admissions CRM, and look up student batches with role-scoped privacy."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <PortalCard title="Log Visitor / Walk-In / Courier" className="lg:col-span-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!visForm.name.trim()) return;
              logVisitor({
                ...visForm,
                branchId: branchId === 'all' ? 'br-sonipat-main' : branchId,
                checkInTime: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
              });
              if (pushEnq && visForm.purpose === 'Walk-in Admission Enquiry') {
                submitEnquiry({
                  studentName: visForm.name,
                  parentName: visForm.name,
                  phone: visForm.phone,
                  email: 'walkin@neev.demo',
                  currentClass: 'Class 11',
                  interestedCourse: db.courses[0]?.title || 'Lakshya 2-Year IIT-JEE Program',
                  preferredTime: 'Walk-in Desk',
                  message: visForm.notes || 'Logged at Front Office',
                  source: 'Walk-in Sonipat',
                  marketingSource: 'Walk-in',
                  branchId: branchId === 'all' ? 'br-sonipat-main' : branchId,
                });
              }
              setVisForm({ ...visForm, name: '', phone: '', notes: '' });
            }}
            className="space-y-3 text-xs"
          >
            <div className="grid grid-cols-2 gap-2.5">
              <input
                required
                placeholder="Visitor / Student Name"
                value={visForm.name}
                onChange={(e) => setVisForm({ ...visForm, name: e.target.value })}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <input
                required
                placeholder="Phone Number"
                value={visForm.phone}
                onChange={(e) => setVisForm({ ...visForm, phone: e.target.value })}
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <select
              value={visForm.purpose}
              onChange={(e) => setVisForm({ ...visForm, purpose: e.target.value as VisitorRecord['purpose'] })}
              className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
              <option value="Walk-in Admission Enquiry">Walk-in Admission Enquiry</option>
              <option value="Parent Meeting">Parent Meeting</option>
              <option value="Vendor Delivery">Vendor Delivery</option>
              <option value="Courier / Document">Courier / Document</option>
              <option value="Interview">Interview</option>
            </select>
            {visForm.purpose === 'Walk-in Admission Enquiry' && (
              <label className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <input type="checkbox" checked={pushEnq} onChange={(e) => setPushEnq(e.target.checked)} />
                Also push walk-in lead into Counsellor Admission CRM
              </label>
            )}
            <button type="submit" disabled={!can('create')} className="w-full h-9 rounded-lg bg-[#0B1739] text-white font-semibold inline-flex items-center justify-center gap-1.5">
              <UserPlus className="w-3.5 h-3.5" /> Check In Visitor
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
            <p className="font-bold flex items-center gap-1.5">
              <Search className="w-3.5 h-3.5 text-[#2563EB]" /> Front Desk Student Lookup {isStrictReceptionist && '(Privacy Scoped)'}
            </p>
            <input
              value={stuLookup}
              onChange={(e) => setStuLookup(e.target.value)}
              placeholder="Search student name or code..."
              className="w-full h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            {lookupResults.map((s) => (
              <div key={s.id} className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 flex justify-between">
                <span>
                  <strong>{s.name}</strong> ({s.studentCode}) · {db.batches.find((b) => b.id === s.batchId)?.name}
                </span>
                <span className="text-slate-500">{isStrictReceptionist ? 'Fees/Marks Hidden' : `Att ${s.attendancePercent}%`}</span>
              </div>
            ))}
          </div>
        </PortalCard>

        <PortalCard title="Today's Campus Visitor & Courier Register" className="lg:col-span-7">
          <div className="space-y-2 text-xs">
            {db.visitors.map((v) => (
              <div key={v.id} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <ClipboardCheck className="w-3.5 h-3.5 text-[#2563EB]" />
                    {v.name} <span className="font-mono-num text-[11px] text-slate-400">({v.visitorCode})</span>
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {v.purpose} · Meet: {v.personToMeet} · In {v.checkInTime} {v.checkOutTime ? `· Out ${v.checkOutTime}` : ''}
                  </p>
                </div>
                {!v.checkOutTime ? (
                  <button
                    disabled={!can('edit')}
                    onClick={() => checkOutVisitor(v.id)}
                    className="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 font-semibold inline-flex items-center gap-1"
                  >
                    <LogOut className="w-3 h-3" /> Check Out
                  </button>
                ) : (
                  <span className="text-emerald-600 font-semibold">Checked Out</span>
                )}
              </div>
            ))}
          </div>
        </PortalCard>
      </div>
    </div>
  );
};
