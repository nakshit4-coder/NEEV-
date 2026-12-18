import React from 'react';
import { Printer, X } from 'lucide-react';
import { PaymentTransaction, Student } from '../types';
import { formatDateIN, formatINR } from '../utils/format';
import { BrandMark } from './BrandMark';

interface Props {
  payment: PaymentTransaction | null;
  student?: Student;
  courseName?: string;
  onClose: () => void;
}

export const ReceiptModal: React.FC<Props> = ({ payment, student, courseName, onClose }) => {
  if (!payment) return null;

  return (
    <div className="fixed inset-0 z-[75] flex items-center justify-center bg-slate-950/60 p-4">
      <div className="w-full max-w-lg bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 bg-slate-50 border-b border-slate-200 no-print">
          <span className="text-sm font-semibold text-slate-700">Sample Fee Receipt Preview</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B1739] text-white text-xs font-semibold hover:bg-[#142659]"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>
            <button onClick={onClose} className="p-1.5 text-slate-500 hover:text-slate-800" aria-label="Close receipt">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-6 space-y-5 max-h-[85vh] overflow-y-auto">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <BrandMark variant="dark" size="sm" showTagline />
              <p className="text-xs text-slate-500 mt-2">
                1st Floor, Bharat Hospital Complex, Sector-14, Sonipat, Haryana – 131001
              </p>
              <p className="text-xs text-slate-500">+91 83548 57000 · +91 95996 63606</p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-semibold text-slate-500">DEMONSTRATION RECEIPT</p>
              <p className="text-sm font-bold font-mono-num text-[#0B1739] mt-0.5">{payment.receiptNumber}</p>
              <p className="text-xs text-slate-500 mt-0.5">Date: {formatDateIN(payment.date)}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <p className="text-slate-500">Student Name</p>
              <p className="font-semibold text-slate-900 mt-0.5">{student?.name || 'Student'}</p>
              <p className="text-slate-500 font-mono-num">{student?.studentCode}</p>
            </div>
            <div>
              <p className="text-slate-500">Program / Course</p>
              <p className="font-semibold text-slate-900 mt-0.5">{courseName || 'Classroom Coaching Program'}</p>
            </div>
            <div>
              <p className="text-slate-500">Payment Mode</p>
              <p className="font-semibold text-slate-900 mt-0.5">{payment.mode}</p>
            </div>
            <div>
              <p className="text-slate-500">Transaction Reference</p>
              <p className="font-mono-num text-slate-900 mt-0.5">{payment.referenceId}</p>
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left py-2.5 px-3 font-semibold text-slate-700">Particulars</th>
                  <th className="text-left py-2.5 px-3 font-semibold text-slate-700">Status</th>
                  <th className="text-right py-2.5 px-3 font-semibold text-slate-700">Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="py-3 px-3 font-medium text-slate-800">{payment.purpose} Payment</td>
                  <td className="py-3 px-3 text-emerald-700 font-semibold">{payment.status}</td>
                  <td className="py-3 px-3 text-right font-mono-num font-bold text-slate-900">{formatINR(payment.amount)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between pt-2 text-[11px] text-slate-500 border-t border-slate-200">
            <span>Recorded by: {payment.recordedBy}</span>
            <span>Computer-generated demo receipt</span>
          </div>
        </div>
      </div>
    </div>
  );
};
