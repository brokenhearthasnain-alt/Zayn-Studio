import React, { useMemo, useState } from 'react';
import { Check, Scissors, Sparkles } from 'lucide-react';
import { ZAYN_2014_FEATURED } from '../data/catalog';
import { HairstyleCategory, HairstyleItem } from '../types/salon';
import { formatPkr } from '../utils/bookingLogic';
import { GroomingVisualPlate } from './GroomingVisualPlate';
import { ResilientImage } from './ResilientImage';

interface HairstylesSectionProps {
  hairstyles: HairstyleItem[];
  onBookStyle: (style: HairstyleItem) => void;
}

const FILTERS: HairstyleCategory[] = [
  HairstyleCategory.ALL,
  HairstyleCategory.FADE,
  HairstyleCategory.MODERN,
  HairstyleCategory.CLASSIC,
  HairstyleCategory.LONG,
  HairstyleCategory.SHORT,
  HairstyleCategory.CELEBRITY,
];

export const HairstylesSection: React.FC<HairstylesSectionProps> = ({
  hairstyles,
  onBookStyle,
}) => {
  const [selectedFilter, setSelectedFilter] = useState<HairstyleCategory>(HairstyleCategory.ALL);

  const sortedStyles = useMemo(
    () => [...hairstyles].sort((a, b) => a.sortOrder - b.sortOrder),
    [hairstyles],
  );

  const zaynBookingStyle = useMemo<HairstyleItem>(() => {
    const matched = sortedStyles.find(
      (s) => s.id === 'style-zayn-malik-inspired' || s.serviceId === ZAYN_2014_FEATURED.serviceId,
    );
    if (matched) return matched;
    return {
      id: 'style-zayn-malik-inspired',
      name: ZAYN_2014_FEATURED.styleName,
      category: HairstyleCategory.CELEBRITY,
      description: ZAYN_2014_FEATURED.description,
      hairType: ZAYN_2014_FEATURED.suitableHairTypes,
      suggestedPrice: ZAYN_2014_FEATURED.price,
      serviceId: ZAYN_2014_FEATURED.serviceId,
      imageUrl: ZAYN_2014_FEATURED.primaryPhotoUrl,
      imageAlt: ZAYN_2014_FEATURED.primaryPhotoAlt,
      isCelebrityInspired: true,
      attributionNote: ZAYN_2014_FEATURED.disclaimer,
      sortOrder: 2,
    };
  }, [sortedStyles]);

  const filteredStyles = useMemo(() => {
    if (selectedFilter === HairstyleCategory.ALL) return sortedStyles;
    return sortedStyles.filter(
      (s) => s.category === selectedFilter || s.secondaryCategories?.includes(selectedFilter),
    );
  }, [selectedFilter, sortedStyles]);

  return (
    <section
      id="hairstyles"
      className="py-16 lg:py-24 bg-[#0B0B0B] border-b border-[#202020] scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Header */}
        <div className="space-y-3 max-w-3xl">
          <p className="text-xs uppercase tracking-[0.2em] text-[#D4AF37]">
            Signature Hairstyle Catalogue
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F7F3E9] text-balance">
            FIND YOUR SIGNATURE STYLE
          </h2>
          <p className="text-sm sm:text-base text-[#F7F3E9]/75 leading-relaxed">
            Explore {sortedStyles.length} curated men&apos;s hairstyles tailored to your hair
            texture and face shape. Each style features its dedicated visual reference and instant
            booking link.
          </p>
        </div>

        {/* Dedicated ZAYN MALIK – 2014 ICONIC HAIRSTYLE Featured Section */}
        <div className="bg-[#111111] border border-[#D4AF37]/40 p-6 sm:p-8 lg:p-10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#222222] pb-5">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.2em] text-[#D4AF37] inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Featured Signature Inspiration</span>
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F7F3E9]">
                {ZAYN_2014_FEATURED.title}
              </h3>
            </div>
            <div className="flex items-baseline gap-2 shrink-0">
              <span className="text-xs uppercase tracking-widest text-[#F7F3E9]/60">
                Starting Price
              </span>
              <span className="font-mono tabular-nums text-xl font-semibold text-[#E7C66A]">
                {formatPkr(ZAYN_2014_FEATURED.price)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Dual Authentic 2014 Reference Portraits */}
            <div className="lg:col-span-5 grid grid-cols-12 gap-3">
              <div className="col-span-8 aspect-[3/4] overflow-hidden bg-[#080808] border border-[#D4AF37]/30">
                <ResilientImage
                  src={ZAYN_2014_FEATURED.primaryPhotoUrl}
                  alt={ZAYN_2014_FEATURED.primaryPhotoAlt}
                  className="w-full h-full object-cover object-top"
                  fallbackLabel={ZAYN_2014_FEATURED.title}
                />
              </div>
              <div className="col-span-4 flex flex-col justify-between gap-3">
                <div className="aspect-[3/4] overflow-hidden bg-[#080808] border border-[#242424]">
                  <ResilientImage
                    src={ZAYN_2014_FEATURED.profilePhotoUrl}
                    alt={ZAYN_2014_FEATURED.profilePhotoAlt}
                    className="w-full h-full object-cover object-top"
                    fallbackLabel="2014 Side Silhouette"
                  />
                </div>
                <div className="bg-[#0A0A0A] border border-[#242424] p-3 space-y-1">
                  <p className="text-[10px] uppercase tracking-widest text-[#D4AF37]">
                    2014 Profile
                  </p>
                  <p className="text-[11px] text-[#F7F3E9]/70 leading-snug">
                    Clean temple taper balanced with natural crown movement.
                  </p>
                </div>
              </div>
            </div>

            {/* Description, Haircut Details, Styling Suggestions & CTA */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <p className="text-sm sm:text-base text-[#F7F3E9]/85 leading-relaxed">
                  {ZAYN_2014_FEATURED.description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-1">
                  <div className="space-y-2.5">
                    <p className="text-xs uppercase tracking-[0.18em] text-[#D4AF37]">
                      Haircut Details
                    </p>
                    <ul className="space-y-2 text-xs text-[#F7F3E9]/75 leading-relaxed">
                      {ZAYN_2014_FEATURED.haircutDetails.map((detail) => (
                        <li key={detail} className="flex items-start gap-2">
                          <Check
                            className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2.5">
                    <p className="text-xs uppercase tracking-[0.18em] text-[#D4AF37]">
                      Styling Suggestions
                    </p>
                    <ul className="space-y-2 text-xs text-[#F7F3E9]/75 leading-relaxed">
                      {ZAYN_2014_FEATURED.stylingSuggestions.map((tip) => (
                        <li key={tip} className="flex items-start gap-2">
                          <Scissors
                            className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="bg-[#0A0A0A] border border-[#222222] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <span className="text-[#F7F3E9]/60 uppercase tracking-wider">
                    Suitable Hair Types
                  </span>
                  <span className="text-[#E7C66A] font-medium">
                    {ZAYN_2014_FEATURED.suitableHairTypes}
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-[#222222]">
                <p className="text-[11px] text-[#F7F3E9]/55 max-w-md leading-relaxed">
                  {ZAYN_2014_FEATURED.disclaimer}
                </p>
                <button
                  type="button"
                  onClick={() => onBookStyle(zaynBookingStyle)}
                  className="min-h-[44px] px-7 py-3 bg-[#D4AF37] hover:bg-[#E7C66A] text-[#080808] text-xs font-semibold tracking-widest uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Book This Style
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div
          role="tablist"
          aria-label="Filter hairstyles by category"
          className="flex flex-wrap items-center gap-2 border-b border-[#202020] pb-4"
        >
          {FILTERS.map((filter) => {
            const active = selectedFilter === filter;
            return (
              <button
                key={filter}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setSelectedFilter(filter)}
                className={`min-h-[40px] px-4 py-2 text-xs font-medium tracking-wider uppercase transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#D4AF37] text-[#080808] font-semibold'
                    : 'bg-[#111111] text-[#F7F3E9]/75 border border-[#242424] hover:border-[#D4AF37]/50 hover:text-[#E7C66A]'
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>

        {/* Complete 21-Style Catalogue Grid (Every Hairstyle Displays a Unique Photograph + Fallback) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredStyles.map((style) => (
            <article
              key={style.id}
              className="bg-[#111111] border border-[#222222] hover:border-[#D4AF37]/50 transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[3/4] overflow-hidden bg-[#080808] border-b border-[#202020]">
                  <ResilientImage
                    src={style.imageUrl}
                    alt={style.imageAlt}
                    className="w-full h-full object-cover object-top transition-transform duration-300 hover:scale-[1.03]"
                    fallbackLabel={style.name}
                    fallbackNode={
                      <GroomingVisualPlate
                        id={style.id}
                        name={style.name}
                        subtitle={style.category}
                        variant="hairstyle"
                      />
                    }
                  />
                </div>

                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="uppercase tracking-widest text-[#D4AF37]">
                        {style.category}
                      </span>
                      <span className="font-mono tabular-nums font-semibold text-[#E7C66A]">
                        {formatPkr(style.suggestedPrice)}
                      </span>
                    </div>

                    <h3 className="font-display text-xl font-medium text-[#F7F3E9]">
                      {style.name}
                    </h3>

                    <p className="text-xs text-[#F7F3E9]/70 leading-relaxed">
                      {style.description}
                    </p>

                    <div className="pt-1 flex items-start gap-1.5 text-xs text-[#F7F3E9]/60">
                      <Scissors
                        className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{style.hairType}</span>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-1">
                  <button
                    type="button"
                    onClick={() => onBookStyle(style)}
                    className="w-full min-h-[40px] px-4 py-2 border border-[#D4AF37]/45 hover:bg-[#D4AF37] hover:text-[#080808] text-[#E7C66A] text-xs font-semibold tracking-widest uppercase transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Book This Style
                  </button>
                </div>
              </article>
          ))}
        </div>
      </div>
    </section>
  );
};
