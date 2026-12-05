import React from 'react';
import { ExternalLink, MapPin, MessageCircle, Phone, Scissors, User } from 'lucide-react';
import { ActivePage, BarberProfile, BusinessSettings } from '../types/salon';
import { BRAND_ASSETS } from '../data/catalog';
import { formatTelHref, isValidSafeImageSrc } from '../utils/bookingLogic';
import { ResilientImage } from './ResilientImage';

interface AboutBarberSectionProps {
  barbers: BarberProfile[];
  settings: BusinessSettings;
  onBookWithBarber: (barberId: string) => void;
  onNavigate: (page: ActivePage, sectionId?: string) => void;
}

const PILLARS = [
  'Professional haircutting tailored to face structure',
  'Personalized grooming consultation before every session',
  'Modern hairstyles, fades, and textured cuts',
  'Precision beard styling and clean razor detailing',
  'Dedicated focus on customer satisfaction',
  'Consistent, attentive professional service',
];

export const AboutBarberSection: React.FC<AboutBarberSectionProps> = ({
  barbers,
  settings,
  onBookWithBarber,
  onNavigate,
}) => {
  const jalal = barbers.find((b) => b.id === 'jalal-soomro') || barbers[0];
  const otherBarbers = barbers.filter((b) => b.id !== jalal?.id);

  return (
    <>
      {/* ABOUT US SECTION */}
      <section id="about" className="py-16 lg:py-24 bg-[#0B0B0B] border-b border-[#202020] scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            {/* Official Ali's Hair Saloon Logo Showcase (Original Uncropped Proportions, Ambient Gold Lighting) */}
            <div className="lg:col-span-5 flex items-stretch">
              <div className="relative w-full bg-[#090909] border border-[#D4AF37]/35 p-6 sm:p-8 flex flex-col items-center justify-between overflow-hidden">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-radial from-[#D4AF37]/16 via-transparent to-transparent opacity-85"
                />
                <div className="relative z-10 w-full aspect-square bg-[#060606] border border-[#D4AF37]/25 p-3 flex items-center justify-center">
                  <img
                    src={BRAND_ASSETS.emblemLogo}
                    alt="Official Ali's Hair Saloon black and gold circular emblem logo"
                    loading="lazy"
                    className="w-full h-full object-contain"
                  />
                </div>
                <p className="relative z-10 pt-5 px-1 text-xs text-[#E7C66A]/80 tracking-widest uppercase text-center">
                  Official Brand Crest · Ali&apos;s Hair Saloon, Karachi
                </p>
              </div>
            </div>

            {/* Brand Story & Craftsmanship */}
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <div className="space-y-3">
                <p className="text-xs uppercase tracking-[0.2em] text-[#D4AF37]">
                  About Ali&apos;s Hair Saloon
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F7F3E9] text-balance">
                  Precision Men&apos;s Grooming in Karachi
                </h2>
              </div>

              <p className="text-base text-[#F7F3E9]/80 leading-relaxed">
                Ali&apos;s Hair Saloon is a dedicated men&apos;s grooming destination in Karachi
                built around a simple standard: when your hair and beard are crafted with care,
                you step out looking sharp and feeling confident.
              </p>

              <p className="text-sm text-[#F7F3E9]/70 leading-relaxed">
                Whether you prefer a classic gentleman&apos;s cut, a seamless skin fade, a layered
                wolf cut, or complete Dulha wedding preparation, every appointment begins with an
                attentive consultation and unhurried workmanship.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3.5 pt-2 border-t border-[#202020]">
                {PILLARS.map((point) => (
                  <div key={point} className="flex items-start gap-2.5 text-sm text-[#F7F3E9]/85">
                    <Scissors className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex flex-wrap gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('hairstyles', 'hairstyles')}
                  className="min-h-[44px] px-6 py-2.5 border border-[#D4AF37]/50 hover:border-[#E7C66A] text-[#E7C66A] text-xs font-semibold tracking-widest uppercase transition-colors cursor-pointer"
                >
                  Browse 21 Signature Styles
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* OUR BARBER SECTION */}
      <section id="barber" className="py-16 lg:py-24 bg-[#080808] border-b border-[#202020] scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3 mb-12">
            <p className="text-xs uppercase tracking-[0.2em] text-[#D4AF37]">Our Barber</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F7F3E9] text-balance">
              Dedicated Craftsmanship Behind the Chair
            </h2>
          </div>

          {jalal && (
            <div className="bg-[#111111] border border-[#D4AF37]/30 grid grid-cols-1 lg:grid-cols-12 items-stretch">
              {/* Barber Photo or Replaceable Portrait Frame */}
              <div className="lg:col-span-5 bg-[#0C0C0C] border-b lg:border-b-0 lg:border-r border-[#202020] flex flex-col items-center justify-center p-8 min-h-[320px]">
                {jalal.photoUrl && isValidSafeImageSrc(jalal.photoUrl) ? (
                  <ResilientImage
                    src={jalal.photoUrl}
                    alt={`${jalal.name} — ${jalal.role}`}
                    className="w-full max-w-xs aspect-[4/5] object-cover border border-[#D4AF37]/30"
                    fallbackLabel={jalal.name}
                  />
                ) : (
                  <div className="w-full max-w-xs aspect-[4/5] border border-dashed border-[#D4AF37]/40 bg-gradient-to-b from-[#161616] to-[#0B0B0B] flex flex-col items-center justify-center p-6 text-center space-y-4">
                    <div className="w-20 h-20 rounded-full border border-[#D4AF37]/50 flex items-center justify-center text-[#D4AF37]">
                      <User className="w-9 h-9" aria-hidden="true" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-display text-lg text-[#F7F3E9]">{jalal.name}</p>
                      <p className="text-xs uppercase tracking-widest text-[#D4AF37]">{jalal.role}</p>
                    </div>
                    <p className="text-xs text-[#F7F3E9]/55 leading-relaxed">
                      Barber portrait slot ready — upload an actual photograph anytime from the Admin Dashboard.
                    </p>
                  </div>
                )}
              </div>

              {/* Barber Details & Direct Booking Actions */}
              <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center space-y-6">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#D4AF37]">
                    {jalal.role}
                  </p>
                  <h3 className="mt-2 font-display text-3xl font-semibold text-[#F7F3E9]">
                    {jalal.name}
                  </h3>
                </div>

                <p className="text-base text-[#F7F3E9]/85 leading-relaxed max-w-xl">
                  {jalal.bio}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#202020] text-sm">
                  <div>
                    <span className="text-xs uppercase tracking-widest text-[#F7F3E9]/55 block">
                      Direct WhatsApp / Phone
                    </span>
                    <span className="mt-1 font-mono tabular-nums text-[#E7C66A] block">
                      {jalal.whatsapp}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs uppercase tracking-widest text-[#F7F3E9]/55 block">
                      Availability
                    </span>
                    <span className="mt-1 text-[#F7F3E9]/85 block">
                      {jalal.available ? 'Accepting Appointments' : 'Currently Unavailable'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => onBookWithBarber(jalal.id)}
                    className="min-h-[44px] px-6 py-3 bg-[#D4AF37] hover:bg-[#E7C66A] text-[#080808] text-xs font-semibold tracking-widest uppercase transition-colors cursor-pointer"
                  >
                    Book with Jalal
                  </button>

                  <a
                    href={`https://wa.me/92${jalal.whatsapp.replace(/\D/g, '').replace(/^0/, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] px-5 py-3 border border-[#D4AF37]/40 hover:border-[#E7C66A] text-[#E7C66A] text-xs font-semibold tracking-widest uppercase inline-flex items-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>WhatsApp Jalal</span>
                  </a>

                  <a
                    href={formatTelHref(jalal.phone)}
                    className="min-h-[44px] px-5 py-3 border border-[#2A2A2A] hover:border-[#D4AF37]/50 text-[#F7F3E9]/85 hover:text-[#E7C66A] text-xs font-semibold tracking-widest uppercase inline-flex items-center gap-2 transition-colors"
                  >
                    <Phone className="w-4 h-4" aria-hidden="true" />
                    <span>Call Jalal</span>
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* Additional Barbers / Saloon Team */}
          {otherBarbers.length > 0 && (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              {otherBarbers.map((barber) => (
                <div
                  key={barber.id}
                  className="bg-[#111111] border border-[#202020] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <p className="text-xs uppercase tracking-widest text-[#D4AF37]">{barber.role}</p>
                    <h4 className="font-display text-xl text-[#F7F3E9]">{barber.name}</h4>
                    <p className="text-sm text-[#F7F3E9]/70">{barber.bio}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onBookWithBarber(barber.id)}
                    className="min-h-[42px] px-5 py-2.5 border border-[#D4AF37]/40 hover:border-[#E7C66A] text-[#E7C66A] text-xs font-semibold tracking-widest uppercase whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                  >
                    Select Barber
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* AUTHENTIC CLIENT REVIEWS & GOOGLE MAPS INTEGRATION */}
      <section className="py-14 bg-[#0B0B0B] border-b border-[#202020]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#111111] border border-[#D4AF37]/25 p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs uppercase tracking-[0.2em] text-[#D4AF37]">
                Verified Google Reviews
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F7F3E9] text-balance">
                Authentic Client Feedback on Google Maps
              </h2>
              <p className="text-sm text-[#F7F3E9]/75 leading-relaxed">
                We believe in complete transparency and never display fabricated testimonials or
                synthetic ratings. Read genuine customer experiences or share your own feedback
                directly on our official Google Maps listing.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 shrink-0">
              <a
                href={settings.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-6 py-3 bg-[#D4AF37] hover:bg-[#E7C66A] text-[#080808] text-xs font-semibold tracking-widest uppercase inline-flex items-center gap-2 transition-colors"
              >
                <MapPin className="w-4 h-4" aria-hidden="true" />
                <span>View Google Reviews</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
