import React, { useState } from 'react';
import { GraduationCap } from 'lucide-react';
import { cn } from '../utils/format';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({ src, alt, className, fallbackTitle }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={cn(
          'flex flex-col items-center justify-center bg-gradient-to-br from-[#0B1739] via-[#172857] to-[#2563EB] text-white p-6 text-center',
          className
        )}
      >
        <GraduationCap className="w-8 h-8 text-[#F5B942] mb-2" />
        <p className="text-sm font-semibold">{fallbackTitle || alt}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
