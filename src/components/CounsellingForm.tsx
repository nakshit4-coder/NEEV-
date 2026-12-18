import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Send } from 'lucide-react';
import { useStore } from '../contexts/StoreContext';

const schema = z.object({
  studentName: z.string().min(2, 'Enter student full name'),
  parentName: z.string().min(2, 'Enter parent/guardian name'),
  phone: z.string().regex(/^[0-9+\-\s]{10,15}$/, 'Enter a valid 10-digit mobile number'),
  email: z.string().email('Enter a valid email address'),
  currentClass: z.string().min(1, 'Select current class'),
  interestedCourse: z.string().min(1, 'Select interested course'),
  preferredTime: z.string().min(1, 'Select preferred counselling time'),
  message: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export const CounsellingForm: React.FC<{ defaultCourse?: string; compact?: boolean }> = ({
  defaultCourse,
  compact = false,
}) => {
  const { db, submitEnquiry, pushToast } = useStore();
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      currentClass: 'Class 11',
      interestedCourse: defaultCourse || db.courses[0]?.title || 'Sankalp IIT-JEE (Main & Advanced) 2-Year',
      preferredTime: 'Evening (4:00 PM – 6:30 PM)',
    },
  });

  const onSubmit = (data: FormValues) => {
    const enq = submitEnquiry({
      studentName: data.studentName,
      parentName: data.parentName,
      phone: data.phone,
      email: data.email,
      currentClass: data.currentClass,
      interestedCourse: data.interestedCourse,
      preferredTime: data.preferredTime,
      message: data.message || 'Requested academic counselling callback.',
      source: 'Website Counselling Form',
    });
    setSubmittedId(enq.id);
    pushToast('Counselling booked', 'Your enquiry is now live in the Admission CRM.');
    reset();
  };

  if (submittedId) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center space-y-3">
        <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
        <h3 className="font-display font-bold text-lg text-[#0B1739]">Counselling Request Confirmed</h3>
        <p className="text-sm text-slate-600">
          Reference <span className="font-mono-num font-semibold">{submittedId}</span> has been routed to our Admission Counsellor CRM in Sonipat. Switch to the Admission Counsellor demo portal to inspect this live lead!
        </p>
        <button
          type="button"
          onClick={() => setSubmittedId(null)}
          className="px-4 py-2 rounded-lg bg-[#0B1739] text-white text-xs font-semibold hover:bg-[#162961]"
        >
          Submit Another Enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className={`grid grid-cols-1 ${compact ? 'sm:grid-cols-2' : 'md:grid-cols-2'} gap-4`}>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Student Name *</label>
          <input
            {...register('studentName')}
            placeholder="e.g., Rohan Deswal"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
          {errors.studentName && <p className="text-xs text-red-600 mt-1">{errors.studentName.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Parent / Guardian Name *</label>
          <input
            {...register('parentName')}
            placeholder="e.g., Sandeep Deswal"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
          {errors.parentName && <p className="text-xs text-red-600 mt-1">{errors.parentName.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Number *</label>
          <input
            {...register('phone')}
            placeholder="+91 98120 XXXXX"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
          {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address *</label>
          <input
            {...register('email')}
            type="email"
            placeholder="parent@example.in"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />
          {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Current Class *</label>
          <select
            {...register('currentClass')}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            {['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12', '12th Pass / Dropper'].map((cls) => (
              <option key={cls} value={cls}>{cls}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Interested Course *</label>
          <select
            {...register('interestedCourse')}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            {db.courses.filter((c) => c.published).map((c) => (
              <option key={c.id} value={c.title}>{c.title}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Preferred Counselling Time *</label>
        <select
          {...register('preferredTime')}
          className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
        >
          <option value="Morning (10:00 AM – 1:00 PM)">Morning (10:00 AM – 1:00 PM)</option>
          <option value="Afternoon (1:30 PM – 4:00 PM)">Afternoon (1:30 PM – 4:00 PM)</option>
          <option value="Evening (4:00 PM – 6:30 PM)">Evening (4:00 PM – 6:30 PM)</option>
          <option value="Sunday Campus Visit (10:00 AM – 3:00 PM)">Sunday Campus Visit (10:00 AM – 3:00 PM)</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Message / Questions (Optional)</label>
        <textarea
          {...register('message')}
          rows={3}
          placeholder="Mention target exam, school name, or scholarship query..."
          className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#0B1739] hover:bg-[#15285c] text-white text-sm font-semibold transition-colors"
      >
        <Send className="w-4 h-4" />
        Book Free Academic Counselling
      </button>
    </form>
  );
};
