import React from 'react';
import { cn } from '../../utils/format';

export const PortalPageHeader: React.FC<{
  kicker?: string;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}> = ({ kicker, title, subtitle, actions }) => (
  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800 min-w-0 max-w-full">
    <div className="min-w-0">
      {kicker && (
        <p className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 mb-1">{kicker}</p>
      )}
      <h1 className="font-display font-bold text-2xl text-[#0B1739] dark:text-white tracking-tight">
        {title}
      </h1>
      {subtitle && (
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">{subtitle}</p>
      )}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
  </div>
);

export const PortalStatCard: React.FC<{
  label: string;
  value: string | number;
  sub?: string;
  tone?: 'default' | 'blue' | 'emerald' | 'amber' | 'rose';
  action?: React.ReactNode;
  className?: string;
}> = ({ label, value, sub, tone = 'default', action, className }) => {
  const toneClass =
    tone === 'blue'
      ? 'text-[#2563EB] dark:text-blue-400'
      : tone === 'emerald'
      ? 'text-emerald-600 dark:text-emerald-400'
      : tone === 'amber'
      ? 'text-amber-600 dark:text-amber-400'
      : tone === 'rose'
      ? 'text-rose-600 dark:text-rose-400'
      : 'text-[#0B1739] dark:text-white';

  return (
    <div
      className={cn(
        'rounded-xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 flex flex-col justify-between min-w-0 max-w-full',
        className
      )}
    >
      <div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
        <p className={cn('font-mono-num font-bold text-2xl mt-1.5 tracking-tight', toneClass)}>
          {value}
        </p>
      </div>
      {(sub || action) && (
        <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          {sub && <span className="truncate">{sub}</span>}
          {action}
        </div>
      )}
    </div>
  );
};

export const PortalCard: React.FC<{
  title?: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}> = ({ title, subtitle, rightSlot, children, className }) => (
  <section
    className={cn(
      'rounded-xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-4 sm:p-6 min-w-0 max-w-full',
      className
    )}
  >
    {(title || rightSlot) && (
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          {title && (
            <h2 className="font-display font-bold text-base sm:text-lg text-[#0B1739] dark:text-white">
              {title}
            </h2>
          )}
          {subtitle && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>
          )}
        </div>
        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
    )}
    {children}
  </section>
);
