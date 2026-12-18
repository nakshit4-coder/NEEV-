import React from 'react';
import { cn } from '../utils/format';

interface BrandMarkProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md';
  showTagline?: boolean;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ variant = 'dark', size = 'md', showTagline = false }) => {
  const isLightText = variant === 'light';
  return (
    <span className="inline-flex items-center gap-2 sm:gap-2.5 min-w-0 select-none">
      <svg
        width={size === 'sm' ? 28 : 32}
        height={size === 'sm' ? 28 : 32}
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="36"
          height="36"
          rx="8"
          fill={isLightText ? '#2563EB' : '#0B1739'}
        />
        <path
          d="M9 26V10H13.2L22.8 21.4V10H27V26H22.8L13.2 14.6V26H9Z"
          fill="#FFFFFF"
        />
        <rect x="9" y="27.5" width="18" height="2.2" rx="1.1" fill="#F5B942" />
      </svg>
      <span className="flex flex-col leading-none min-w-0">
        <span
          className={cn(
            'font-display font-extrabold tracking-tight truncate',
            size === 'sm' ? 'text-sm sm:text-base' : 'text-base sm:text-lg',
            isLightText ? 'text-white' : 'text-[#0B1739] dark:text-white'
          )}
        >
          NEEV{' '}
          <span className={cn('font-semibold opacity-85', showTagline ? 'inline' : 'hidden sm:inline')}>
            The Foundation
          </span>
        </span>
        {showTagline && (
          <span className={cn('text-[11px] font-medium mt-0.5 truncate', isLightText ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400')}>
            Strong Foundations. Extraordinary Futures.
          </span>
        )}
      </span>
    </span>
  );
};
