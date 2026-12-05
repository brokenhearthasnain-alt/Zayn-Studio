import React, { useState } from 'react';
import { Scissors } from 'lucide-react';
import { isValidSafeImageSrc } from '../utils/bookingLogic';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  fallbackLabel?: string;
  fallbackNode?: React.ReactNode;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  loading = 'lazy',
  fallbackLabel,
  fallbackNode,
}) => {
  const [failed, setFailed] = useState(false);
  const safe = isValidSafeImageSrc(src);

  if (!safe || failed) {
    if (fallbackNode) {
      return <>{fallbackNode}</>;
    }
    return (
      <div
        className={`bg-gradient-to-br from-[#161616] via-[#111111] to-[#080808] border border-[#D4AF37]/20 flex flex-col items-center justify-center p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="w-12 h-12 rounded-full border border-[#D4AF37]/40 flex items-center justify-center mb-3 text-[#D4AF37]">
          <Scissors className="w-5 h-5" aria-hidden="true" />
        </div>
        <span className="font-display text-sm text-[#E7C66A] tracking-wide">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
