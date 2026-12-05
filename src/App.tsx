import { useCallback, useEffect, useState } from 'react';
import { AboutBarberSection } from './components/AboutBarberSection';
import { AdminDashboard } from './components/AdminDashboard';
import { BookingSection } from './components/BookingSection';
import { ContactFooterSection } from './components/ContactFooterSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GallerySection } from './components/GallerySection';
import { HairstylesSection } from './components/HairstylesSection';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { ServicesMenuSection } from './components/ServicesMenuSection';
import {
  DEFAULT_BARBERS,
  DEFAULT_GALLERY,
  DEFAULT_HAIRSTYLES,
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
} from './data/catalog';
import { loadPublicCatalog } from './firebase/repository';
import {
  ActivePage,
  BarberProfile,
  BusinessSettings,
  GalleryItem,
  HairstyleItem,
  ServiceItem,
} from './types/salon';

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [activeSection, setActiveSection] = useState<string>('hero');

  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [barbers, setBarbers] = useState<BarberProfile[]>(DEFAULT_BARBERS);
  const [hairstyles, setHairstyles] = useState<HairstyleItem[]>(DEFAULT_HAIRSTYLES);
  const [gallery, setGallery] = useState<GalleryItem[]>(DEFAULT_GALLERY);
  const [settings, setSettings] = useState<BusinessSettings>(DEFAULT_SETTINGS);
  const [isLiveSynced, setIsLiveSynced] = useState<boolean>(false);

  const [preselectedServiceIds, setPreselectedServiceIds] = useState<string[]>(['skin-fade']);
  const [preselectedHairstyleName, setPreselectedHairstyleName] = useState<string>('');
  const [preselectedBarberId, setPreselectedBarberId] = useState<string>('jalal-soomro');

  const refreshCatalog = useCallback(async () => {
    const snapshot = await loadPublicCatalog();
    setServices(snapshot.services);
    setBarbers(snapshot.barbers);
    setHairstyles(snapshot.hairstyles);
    setGallery(snapshot.gallery);
    setSettings(snapshot.settings);
    setIsLiveSynced(snapshot.isLiveSynced);
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  // Keep canonical link tag aligned with active browser origin
  useEffect(() => {
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = `${window.location.origin}${window.location.pathname}`;
  }, []);

  const navigateTo = useCallback((page: ActivePage, sectionId?: string) => {
    setActivePage(page);
    if (sectionId) {
      setActiveSection(sectionId);
    }
    if (page === 'admin') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.setTimeout(() => {
      if (sectionId) {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 40);
  }, []);

  const handleBookService = useCallback(
    (serviceId: string) => {
      setPreselectedServiceIds([serviceId]);
      navigateTo('booking', 'booking');
    },
    [navigateTo],
  );

  const handleBookStyle = useCallback(
    (style: HairstyleItem) => {
      setPreselectedHairstyleName(style.name);
      if (style.serviceId) {
        setPreselectedServiceIds([style.serviceId]);
      }
      navigateTo('booking', 'booking');
    },
    [navigateTo],
  );

  const handleBookWithBarber = useCallback(
    (barberId: string) => {
      setPreselectedBarberId(barberId);
      navigateTo('booking', 'booking');
    },
    [navigateTo],
  );

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#080808] text-[#F7F3E9] flex flex-col">
        <Navbar
          activePage={activePage}
          activeSection={activeSection}
          onNavigate={navigateTo}
        />

        <main className="flex-1">
          {activePage === 'admin' ? (
            <AdminDashboard
              services={services}
              barbers={barbers}
              hairstyles={hairstyles}
              gallery={gallery}
              settings={settings}
              isLiveSynced={isLiveSynced}
              onRefreshCatalog={refreshCatalog}
              onExitAdmin={() => navigateTo('home', 'hero')}
            />
          ) : (
            <>
              <HeroSection settings={settings} onNavigate={navigateTo} />

              <AboutBarberSection
                barbers={barbers}
                settings={settings}
                onBookWithBarber={handleBookWithBarber}
                onNavigate={navigateTo}
              />

              <ServicesMenuSection
                services={services}
                onBookService={handleBookService}
                compactPreview={activePage === 'home'}
                onViewFullMenu={() => navigateTo('services', 'services')}
              />

              <HairstylesSection
                hairstyles={hairstyles}
                onBookStyle={handleBookStyle}
              />

              <GallerySection items={gallery} />

              <BookingSection
                services={services}
                hairstyles={hairstyles}
                barbers={barbers}
                settings={settings}
                preselectedServiceIds={preselectedServiceIds}
                preselectedHairstyleName={preselectedHairstyleName}
                preselectedBarberId={preselectedBarberId}
              />

              <ContactFooterSection settings={settings} onNavigate={navigateTo} />
            </>
          )}
        </main>
      </div>
    </ErrorBoundary>
  );
}
