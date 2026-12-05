import React from 'react';
import {
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Shield,
} from 'lucide-react';
import { ActivePage, BusinessSettings } from '../types/salon';
import { BrandLogo } from './BrandLogo';
import {
  buildWhatsAppBookingUrl,
  formatTelHref,
  isValidSafeUrl,
} from '../utils/bookingLogic';

interface ContactFooterSectionProps {
  settings: BusinessSettings;
  onNavigate: (page: ActivePage, sectionId?: string) => void;
}

export const ContactFooterSection: React.FC<ContactFooterSectionProps> = ({
  settings,
  onNavigate,
}) => {
  const genericWhatsAppPayload = {
    customerName: 'Guest',
    serviceLabel: 'Grooming Appointment',
    hairstyleName: 'Consultation',
    barberName: settings.jalalName,
    date: 'Upcoming',
    time: 'Preferred Slot',
    estimatedPricePkr: 1200,
  };

  const socialItems = [
    { label: 'Instagram', url: settings.instagramUrl },
    { label: 'Facebook', url: settings.facebookUrl },
    { label: 'TikTok', url: settings.tiktokUrl },
  ];

  return (
    <>
      {/* CONTACT & LOCATION SECTION */}
      <section id="contact" className="py-16 lg:py-24 bg-[#080808] border-b border-[#202020] scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs uppercase tracking-[0.2em] text-[#D4AF37]">
              Visit &amp; Contact Us
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F7F3E9] text-balance">
              Karachi Location &amp; Direct Desk
            </h2>
            <p className="text-sm text-[#F7F3E9]/75 leading-relaxed">
              Reach out directly to {settings.jalalName} or the Ali&apos;s Hair Saloon front desk via
              phone, WhatsApp, or follow our exact Google Maps pin.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left: Direct Contacts & Map Actions */}
            <div className="lg:col-span-7 bg-[#111111] border border-[#222222] p-6 sm:p-8 flex flex-col justify-between space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <p className="text-xs uppercase tracking-widest text-[#D4AF37]">Business Name</p>
                  <p className="font-display text-xl text-[#F7F3E9]">{settings.businessName}</p>
                  <p className="text-xs text-[#F7F3E9]/65">{settings.addressLabel}</p>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs uppercase tracking-widest text-[#D4AF37]">Contact Person</p>
                  <p className="font-display text-xl text-[#F7F3E9]">{settings.jalalName}</p>
                  <p className="text-xs text-[#F7F3E9]/65">{settings.jalalRole}</p>
                </div>

                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-widest text-[#F7F3E9]/55">
                    Jalal WhatsApp / Phone
                  </p>
                  <p className="font-mono tabular-nums text-base text-[#E7C66A]">
                    {settings.jalalWhatsapp}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-widest text-[#F7F3E9]/55">
                    Salon Contact
                  </p>
                  <p className="font-mono tabular-nums text-base text-[#E7C66A]">
                    {settings.salonWhatsapp}
                  </p>
                </div>
              </div>

              {/* Required Action Buttons */}
              <div className="pt-4 border-t border-[#222222] grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={isValidSafeUrl(settings.googleMapsUrl) ? settings.googleMapsUrl : '#contact'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-4 py-3 bg-[#D4AF37] hover:bg-[#E7C66A] text-[#080808] text-xs font-semibold tracking-widest uppercase inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MapPin className="w-4 h-4" aria-hidden="true" />
                  <span>Google Maps Location</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>

                <a
                  href={isValidSafeUrl(settings.googleMapsUrl) ? settings.googleMapsUrl : '#contact'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-4 py-3 border border-[#D4AF37]/50 hover:border-[#E7C66A] text-[#E7C66A] text-xs font-semibold tracking-widest uppercase inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Navigation className="w-4 h-4" aria-hidden="true" />
                  <span>Get Directions</span>
                </a>

                <a
                  href={formatTelHref(settings.jalalPhone)}
                  className="min-h-[44px] px-4 py-3 border border-[#2C2C2C] hover:border-[#D4AF37] text-[#F7F3E9] text-xs font-semibold tracking-widest uppercase inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                  <span>Call Jalal</span>
                </a>

                <a
                  href={formatTelHref(settings.salonPhone)}
                  className="min-h-[44px] px-4 py-3 border border-[#2C2C2C] hover:border-[#D4AF37] text-[#F7F3E9] text-xs font-semibold tracking-widest uppercase inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                  <span>Call Salon</span>
                </a>

                <a
                  href={buildWhatsAppBookingUrl(settings.jalalWhatsapp, genericWhatsAppPayload)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-4 py-3 bg-[#171717] border border-[#D4AF37]/40 hover:bg-[#D4AF37] hover:text-[#080808] text-[#E7C66A] text-xs font-semibold tracking-widest uppercase inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>WhatsApp Jalal</span>
                </a>

                <a
                  href={buildWhatsAppBookingUrl(settings.salonWhatsapp, genericWhatsAppPayload)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-4 py-3 bg-[#171717] border border-[#D4AF37]/40 hover:bg-[#D4AF37] hover:text-[#080808] text-[#E7C66A] text-xs font-semibold tracking-widest uppercase inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>WhatsApp Salon</span>
                </a>
              </div>

              {/* Social Media Links */}
              <div className="pt-4 border-t border-[#222222] flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs uppercase tracking-widest text-[#F7F3E9]/55">
                  Social Channels
                </span>
                <div className="flex flex-wrap items-center gap-4 text-xs">
                  {socialItems.map((social) =>
                    social.url && isValidSafeUrl(social.url) ? (
                      <a
                        key={social.label}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#E7C66A] hover:underline inline-flex items-center gap-1"
                      >
                        <span>{social.label}</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    ) : (
                      <span key={social.label} className="text-[#F7F3E9]/40">
                        {social.label} (Configurable in Admin)
                      </span>
                    ),
                  )}
                </div>
              </div>
            </div>

            {/* Right: Editable Opening Hours */}
            <div className="lg:col-span-5 bg-[#111111] border border-[#222222] p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-2 border-b border-[#222222] pb-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-widest text-[#D4AF37] inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Salon Hours</span>
                  </span>
                  <span className="text-[11px] text-[#F7F3E9]/50">Editable in Admin</span>
                </div>
                <h3 className="font-display text-2xl text-[#F7F3E9]">Opening Schedule</h3>
              </div>

              <dl className="divide-y divide-[#1D1D1D] text-sm">
                {settings.openingHours.map((entry) => (
                  <div key={entry.day} className="py-3 flex items-center justify-between gap-4">
                    <dt className="text-[#F7F3E9]/85 font-medium">{entry.day}</dt>
                    <dd
                      className={`font-mono tabular-nums text-xs ${
                        entry.isOpen ? 'text-[#E7C66A]' : 'text-[#F7F3E9]/45'
                      }`}
                    >
                      {entry.isOpen ? entry.hours : 'Closed'}
                    </dd>
                  </div>
                ))}
              </dl>

              <p className="text-xs text-[#F7F3E9]/55 leading-relaxed">
                Note: Sample timings are shown until finalized by salon management in the Admin
                Business Settings panel.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* LUXURY FOOTER */}
      <footer className="bg-[#060606] text-[#F7F3E9] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-8 border-b border-[#1E1E1E]">
            <div className="flex items-center gap-4">
              <BrandLogo
                alt="Ali's Hair Saloon circular gold emblem"
                sizeClassName="w-12 h-12 sm:w-14 sm:h-14"
                loading="lazy"
              />
              <div>
                <p className="font-display text-xl text-[#F7F3E9]">{settings.businessName}</p>
                <p className="text-xs tracking-[0.2em] uppercase text-[#D4AF37]">
                  {settings.tagline}
                </p>
              </div>
            </div>

            <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#F7F3E9]/75">
              <button
                type="button"
                onClick={() => onNavigate('home', 'hero')}
                className="hover:text-[#E7C66A] cursor-pointer"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => onNavigate('services', 'services')}
                className="hover:text-[#E7C66A] cursor-pointer"
              >
                Price Menu
              </button>
              <button
                type="button"
                onClick={() => onNavigate('hairstyles', 'hairstyles')}
                className="hover:text-[#E7C66A] cursor-pointer"
              >
                Hairstyles
              </button>
              <button
                type="button"
                onClick={() => onNavigate('gallery', 'gallery')}
                className="hover:text-[#E7C66A] cursor-pointer"
              >
                Gallery
              </button>
              <button
                type="button"
                onClick={() => onNavigate('booking', 'booking')}
                className="hover:text-[#E7C66A] cursor-pointer"
              >
                Book Appointment
              </button>
              <button
                type="button"
                onClick={() => onNavigate('contact', 'contact')}
                className="hover:text-[#E7C66A] cursor-pointer"
              >
                Contact
              </button>
            </nav>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#F7F3E9]/50">
            <p>
              &copy; {new Date().getFullYear()} {settings.businessName} · {settings.city}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('admin', 'admin')}
              className="inline-flex items-center gap-1.5 text-[#F7F3E9]/65 hover:text-[#E7C66A] transition-colors cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
              <span>Admin Dashboard</span>
            </button>
          </div>
        </div>
      </footer>
    </>
  );
};
