import React, { useMemo, useState } from 'react';
import { CalendarDays, Check, Clock, Search, Sparkles } from 'lucide-react';
import { ServiceCategory, ServiceItem } from '../types/salon';
import { formatPkr } from '../utils/bookingLogic';
import { GroomingVisualPlate } from './GroomingVisualPlate';
import { ResilientImage } from './ResilientImage';

interface ServicesMenuSectionProps {
  services: ServiceItem[];
  onBookService: (serviceId: string) => void;
  compactPreview?: boolean;
  onViewFullMenu?: () => void;
}

const CATEGORIES: Array<'All' | ServiceCategory> = [
  'All',
  ServiceCategory.HAIRCUTS,
  ServiceCategory.BEARD,
  ServiceCategory.GROOMING,
  ServiceCategory.COMBINED,
  ServiceCategory.PACKAGES,
];

export const ServicesMenuSection: React.FC<ServicesMenuSectionProps> = ({
  services,
  onBookService,
  compactPreview = false,
  onViewFullMenu,
}) => {
  const [activeCategory, setActiveCategory] = useState<'All' | ServiceCategory>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [showThreeDayDetails, setShowThreeDayDetails] = useState(false);

  const activeServices = useMemo(
    () => services.filter((s) => s.active).sort((a, b) => a.sortOrder - b.sortOrder),
    [services],
  );

  const featuredServices = useMemo(
    () => activeServices.filter((s) => s.isFeatured && !s.isPackage).slice(0, 6),
    [activeServices],
  );

  const packages = useMemo(
    () => activeServices.filter((s) => s.category === ServiceCategory.PACKAGES || s.isPackage),
    [activeServices],
  );

  const filteredServices = useMemo(() => {
    const base =
      compactPreview && activeCategory === 'All' && !searchTerm.trim()
        ? featuredServices
        : activeServices;

    return base.filter((service) => {
      const matchesCat = activeCategory === 'All' || service.category === activeCategory;
      const q = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !q ||
        service.name.toLowerCase().includes(q) ||
        service.description.toLowerCase().includes(q) ||
        service.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [activeServices, activeCategory, compactPreview, featuredServices, searchTerm]);

  return (
    <section id="services" className="py-16 lg:py-24 bg-[#080808] border-b border-[#202020] scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Header & Pricing Transparency Notice */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs uppercase tracking-[0.2em] text-[#D4AF37]">
              Karachi Service &amp; Price Menu
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F7F3E9] text-balance">
              Transparent Grooming Rates in PKR
            </h2>
            <p className="text-sm text-[#F7F3E9]/70 leading-relaxed">
              Clear menu pricing with zero hidden fees. Length-dependent treatments are clearly
              marked as starting prices prior to your session.
            </p>
          </div>

          {!compactPreview && (
            <div className="w-full lg:w-80 relative">
              <label htmlFor="service-search" className="sr-only">
                Search services
              </label>
              <Search
                className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="service-search"
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search haircut, beard, facial..."
                className="w-full min-h-[44px] bg-[#111111] border border-[#282828] focus:border-[#D4AF37] pl-10 pr-4 py-2.5 text-sm text-[#F7F3E9] placeholder:text-[#F7F3E9]/40 focus:outline-none"
              />
            </div>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Service categories"
          className="flex flex-wrap items-center gap-2 border-b border-[#202020] pb-4"
        >
          {CATEGORIES.map((category) => {
            const isSelected = activeCategory === category;
            return (
              <button
                key={category}
                role="tab"
                aria-selected={isSelected}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`min-h-[40px] px-4 py-2 text-xs font-medium tracking-wider uppercase transition-colors cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'bg-[#D4AF37] text-[#080808] font-semibold'
                    : 'bg-[#111111] text-[#F7F3E9]/75 border border-[#242424] hover:border-[#D4AF37]/50 hover:text-[#E7C66A]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Service Cards Grid */}
        {filteredServices.length === 0 ? (
          <div className="bg-[#111111] border border-[#202020] p-10 text-center space-y-3">
            <p className="font-display text-xl text-[#F7F3E9]">No matching services found</p>
            <p className="text-sm text-[#F7F3E9]/65">
              Try clearing your search filter or selecting a different grooming category.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('All');
                setSearchTerm('');
              }}
              className="px-5 py-2.5 border border-[#D4AF37]/50 text-[#E7C66A] text-xs font-semibold uppercase tracking-widest cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((service) => (
              <article
                key={service.id}
                className="bg-[#111111] border border-[#222222] hover:border-[#D4AF37]/45 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] overflow-hidden bg-[#0A0A0A] border-b border-[#202020]">
                    {service.imageUrl ? (
                      <ResilientImage
                        src={service.imageUrl}
                        alt={`${service.name} grooming service at Ali's Hair Saloon`}
                        className="w-full h-full object-cover object-top transition-transform duration-300 hover:scale-[1.03]"
                        fallbackLabel={service.name}
                      />
                    ) : (
                      <GroomingVisualPlate
                        id={service.id}
                        name={service.name}
                        subtitle={`${service.durationMinutes} min`}
                        variant="service"
                      />
                    )}
                  </div>

                  <div className="p-6 space-y-3">
                    <div className="flex items-center gap-2 text-xs text-[#D4AF37] uppercase tracking-widest">
                      <span>{service.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-[#F7F3E9]/65 normal-case tracking-normal">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        <span className="tabular-nums">{service.durationMinutes} min</span>
                      </span>
                    </div>

                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-xl font-medium text-[#F7F3E9]">
                        {service.name}
                      </h3>
                      <span className="font-mono tabular-nums text-base font-semibold text-[#E7C66A] whitespace-nowrap shrink-0">
                        {formatPkr(service.price, service.isStartingPrice)}
                      </span>
                    </div>

                    <p className="text-sm text-[#F7F3E9]/70 leading-relaxed">
                      {service.description}
                    </p>

                    {service.isStartingPrice && (
                      <p className="text-xs text-[#E7C66A]/85">
                        Starting rate — final quote confirmed upfront based on hair length &amp; density.
                      </p>
                    )}

                    {service.inclusions && service.inclusions.length > 0 && (
                      <ul className="pt-2 space-y-1.5 border-t border-[#202020] text-xs text-[#F7F3E9]/75">
                        {service.inclusions.map((inc) => (
                          <li key={inc} className="flex items-start gap-2">
                            <Check className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{inc}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2">
                  <button
                    type="button"
                    onClick={() => onBookService(service.id)}
                    className="w-full min-h-[42px] px-4 py-2.5 border border-[#D4AF37]/40 hover:bg-[#D4AF37] hover:text-[#080808] text-[#E7C66A] text-xs font-semibold tracking-widest uppercase transition-colors cursor-pointer"
                  >
                    Book {service.name}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {compactPreview && onViewFullMenu && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={onViewFullMenu}
              className="min-h-[46px] px-8 py-3 bg-[#111111] border border-[#D4AF37]/50 hover:bg-[#D4AF37] hover:text-[#080808] text-[#E7C66A] text-xs font-semibold tracking-widest uppercase transition-colors cursor-pointer"
            >
              View Complete {activeServices.length}-Service Price Menu
            </button>
          </div>
        )}

        {/* PREMIUM PACKAGES SECTION */}
        <div id="packages" className="pt-8 border-t border-[#202020] space-y-8 scroll-mt-24">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs uppercase tracking-[0.2em] text-[#D4AF37]">
              Curated Grooming Packages
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F7F3E9]">
              Signature &amp; Dulha Grooming Experiences
            </h3>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            {packages.map((pkg) => {
              const isThreeDay = pkg.packageVisits >= 3;
              return (
                <div
                  key={pkg.id}
                  className="bg-gradient-to-b from-[#141414] to-[#0D0D0D] border border-[#D4AF37]/40 flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    {pkg.imageUrl && (
                      <div className="aspect-[16/9] overflow-hidden bg-[#080808] border-b border-[#242424]">
                        <ResilientImage
                          src={pkg.imageUrl}
                          alt={`${pkg.name} — luxury men's grooming experience`}
                          className="w-full h-full object-cover object-top"
                          fallbackLabel={pkg.name}
                        />
                      </div>
                    )}

                    <div className="p-7 sm:p-8 space-y-4">
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-xs uppercase tracking-[0.2em] text-[#D4AF37] inline-flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{isThreeDay ? '3-Visit Wedding Package' : 'Complete Session'}</span>
                        </span>
                        <span className="font-mono tabular-nums text-2xl font-semibold text-[#E7C66A]">
                          {formatPkr(pkg.price)}
                        </span>
                      </div>

                      <h4 className="font-display text-2xl font-semibold text-[#F7F3E9]">
                        {pkg.name}
                      </h4>

                      <p className="text-sm text-[#F7F3E9]/75 leading-relaxed">{pkg.description}</p>

                      {pkg.inclusions && pkg.inclusions.length > 0 && (
                        <div className="pt-3 border-t border-[#242424] space-y-2.5">
                          <p className="text-xs uppercase tracking-widest text-[#F7F3E9]/55">
                            Included Services
                          </p>
                          <ul className="space-y-2 text-sm text-[#F7F3E9]/90">
                            {pkg.inclusions.map((item) => (
                              <li key={item} className="flex items-start gap-2.5">
                                <Check className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" aria-hidden="true" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {isThreeDay && showThreeDayDetails && (
                        <div className="bg-[#080808] border border-[#D4AF37]/25 p-4 text-xs text-[#F7F3E9]/80 space-y-1.5">
                          <p className="font-semibold text-[#E7C66A] uppercase tracking-wider">
                            3-Day Visit Schedule Structure
                          </p>
                          <p>
                            When booking this package, you will select your Day 1 appointment slot
                            plus your preferred Day 2 and Day 3 visit dates so the salon reserves
                            your complete Dulha timeline.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="px-7 sm:px-8 pb-7 sm:pb-8 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onBookService(pkg.id)}
                      className="min-h-[44px] px-6 py-3 bg-[#D4AF37] hover:bg-[#E7C66A] text-[#080808] text-xs font-semibold tracking-widest uppercase inline-flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <CalendarDays className="w-4 h-4" aria-hidden="true" />
                      <span>{isThreeDay ? 'Schedule 3-Day Package' : 'Book Signature Package'}</span>
                    </button>

                    {isThreeDay && (
                      <button
                        type="button"
                        onClick={() => setShowThreeDayDetails((prev) => !prev)}
                        className="min-h-[44px] px-4 py-3 border border-[#D4AF37]/30 hover:border-[#D4AF37] text-[#E7C66A] text-xs font-medium tracking-wider uppercase transition-colors cursor-pointer"
                      >
                        {showThreeDayDetails ? 'Hide Visit Guide' : 'View 3-Day Schedule Guide'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
