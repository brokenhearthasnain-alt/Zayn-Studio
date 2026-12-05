import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ActivePage } from '../types/salon';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  activePage: ActivePage;
  activeSection: string;
  onNavigate: (page: ActivePage, sectionId?: string) => void;
}

const NAV_ITEMS: Array<{ label: string; page: ActivePage; sectionId: string }> = [
  { label: 'Home', page: 'home', sectionId: 'hero' },
  { label: 'About', page: 'home', sectionId: 'about' },
  { label: 'Services', page: 'services', sectionId: 'services' },
  { label: 'Hairstyles', page: 'hairstyles', sectionId: 'hairstyles' },
  { label: 'Gallery', page: 'gallery', sectionId: 'gallery' },
  { label: 'Packages', page: 'services', sectionId: 'packages' },
  { label: 'Our Barber', page: 'home', sectionId: 'barber' },
  { label: 'Contact', page: 'contact', sectionId: 'contact' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activePage,
  activeSection,
  onNavigate,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (page: ActivePage, sectionId?: string) => {
    setMobileOpen(false);
    onNavigate(page, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#080808]/95 backdrop-blur-md border-b border-[#D4AF37]/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 lg:h-20 flex items-center justify-between gap-6">
        {/* Zone 1: Primary Circular Emblem + Brand Wordmark */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('home', 'hero');
          }}
          className="flex items-center gap-3 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
        >
          <BrandLogo
            alt="Ali's Hair Saloon circular black and gold emblem"
            sizeClassName="w-10 h-10 sm:w-11 sm:h-11 lg:w-12 lg:h-12"
          />
          <span className="font-display text-lg lg:text-xl font-semibold tracking-wide text-[#F7F3E9] whitespace-nowrap shrink-0">
            Ali&apos;s Hair Saloon
          </span>
        </a>

        {/* Zone 2: Single-Line Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden xl:flex items-center gap-6 text-[13px] font-medium tracking-wide text-[#F7F3E9]/80"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              (item.page === activePage &&
                (item.page !== 'home' || activeSection === item.sectionId)) ||
              (item.sectionId === 'packages' &&
                activePage === 'services' &&
                activeSection === 'packages');
            return (
              <a
                key={item.label}
                href={`#${item.sectionId}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.page, item.sectionId);
                }}
                className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                  isActive
                    ? 'text-[#E7C66A] border-[#D4AF37]'
                    : 'border-transparent hover:text-[#E7C66A] hover:border-[#D4AF37]/50'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Primary CTA + Mobile Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('booking', 'booking')}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 bg-[#D4AF37] hover:bg-[#E7C66A] text-[#080808] text-xs font-semibold tracking-widest uppercase transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7F3E9]"
          >
            Book Appointment
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="xl:hidden inline-flex items-center justify-center w-11 h-11 border border-[#D4AF37]/30 text-[#F7F3E9] hover:border-[#D4AF37] hover:text-[#E7C66A] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile & Tablet Drawer */}
      {mobileOpen && (
        <div className="xl:hidden bg-[#0E0E0E] border-b border-[#D4AF37]/25 px-4 py-4">
          <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-[#202020]">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.label}
                href={`#${item.sectionId}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.page, item.sectionId);
                }}
                className="min-h-[44px] flex items-center justify-between text-sm font-medium text-[#F7F3E9]/90 hover:text-[#E7C66A] py-2.5"
              >
                <span>{item.label}</span>
              </a>
            ))}
            <div className="pt-4 pb-2 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => handleLinkClick('booking', 'booking')}
                className="w-full min-h-[44px] px-5 py-3 bg-[#D4AF37] hover:bg-[#E7C66A] text-[#080808] text-xs font-semibold tracking-widest uppercase transition-colors cursor-pointer"
              >
                Book Appointment
              </button>
              <button
                type="button"
                onClick={() => handleLinkClick('admin', 'admin')}
                className="w-full min-h-[44px] px-5 py-2.5 border border-[#D4AF37]/30 text-[#E7C66A] text-xs font-medium tracking-widest uppercase hover:border-[#D4AF37] transition-colors cursor-pointer"
              >
                Admin Dashboard
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
