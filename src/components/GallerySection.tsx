import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { GalleryCategory, GalleryItem } from '../types/salon';
import { ResilientImage } from './ResilientImage';

interface GallerySectionProps {
  items: GalleryItem[];
}

type GalleryFilterView = GalleryCategory | 'Original Salon Work';

const GALLERY_FILTERS: GalleryFilterView[] = [
  GalleryCategory.ALL,
  'Original Salon Work',
  GalleryCategory.HAIRCUTS,
  GalleryCategory.BEARD,
  GalleryCategory.GROOMING,
  GalleryCategory.BRANDING,
  GalleryCategory.BARBER,
];

function isCelebrityItem(item: GalleryItem): boolean {
  const combined = `${item.id} ${item.title} ${item.caption}`.toLowerCase();
  return (
    item.id === 'gal-zayn-2014-profile' ||
    combined.includes('zayn') ||
    combined.includes('celebrity')
  );
}

function isOriginalSalonItem(item: GalleryItem): boolean {
  if (isCelebrityItem(item)) return false;
  const captionLower = item.caption.toLowerCase();
  return (
    item.id === 'gal-original-client-1' ||
    item.id === 'gal-signboard' ||
    captionLower.includes("original ali's hair saloon work") ||
    captionLower.includes('authentic black and gold circular signboard')
  );
}

function getProvenanceLabel(item: GalleryItem): string {
  if (isCelebrityItem(item)) return 'Celebrity Inspiration · Not Salon Work';
  if (item.id === 'gal-signboard' || isOriginalSalonItem(item)) return 'Original Salon Work';
  if (item.category === GalleryCategory.BRANDING) return 'Official Brand Artwork';
  if (item.caption.toLowerCase().includes('package reference')) return 'Package Visual';
  if (item.caption.toLowerCase().includes('treatment reference')) return 'Treatment Showcase';
  if (item.caption.toLowerCase().includes('studio concept')) return 'Studio Atmosphere';
  return `Style Reference · ${item.category}`;
}

export const GallerySection: React.FC<GallerySectionProps> = ({ items }) => {
  const [selectedFilter, setSelectedFilter] = useState<GalleryFilterView>(GalleryCategory.ALL);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredItems = useMemo(() => {
    if (selectedFilter === GalleryCategory.ALL) return items;
    if (selectedFilter === 'Original Salon Work') {
      return items.filter(isOriginalSalonItem);
    }
    return items.filter((item) => item.category === selectedFilter);
  }, [items, selectedFilter]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredItems.length,
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length,
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, filteredItems.length]);

  const activeLightboxItem =
    lightboxIndex !== null && filteredItems[lightboxIndex]
      ? filteredItems[lightboxIndex]
      : null;

  return (
    <section id="gallery" className="py-16 lg:py-24 bg-[#080808] border-b border-[#202020] scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-3 max-w-3xl">
          <p className="text-xs uppercase tracking-[0.2em] text-[#D4AF37]">
            Studio &amp; Grooming Gallery
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F7F3E9] text-balance">
            Craftsmanship, Transformations &amp; Salon Identity
          </h2>
          <p className="text-sm text-[#F7F3E9]/70 leading-relaxed">
            Every photograph appears once across the studio showcase — transparently distinguishing
            authentic Ali&apos;s Hair Saloon client work and physical signboard from curated editorial
            style, grooming, and studio references.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Gallery categories"
          className="flex flex-wrap items-center gap-2 border-b border-[#202020] pb-4"
        >
          {GALLERY_FILTERS.map((category) => {
            const active = selectedFilter === category;
            return (
              <button
                key={category}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => {
                  setSelectedFilter(category);
                  setLightboxIndex(null);
                }}
                className={`min-h-[40px] px-4 py-2 text-xs font-medium tracking-wider uppercase transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#D4AF37] text-[#080808] font-semibold'
                    : 'bg-[#111111] text-[#F7F3E9]/75 border border-[#242424] hover:border-[#D4AF37]/50 hover:text-[#E7C66A]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Gallery Grid */}
        {filteredItems.length === 0 ? (
          <div className="bg-[#111111] border border-[#202020] p-10 text-center">
            <p className="font-display text-xl text-[#F7F3E9]">No photographs in this category yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredItems.map((item, idx) => {
              const useContainFraming =
                item.id === 'gal-crest-artwork' || item.id === 'gal-signboard';
              const isClientPortrait = item.id === 'gal-original-client-1';
              const provenance = getProvenanceLabel(item);
              const isCeleb = isCelebrityItem(item);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`View ${item.title} in lightbox`}
                  className="group bg-[#111111] border border-[#222222] hover:border-[#D4AF37]/60 transition-colors text-left flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0A0A0A]">
                    <ResilientImage
                      src={item.imageUrl}
                      alt={`${item.title} — ${item.caption}`}
                      loading="lazy"
                      className={
                        useContainFraming
                          ? 'w-full h-full object-contain p-2 transition-transform duration-300 group-hover:scale-[1.03]'
                          : isClientPortrait
                            ? 'w-full h-full object-cover object-[50%_42%] transition-transform duration-300 group-hover:scale-[1.04]'
                            : 'w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.04]'
                      }
                      fallbackLabel={item.title}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-3">
                      <span className="w-8 h-8 bg-[#080808]/85 border border-[#D4AF37]/50 text-[#E7C66A] flex items-center justify-center">
                        <Expand className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                  <div className="p-4 space-y-1.5">
                    <p
                      className={`text-[10px] uppercase tracking-[0.18em] ${
                        isCeleb ? 'text-[#E7C66A]/80' : 'text-[#D4AF37]'
                      }`}
                    >
                      {provenance}
                    </p>
                    <h3 className="font-display text-base font-medium text-[#F7F3E9]">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#F7F3E9]/65 line-clamp-2">{item.caption}</p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {activeLightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxItem.title}
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="max-w-4xl w-full bg-[#111111] border border-[#D4AF37]/40 p-4 sm:p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#222222] pb-3">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#D4AF37]">
                  {getProvenanceLabel(activeLightboxItem)}
                </p>
                <h3 className="font-display text-xl text-[#F7F3E9]">
                  {activeLightboxItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close lightbox"
                className="w-10 h-10 border border-[#2C2C2C] hover:border-[#D4AF37] text-[#F7F3E9] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative bg-[#080808] max-h-[65vh] flex items-center justify-center overflow-hidden">
              <ResilientImage
                src={activeLightboxItem.imageUrl}
                alt={activeLightboxItem.title}
                loading="eager"
                className="max-h-[65vh] w-auto object-contain"
                fallbackLabel={activeLightboxItem.title}
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
              <p className="text-sm text-[#F7F3E9]/75">{activeLightboxItem.caption}</p>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((prev) =>
                      prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length,
                    )
                  }
                  aria-label="Previous image"
                  className="min-h-[40px] px-3 py-2 border border-[#2C2C2C] hover:border-[#D4AF37] text-[#F7F3E9] inline-flex items-center gap-1 text-xs cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((prev) =>
                      prev === null ? null : (prev + 1) % filteredItems.length,
                    )
                  }
                  aria-label="Next image"
                  className="min-h-[40px] px-3 py-2 border border-[#2C2C2C] hover:border-[#D4AF37] text-[#F7F3E9] inline-flex items-center gap-1 text-xs cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
