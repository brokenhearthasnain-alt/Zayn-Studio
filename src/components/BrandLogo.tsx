import React from 'react';
import { BRAND_ASSETS } from '../data/catalog';

interface BrandLogoProps {
  alt?: string;
  sizeClassName?: string;
  className?: string;
  glow?: boolean;
  loading?: 'eager' | 'lazy';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  alt = "Ali's Hair Saloon circular black and gold emblem",
  sizeClassName = 'w-11 h-11',
  className = '',
  glow = false,
  loading = 'eager',
}) => {
  return (
    <div
      data-brand-logo="true"
      style={{ borderRadius: '50%' }}
      className={`relative aspect-square rounded-full bg-[#080808] border border-[#D4AF37]/80 flex items-center justify-center overflow-hidden shrink-0 ${
        glow
          ? 'shadow-[0_0_24px_rgba(212,175,55,0.22)]'
          : 'shadow-[0_0_10px_rgba(212,175,55,0.14)]'
      } ${sizeClassName} ${className}`}
    >
      <img
        src={BRAND_ASSETS.emblemLogo}
        alt={alt}
        loading={loading}
        style={{ borderRadius: '50%', objectFit: 'contain' }}
        className="w-full h-full rounded-full object-contain object-center select-none pointer-events-none"
      />
    </div>
  );
};
