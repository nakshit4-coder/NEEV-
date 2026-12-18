import React, { useMemo, useState } from 'react';
import { Calendar, Plus, Users } from 'lucide-react';
import { PortalCard, PortalPageHeader, PortalStatCard } from '../../../components/portal/PortalUI';
import { useStore } from '../../../contexts/StoreContext';
import { TimetableSlot } from '../../../types';
import { formatDateIN } from '../../../utils/format';
import { ErpModuleProps } from '../erpTypes';

export const AcademicErpModule: React.FC<ErpModuleProps> = ({ academicSession, can }) => {
  const { db, updateLessonPlanProgress, addTimetableSlot, addBatch } = useStore();

  const [tab, setTab] = useState<'syllabus' | 'timetable' | 'batches' | 'holidays'>('syllabus');

  const [slotForm, setSlotForm] = useState<Omit<TimetableSlot, 'id'>>({
    batchId: db.batches[0]?.id || '',
    dayOfWeek: 'Sat',
    startTime: '16:00',
    endTime: '17:30',
    subjectName: 'Physics',
    facultyId: db.faculty[0]?.id || '',
    classroomId: db.classrooms[0]?.id || '',
    status: 'Scheduled',
  });

  const [batchForm, setBatchForm] = useState({
    name: '',
    code: '',
    courseId: db.courses[0]?.id || '',
    capacity: 40,
    leadFacultyId: db.faculty[0]?.id || '',
    classroomId: db.classrooms[0]?.id || '',
    schedule: 'Mon / Wed / Fri',
    timing: '04:00 PM – 07:00 PM',
  });

  const facultyLoad = useMemo(() => {
    return db.faculty.map((f) => ({
      ...f,
      weeklySlots: db.timetable.filter((t) => t.facultyId === f.id).length,
    }));
  }, [db.faculty, db.timetable]);

  const avgSyllabusCompletion = useMemo(() => {
    if (!db.lessonPlans.length) return 0;
    const total = db.lessonPlans.reduce((s, lp) => s + lp.plannedHours, 0);
    const done = db.lessonPlans.reduce((s, lp) => s + lp.completedHours, 0);
    return total ? Math.round((done / total) * 100) : 0;
  }, [db.lessonPlans]);

  return (
    <div className="space-y-6">
      <PortalPageHeader
        kicker={`Academic Operations · Session ${academicSession}`}
        title="Academic Management, Syllabus & Timetable"
        subtitle="Track chapter completion across batches, conflict-checked classroom scheduling, faculty workload, and academic holidays."
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <PortalStatCard label="Active Batches" value={db.batches.length} tone="blue" />
        <PortalStatCard label="Syllabus Completion" value={`${avgSyllabusCompletion}%`} tone="emerald" />
        <PortalStatCard label="Timetable Slots / Wk" value={db.timetable.length} />
        <PortalStatCard label="Open Student Doubts" value={db.doubts.filter((d) => d.status !== 'Resolved').length} tone="amber" />
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3 text-xs">
        {(
          [
            { id: 'syllabus', label: 'Syllabus & Lesson Plans' },
            { id: 'timetable', label: 'Conflict-Safe Timetable' },
            { id: 'batches', label: 'Batches & Faculty Load' },
            { id: 'holidays', label: 'Holidays & PTM Queue' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`px-3.5 py-2 rounded-lg font-semibold ${
              tab === item.id ? 'bg-[#0B1739] text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'syllabus' && (
        <PortalCard title="Course Lesson Plans & Syllabus Tracking" subtitle="Update completed lecture hours live">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2 pr-3">Course & Subject</th>
                  <th className="py-2 px-3">Chapter</th>
                  <th className="py-2 px-3">Lead Faculty</th>
                  <th className="py-2 px-3 text-right">Progress</th>
                  <th className="py-2 px-3">Status</th>
                  <th className="py-2 pl-3 text-right">Log Hours</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {db.lessonPlans.map((lp) => {
                  const pct = Math.min(100, Math.round((lp.completedHours / Math.max(1, lp.plannedHours)) * 100));
                  const course = db.courses.find((c) => c.id === lp.courseId);
                  const fac = db.faculty.find((f) => f.id === lp.facultyId);
                  return (
                    <tr key={lp.id}>
                      <td className="py-2.5 pr-3">
                        <p className="font-semibold text-slate-900 dark:text-white">{course?.shortCode || lp.courseId}</p>
                        <p className="text-[11px] text-slate-500">{lp.subjectName}</p>
                      </td>
                      <td className="py-2.5 px-3 font-medium">{lp.chapter}</td>
                      <td className="py-2.5 px-3 text-slate-500">{fac?.name || lp.facultyId}</td>
                      <td className="py-2.5 px-3 text-right font-mono-num">
                        {lp.completedHours}/{lp.plannedHours}h ({pct}%)
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-[#2563EB]">{lp.status}</td>
                      <td className="py-2.5 pl-3 text-right">
                        {can('edit') && (
                          <button
                            onClick={() => updateLessonPlanProgress(lp.id, Math.min(lp.plannedHours, lp.completedHours + 2))}
                            className="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 font-semibold"
                          >
                            +2 hrs
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </PortalCard>
      )}

      {tab === 'timetable' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <PortalCard title="Master Classroom Timetable" className="lg:col-span-8">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2 pr-3">Day & Time</th>
                    <th className="py-2 px-3">Batch</th>
                    <th className="py-2 px-3">Subject</th>
                    <th className="py-2 px-3">Faculty</th>
                    <th className="py-2 pl-3">Room</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {db.timetable.slice(0, 20).map((slot) => (
                    <tr key={slot.id}>
                      <td className="py-2 pr-3 font-mono-num">
                        {slot.dayOfWeek} · {slot.startTime}–{slot.endTime}
                      </td>
                      <td className="py-2 px-3 font-medium">
                        {db.batches.find((b) => b.id === slot.batchId)?.name || slot.batchId}
                      </td>
                      <td className="py-2 px-3">{slot.subjectName}</td>
                      <td className="py-2 px-3 text-slate-500">
                        {db.faculty.find((f) => f.id === slot.facultyId)?.name || slot.facultyId}
                      </td>
                      <td className="py-2 pl-3 text-slate-500">
                        {db.classrooms.find((r) => r.id === slot.classroomId)?.name || slot.classroomId}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </PortalCard>

          <PortalCard title="Schedule Slot (Conflict Guarded)" className="lg:col-span-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addTimetableSlot(slotForm);
              }}
              className="space-y-3 text-xs"
            >
              <select
                value={slotForm.batchId}
                onChange={(e) => setSlotForm({ ...slotForm, batchId: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                {db.batches.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={slotForm.dayOfWeek}
                  onChange={(e) => setSlotForm({ ...slotForm, dayOfWeek: e.target.value as TimetableSlot['dayOfWeek'] })}
                  className="h-9 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  {(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const).map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <input
                  value={slotForm.startTime}
                  onChange={(e) => setSlotForm({ ...slotForm, startTime: e.target.value })}
                  className="h-9 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num"
                />
                <input
                  value={slotForm.endTime}
                  onChange={(e) => setSlotForm({ ...slotForm, endTime: e.target.value })}
                  className="h-9 px-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono-num"
                />
              </div>
              <select
                value={slotForm.facultyId}
                onChange={(e) => setSlotForm({ ...slotForm, facultyId: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                {db.faculty.map((f) => (
                  <option key={f.id} value={f.id}>{f.name} ({f.subject})</option>
                ))}
              </select>
              <select
                value={slotForm.classroomId}
                onChange={(e) => setSlotForm({ ...slotForm, classroomId: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                {db.classrooms.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} (Cap {c.capacity})</option>
                ))}
              </select>
              <button
                type="submit"
                disabled={!can('create')}
                className="w-full h-9 rounded-lg bg-[#0B1739] text-white font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> Add Class Slot
              </button>
            </form>
          </PortalCard>
        </div>
      )}

      {tab === 'batches' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <PortalCard title="Faculty Weekly Utilization" className="lg:col-span-6">
            <div className="space-y-2.5 text-xs">
              {facultyLoad.map((f) => (
                <div key={f.id} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{f.name}</p>
                    <p className="text-[11px] text-slate-500">{f.subject} · {f.employmentStatus}</p>
                  </div>
                  <div className="text-right font-mono-num">
                    <p className="font-bold text-[#0B1739] dark:text-white">{f.weeklySlots} slots/wk</p>
                    <p className="text-[11px] text-slate-400">Att: {f.attendancePercent}%</p>
                  </div>
                </div>
              ))}
            </div>
          </PortalCard>

          <PortalCard title="Create New Academic Batch" className="lg:col-span-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!batchForm.name.trim()) return;
                addBatch({
                  ...batchForm,
                  academicSession,
                  status: 'Active',
                });
                setBatchForm({ ...batchForm, name: '', code: '' });
              }}
              className="space-y-3 text-xs"
            >
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  required
                  placeholder="Batch Name (e.g. Sankalp Morning B)"
                  value={batchForm.name}
                  onChange={(e) => setBatchForm({ ...batchForm, name: e.target.value })}
                  className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
                <input
                  required
                  placeholder="Code (e.g. SNK-26-B)"
                  value={batchForm.code}
                  onChange={(e) => setBatchForm({ ...batchForm, code: e.target.value })}
                  className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={batchForm.courseId}
                  onChange={(e) => setBatchForm({ ...batchForm, courseId: e.target.value })}
                  className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  {db.courses.map((c) => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
                <input
                  type="number"
                  placeholder="Capacity"
                  value={batchForm.capacity}
                  onChange={(e) => setBatchForm({ ...batchForm, capacity: Number(e.target.value) })}
                  className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <button
                type="submit"
                disabled={!can('create')}
                className="h-9 px-4 rounded-lg bg-[#0B1739] text-white font-semibold"
              >
                Create Batch
              </button>
            </form>
          </PortalCard>
        </div>
      )}

      {tab === 'holidays' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <PortalCard title="Institute Holiday Calendar">
            <div className="space-y-2 text-xs">
              {db.holidays.map((h) => (
                <div key={h.id} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <span className="flex items-center gap-2 font-semibold">
                    <Calendar className="w-3.5 h-3.5 text-[#2563EB]" /> {h.title}
                  </span>
                  <span className="font-mono-num text-slate-500">
                    {formatDateIN(h.date)} · {h.type}
                  </span>
                </div>
              ))}
            </div>
          </PortalCard>

          <PortalCard title="Scheduled Parent-Teacher Meetings">
            <div className="space-y-2 text-xs">
              {db.ptmRequests.map((ptm) => (
                <div key={ptm.id} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <div>
                    <p className="font-semibold flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-emerald-600" />
                      {db.students.find((s) => s.id === ptm.studentId)?.name || ptm.studentId}
                    </p>
                    <p className="text-[11px] text-slate-500">{ptm.topic}</p>
                  </div>
                  <span className="font-mono-num text-slate-500">
                    {formatDateIN(ptm.requestedDate)} · {ptm.status}
                  </span>
                </div>
              ))}
            </div>
          </PortalCard>
        </div>
      )}
    </div>
  );
};
