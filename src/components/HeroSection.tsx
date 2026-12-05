import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, MapPin } from 'lucide-react';
import { BRAND_ASSETS, STUDIO_PHOTOS } from '../data/catalog';
import { ActivePage, BusinessSettings } from '../types/salon';

interface HeroSectionProps {
  settings: BusinessSettings;
  onNavigate: (page: ActivePage, sectionId?: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ settings, onNavigate }) => {
  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-[#080808] border-b border-[#202020] scroll-mt-24"
    >
      {/* Cinematic Luxury Barbershop Studio Backdrop with Measured Contrast Scrim */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <img
          src={STUDIO_PHOTOS.heroBarbershopCraft}
          alt=""
          loading="eager"
          className="w-full h-full object-cover object-center opacity-28"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#080808] via-[#080808]/92 to-[#080808]/75" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-[#080808]/60" />
      </div>

      {/* Subtle Champagne Gold Ambient Spotlights */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-12 w-[480px] h-[480px] rounded-full bg-[#D4AF37]/12 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-8 left-0 w-[340px] h-[340px] rounded-full bg-[#E7C66A]/6 blur-[110px]"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Editorial Headline & Primary Actions */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-center space-y-6"
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tracking-[0.22em] uppercase text-[#E7C66A]">
              <span className="whitespace-nowrap">{settings.city}</span>
              <span aria-hidden="true">·</span>
              <span className="whitespace-nowrap">Men&apos;s Grooming Studio</span>
            </div>

            <div className="space-y-3">
              <h1
                className="font-display font-semibold text-[#F7F3E9] leading-[1.06] tracking-tight text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.75rem)' }}
              >
                LOOK SMART.{' '}
                <span className="text-[#E7C66A] block sm:inline">FEEL CONFIDENT.</span>
              </h1>
              <p className="font-display text-xl sm:text-2xl text-[#E7C66A]/95 font-medium tracking-wide text-balance">
                Experience the Art of Premium Grooming.
              </p>
            </div>

            <p className="text-base sm:text-lg text-[#F7F3E9]/82 leading-relaxed max-w-xl">
              Precision haircuts, exceptional beard styling and professional grooming. Discover
              your signature look at Ali&apos;s Hair Saloon.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('booking', 'booking')}
                className="min-h-[46px] px-7 py-3.5 bg-[#D4AF37] hover:bg-[#E7C66A] text-[#080808] text-xs font-semibold tracking-widest uppercase inline-flex items-center gap-2.5 transition-colors duration-200 cursor-pointer whitespace-nowrap"
              >
                <span>BOOK APPOINTMENT</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('hairstyles', 'hairstyles')}
                className="min-h-[46px] px-7 py-3.5 bg-[#0C0C0C]/80 border border-[#D4AF37]/55 hover:border-[#E7C66A] hover:bg-[#141414] text-[#F7F3E9] hover:text-[#E7C66A] text-xs font-semibold tracking-widest uppercase transition-colors duration-200 cursor-pointer whitespace-nowrap"
              >
                EXPLORE HAIRSTYLES
              </button>
            </div>
          </motion.div>

          {/* Right Column: Official Wide Black & Gold Crest Showcase */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex items-stretch"
          >
            <div className="relative w-full bg-[#0A0A0A]/95 border border-[#D4AF37]/35 p-3 sm:p-5 flex items-center justify-center">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-4 rounded-full bg-[#D4AF37]/8 blur-3xl"
              />
              <div className="relative w-full aspect-[16/10] lg:h-full bg-[#070707] flex items-center justify-center overflow-hidden">
                <img
                  src={BRAND_ASSETS.heroCrest}
                  alt="Ali's Hair Saloon official gold crest artwork — Look Smart Feel Confident"
                  loading="eager"
                  className="w-full h-full object-contain object-center"
                />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width Editorial Strip Below Hero Split */}
        <div className="mt-12 pt-8 border-t border-[#242424] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#D4AF37]">Tailored Haircuts</p>
            <p className="mt-1 text-[#F7F3E9]/85">Skin Fades, Wolf Cuts &amp; Classic Silhouettes</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-[#D4AF37]">Beard &amp; Skin Care</p>
            <p className="mt-1 text-[#F7F3E9]/85">Precision Razor Lines &amp; Skin Fuel Facials</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-[#D4AF37]">Lead Hairdresser</p>
            <p className="mt-1 text-[#F7F3E9]/85">{settings.jalalName} &amp; Saloon Team</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-[#D4AF37]">Karachi Location</p>
            <a
              href={settings.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-1.5 text-[#F7F3E9]/85 hover:text-[#E7C66A] transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
              <span>Open Google Maps Pin</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
