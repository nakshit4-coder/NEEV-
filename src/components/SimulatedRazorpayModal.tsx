import React, { useState } from 'react';
import { CreditCard, ShieldCheck, X, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { formatINR } from '../utils/format';
import { PaymentTransaction } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  amount: number;
  studentName: string;
  onComplete: (resultStatus: 'Success' | 'Pending' | 'Failed', mode: PaymentTransaction['mode']) => void;
}

export const SimulatedRazorpayModal: React.FC<Props> = ({
  isOpen,
  onClose,
  title,
  amount,
  studentName,
  onComplete,
}) => {
  const [mode, setMode] = useState<PaymentTransaction['mode']>('UPI');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        <div className="bg-[#0B1739] px-5 py-4 flex items-center justify-between text-white">
          <div className="flex items-center gap-2.5">
            <CreditCard className="w-5 h-5 text-[#F5B942]" />
            <div>
              <p className="text-sm font-bold">NEEV Fee Checkout (Simulated)</p>
              <p className="text-xs text-slate-300">Razorpay-Ready Demo Architecture · No real money charged</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-300 hover:text-white p-1" aria-label="Close payment modal">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{studentName}</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">{title}</p>
            </div>
            <p className="text-xl font-bold font-mono-num text-[#0B1739] dark:text-[#F5B942]">{formatINR(amount)}</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
              Select Demo Payment Method
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['UPI', 'Card (Simulated)', 'NetBanking (Simulated)'] as PaymentTransaction['mode'][]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`px-2.5 py-2 rounded-lg text-xs font-medium border transition-colors ${
                    mode === m
                      ? 'border-[#2563EB] bg-[#2563EB]/10 text-[#2563EB] dark:text-blue-400'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {m.replace(' (Simulated)', '')}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 p-3 text-xs text-amber-900 dark:text-amber-200">
            Demo Checkout: Never enter real card or UPI PIN details. Choose a simulated outcome below to test receipt generation and ledger updates.
          </div>

          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={() => {
                onComplete('Success', mode);
                onClose();
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              Simulate Payment Success
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onComplete('Pending', mode);
                  onClose();
                }}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-300 text-xs font-semibold hover:bg-amber-50 dark:hover:bg-amber-950/30"
              >
                <Clock className="w-3.5 h-3.5" />
                Simulate Pending
              </button>
              <button
                type="button"
                onClick={() => {
                  onComplete('Failed', mode);
                  onClose();
                }}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-red-300 dark:border-red-800 text-red-700 dark:text-red-400 text-xs font-semibold hover:bg-red-50 dark:hover:bg-red-950/30"
              >
                <XCircle className="w-3.5 h-3.5" />
                Simulate Failure
              </button>
            </div>
          </div>

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 pt-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Production flow uses server-side Razorpay Orders & HMAC Webhook Verification</span>
          </div>
        </div>
      </div>
    </div>
  );
};
