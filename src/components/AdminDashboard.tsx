import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  Check,
  Database,
  ImagePlus,
  LayoutDashboard,
  LogOut,
  Plus,
  Scissors,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { auth, db, googleProvider } from '../firebase/client';
import { BrandLogo } from './BrandLogo';
import {
  deleteGalleryItem,
  deleteServiceItem,
  fetchAllAppointments,
  saveBarberProfile,
  saveBusinessSettings,
  saveGalleryItem,
  saveHairstyleItem,
  saveServiceItem,
  seedDefaultCatalogToFirestore,
  updateAppointmentStatus,
} from '../firebase/repository';
import {
  Appointment,
  BarberProfile,
  BookingStatus,
  BusinessSettings,
  GalleryCategory,
  GalleryItem,
  HairstyleItem,
  ServiceCategory,
  ServiceItem,
} from '../types/salon';
import {
  calculateDashboardMetrics,
  formatPkr,
  isValidSafeImageSrc,
} from '../utils/bookingLogic';
import { compressImageFileToDataUrl } from '../utils/imageUpload';
import { ResilientImage } from './ResilientImage';

interface AdminDashboardProps {
  services: ServiceItem[];
  barbers: BarberProfile[];
  hairstyles: HairstyleItem[];
  gallery: GalleryItem[];
  settings: BusinessSettings;
  isLiveSynced: boolean;
  onRefreshCatalog: () => Promise<void>;
  onExitAdmin: () => void;
}

type AdminTab = 'overview' | 'bookings' | 'services' | 'gallery' | 'barbers' | 'settings';

const OWNER_EMAIL = 'brokenhearthasnain@gmail.com';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  services,
  barbers,
  hairstyles,
  gallery,
  settings,
  isLiveSynced,
  onRefreshCatalog,
  onExitAdmin,
}) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAuthorizedAdmin, setIsAuthorizedAdmin] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loadingAppts, setLoadingAppts] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState(false);

  // Booking filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [filterService, setFilterService] = useState('All');
  const [selectedAppt, setSelectedAppt] = useState<Appointment | null>(null);

  // Service Editor State
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [newServiceMode, setNewServiceMode] = useState(false);

  // Gallery Form State
  const [galleryTitle, setGalleryTitle] = useState('');
  const [galleryCategory, setGalleryCategory] = useState<Exclude<GalleryCategory, GalleryCategory.ALL>>(
    GalleryCategory.HAIRCUTS,
  );
  const [galleryImageUrl, setGalleryImageUrl] = useState('');
  const [galleryCaption, setGalleryCaption] = useState('');
  const [hairstylePhotoUpdates, setHairstylePhotoUpdates] = useState<Record<string, string>>({});

  // Barber Editor State
  const [editingBarber, setEditingBarber] = useState<BarberProfile | null>(null);

  // Settings Editor State
  const [settingsDraft, setSettingsDraft] = useState<BusinessSettings>(settings);

  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setIsAuthorizedAdmin(false);
        setAuthReady(true);
        return;
      }

      if (currentUser.emailVerified && currentUser.email === OWNER_EMAIL) {
        setIsAuthorizedAdmin(true);
        setAuthReady(true);
        return;
      }

      try {
        const adminDoc = await getDoc(doc(db, 'admins', currentUser.uid));
        setIsAuthorizedAdmin(Boolean(currentUser.emailVerified && adminDoc.exists()));
      } catch {
        setIsAuthorizedAdmin(false);
      } finally {
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  const loadAppointments = useCallback(async () => {
    if (!isAuthorizedAdmin) return;
    setLoadingAppts(true);
    setActionError(null);
    try {
      const list = await fetchAllAppointments();
      setAppointments(list);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to fetch appointments.');
    } finally {
      setLoadingAppts(false);
    }
  }, [isAuthorizedAdmin]);

  useEffect(() => {
    if (isAuthorizedAdmin) {
      void loadAppointments();
    }
  }, [isAuthorizedAdmin, loadAppointments]);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google sign-in could not be completed.',
      );
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setAppointments([]);
  };

  const handleSeedDatabase = async () => {
    setBusyAction(true);
    setActionError(null);
    setStatusMessage(null);
    try {
      await seedDefaultCatalogToFirestore();
      await onRefreshCatalog();
      setStatusMessage('All Karachi menu services, hairstyles, barbers, gallery, and settings synced to Firestore.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to sync catalog.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleUpdateStatus = async (appt: Appointment, nextStatus: BookingStatus) => {
    setBusyAction(true);
    setActionError(null);
    try {
      await updateAppointmentStatus(appt, nextStatus);
      setAppointments((prev) =>
        prev.map((a) => (a.id === appt.id ? { ...a, status: nextStatus } : a)),
      );
      setStatusMessage(`Booking ${appt.referenceCode} updated to ${nextStatus}.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update status.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    setBusyAction(true);
    setActionError(null);
    try {
      await saveServiceItem(editingService);
      await onRefreshCatalog();
      setEditingService(null);
      setNewServiceMode(false);
      setStatusMessage(`Service "${editingService.name}" saved to database.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to save service.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleDeleteService = async (service: ServiceItem) => {
    setBusyAction(true);
    setActionError(null);
    try {
      await deleteServiceItem(service.id);
      await onRefreshCatalog();
      setStatusMessage(`Service "${service.name}" removed.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to delete service.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleGalleryFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setActionError(null);
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      setGalleryImageUrl(dataUrl);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to process image.');
    }
  };

  const handleAddGalleryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!galleryTitle.trim() || !isValidSafeImageSrc(galleryImageUrl)) {
      setActionError('Please enter a title and provide a valid image file or https:// URL.');
      return;
    }
    setBusyAction(true);
    setActionError(null);
    try {
      const item: GalleryItem = {
        id: `gal-${Date.now()}`,
        title: galleryTitle.trim(),
        category: galleryCategory,
        imageUrl: galleryImageUrl.trim(),
        caption: galleryCaption.trim() || galleryTitle.trim(),
        featured: false,
      };
      await saveGalleryItem(item);
      await onRefreshCatalog();
      setGalleryTitle('');
      setGalleryImageUrl('');
      setGalleryCaption('');
      setStatusMessage('Gallery photograph added to database.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to add gallery item.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleRemoveGallery = async (item: GalleryItem) => {
    setBusyAction(true);
    setActionError(null);
    try {
      await deleteGalleryItem(item.id);
      await onRefreshCatalog();
      setStatusMessage(`Removed "${item.title}" from gallery.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to delete gallery image.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleUpdateHairstylePhoto = async (style: HairstyleItem) => {
    const nextUrl = hairstylePhotoUpdates[style.id];
    if (!nextUrl || !isValidSafeImageSrc(nextUrl)) {
      setActionError('Please upload or enter a valid image URL for the hairstyle.');
      return;
    }
    setBusyAction(true);
    setActionError(null);
    try {
      await saveHairstyleItem({ ...style, imageUrl: nextUrl });
      await onRefreshCatalog();
      setStatusMessage(`Updated photograph for "${style.name}".`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update hairstyle image.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleBarberPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingBarber) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 700, 0.82);
      setEditingBarber({ ...editingBarber, photoUrl: dataUrl });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Image upload failed.');
    }
  };

  const handleSaveBarber = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBarber) return;
    setBusyAction(true);
    setActionError(null);
    try {
      await saveBarberProfile(editingBarber);
      await onRefreshCatalog();
      setEditingBarber(null);
      setStatusMessage(`Barber profile "${editingBarber.name}" saved.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to save barber profile.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyAction(true);
    setActionError(null);
    try {
      await saveBusinessSettings(settingsDraft);
      await onRefreshCatalog();
      setStatusMessage('Business settings updated in Firestore.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to save business settings.');
    } finally {
      setBusyAction(false);
    }
  };

  const metrics = useMemo(() => calculateDashboardMetrics(appointments), [appointments]);

  const dailySummary = useMemo(() => {
    const map = new Map<string, { date: string; count: number; revenue: number }>();
    for (const appt of appointments) {
      const prev = map.get(appt.date) || { date: appt.date, count: 0, revenue: 0 };
      prev.count += 1;
      if (appt.status === BookingStatus.COMPLETED) {
        prev.revenue += appt.totalPricePkr;
      }
      map.set(appt.date, prev);
    }
    return Array.from(map.values()).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10);
  }, [appointments]);

  const filteredAppointments = useMemo(() => {
    return appointments.filter((appt) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        appt.customerName.toLowerCase().includes(q) ||
        appt.customerPhone.toLowerCase().includes(q) ||
        appt.referenceCode.toLowerCase().includes(q);
      const matchesDate = !filterDate || appt.date === filterDate;
      const matchesService =
        filterService === 'All' || appt.serviceNames.includes(filterService);
      return matchesQuery && matchesDate && matchesService;
    });
  }, [appointments, filterDate, filterService, searchQuery]);

  // AUTH GATE VIEW
  if (!authReady) {
    return (
      <section id="admin" className="min-h-[75vh] bg-[#080808] flex items-center justify-center p-6">
        <p className="text-sm text-[#E7C66A]">Verifying admin session...</p>
      </section>
    );
  }

  if (!user || !isAuthorizedAdmin) {
    return (
      <section id="admin" className="min-h-[78vh] bg-[#080808] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#111111] border border-[#D4AF37]/35 p-8 space-y-6 text-center">
          <BrandLogo
            alt="Ali's Hair Saloon Admin Branding"
            sizeClassName="w-20 h-20 sm:w-24 sm:h-24 mx-auto"
            glow
          />
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.2em] text-[#D4AF37]">
              Protected Management Console
            </p>
            <h1 className="font-display text-2xl font-semibold text-[#F7F3E9]">
              Ali&apos;s Hair Saloon Admin
            </h1>
            <p className="text-xs text-[#F7F3E9]/70 leading-relaxed">
              Sign in with the verified salon owner Google account to manage appointments,
              services, PKR pricing, gallery images, barber profiles, and business settings.
            </p>
          </div>

          {user && !isAuthorizedAdmin && (
            <div className="bg-red-950/40 border border-red-500/40 p-4 text-xs text-red-200 space-y-2">
              <p>
                Signed in as <span className="font-mono">{user.email}</span>, which does not have
                salon administrator permissions.
              </p>
              <button
                type="button"
                onClick={handleSignOut}
                className="underline text-[#E7C66A] cursor-pointer"
              >
                Sign out and switch account
              </button>
            </div>
          )}

          {authError && (
            <p className="text-xs text-red-400">{authError}</p>
          )}

          <div className="space-y-3">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="w-full min-h-[46px] px-6 py-3 bg-[#D4AF37] hover:bg-[#E7C66A] text-[#080808] text-xs font-semibold tracking-widest uppercase inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Sign In with Google</span>
            </button>

            <button
              type="button"
              onClick={onExitAdmin}
              className="w-full min-h-[42px] px-6 py-2.5 border border-[#2C2C2C] hover:border-[#D4AF37] text-[#F7F3E9]/80 text-xs uppercase tracking-widest cursor-pointer"
            >
              Return to Public Website
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="admin" className="min-h-screen bg-[#080808] text-[#F7F3E9] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Admin Top Header */}
        <div className="bg-[#111111] border border-[#D4AF37]/30 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <BrandLogo
              alt="Ali's Hair Saloon Admin Emblem"
              sizeClassName="w-12 h-12 sm:w-14 sm:h-14"
            />
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#D4AF37]">
                Owner Management Console
              </p>
              <h1 className="font-display text-2xl font-semibold text-[#F7F3E9]">
                {settings.businessName} Dashboard
              </h1>
              <p className="text-xs text-[#F7F3E9]/60">
                Signed in as {user.email} · {isLiveSynced ? 'Live Firestore Catalog Active' : 'Default Catalog (Sync Recommended)'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={busyAction}
              onClick={handleSeedDatabase}
              className="min-h-[40px] px-4 py-2 border border-[#D4AF37]/50 hover:bg-[#D4AF37] hover:text-[#080808] text-[#E7C66A] text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Database className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sync Default Catalog to DB</span>
            </button>
            <button
              type="button"
              onClick={onExitAdmin}
              className="min-h-[40px] px-4 py-2 border border-[#2C2C2C] hover:border-[#D4AF37] text-xs uppercase tracking-wider cursor-pointer"
            >
              Public Site
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="min-h-[40px] px-4 py-2 border border-[#2C2C2C] hover:border-red-400 text-xs uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Feedback Banners */}
        {statusMessage && (
          <div className="bg-[#121A0E] border border-[#D4AF37]/40 px-4 py-3 text-xs text-[#E7C66A] flex items-center justify-between">
            <span>{statusMessage}</span>
            <button type="button" onClick={() => setStatusMessage(null)} aria-label="Dismiss message">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
        {actionError && (
          <div className="bg-red-950/40 border border-red-500/40 px-4 py-3 text-xs text-red-200 flex items-center justify-between">
            <span>{actionError}</span>
            <button type="button" onClick={() => setActionError(null)} aria-label="Dismiss error">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div role="tablist" aria-label="Admin sections" className="flex flex-wrap gap-2 border-b border-[#202020] pb-4">
          {(
            [
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              { id: 'bookings', label: `Bookings (${appointments.length})`, icon: Check },
              { id: 'services', label: `Services (${services.length})`, icon: Scissors },
              { id: 'gallery', label: 'Gallery & Hairstyles', icon: ImagePlus },
              { id: 'barbers', label: 'Barbers', icon: Users },
              { id: 'settings', label: 'Business Settings', icon: Settings },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[42px] px-4 py-2 text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#D4AF37] text-[#080808]'
                    : 'bg-[#111111] border border-[#242424] text-[#F7F3E9]/80 hover:border-[#D4AF37]/50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { label: 'Total Bookings', value: String(metrics.total) },
                { label: 'Pending', value: String(metrics.pending) },
                { label: 'Confirmed', value: String(metrics.confirmed) },
                { label: 'Completed', value: String(metrics.completed) },
                { label: 'Cancelled', value: String(metrics.cancelled) },
                { label: 'Completed Revenue', value: formatPkr(metrics.completedRevenuePkr) },
              ].map((stat) => (
                <div key={stat.label} className="bg-[#111111] border border-[#222222] p-5 space-y-2">
                  <p className="text-[11px] uppercase tracking-widest text-[#F7F3E9]/55">
                    {stat.label}
                  </p>
                  <p className="font-mono tabular-nums text-2xl font-semibold text-[#E7C66A]">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="bg-[#111111] border border-[#222222] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl text-[#F7F3E9]">Daily Booking Overview</h2>
                <button
                  type="button"
                  onClick={() => void loadAppointments()}
                  className="text-xs text-[#E7C66A] hover:underline cursor-pointer"
                >
                  Refresh
                </button>
              </div>
              {loadingAppts ? (
                <p className="text-xs text-[#F7F3E9]/60">Loading recorded bookings...</p>
              ) : dailySummary.length === 0 ? (
                <p className="text-sm text-[#F7F3E9]/60">
                  No bookings recorded in Firestore yet. New customer bookings appear here in real time.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[#242424] text-xs uppercase tracking-wider text-[#F7F3E9]/55">
                      <tr>
                        <th className="py-2.5 pr-4">Date</th>
                        <th className="py-2.5 pr-4 text-right">Appointments</th>
                        <th className="py-2.5 text-right">Completed Revenue</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1C1C1C]">
                      {dailySummary.map((row) => (
                        <tr key={row.date}>
                          <td className="py-2.5 pr-4 font-mono tabular-nums">{row.date}</td>
                          <td className="py-2.5 pr-4 text-right font-mono tabular-nums">{row.count}</td>
                          <td className="py-2.5 text-right font-mono tabular-nums text-[#E7C66A]">
                            {formatPkr(row.revenue)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* BOOKINGS TAB */}
        {activeTab === 'bookings' && (
          <div className="space-y-6">
            <div className="bg-[#111111] border border-[#222222] p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <input
                type="search"
                aria-label="Search customer name, phone, or reference"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search customer, phone, ref..."
                className="min-h-[42px] bg-[#080808] border border-[#2A2A2A] px-3 py-2 text-sm text-[#F7F3E9]"
              />
              <input
                type="date"
                aria-label="Filter by date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="min-h-[42px] bg-[#080808] border border-[#2A2A2A] px-3 py-2 text-sm font-mono text-[#F7F3E9]"
              />
              <select
                aria-label="Filter by service"
                value={filterService}
                onChange={(e) => setFilterService(e.target.value)}
                className="min-h-[42px] bg-[#080808] border border-[#2A2A2A] px-3 py-2 text-sm text-[#F7F3E9]"
              >
                <option value="All">All Services</option>
                {services.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            {filteredAppointments.length === 0 ? (
              <div className="bg-[#111111] border border-[#222222] p-10 text-center text-sm text-[#F7F3E9]/65">
                No appointments match the current filter.
              </div>
            ) : (
              <div className="bg-[#111111] border border-[#222222] overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="border-b border-[#242424] text-[11px] uppercase tracking-wider text-[#F7F3E9]/55">
                    <tr>
                      <th className="p-3.5">Ref</th>
                      <th className="p-3.5">Customer</th>
                      <th className="p-3.5">Service &amp; Style</th>
                      <th className="p-3.5">Schedule</th>
                      <th className="p-3.5 text-right">Amount</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1E1E1E]">
                    {filteredAppointments.map((appt) => (
                      <tr key={appt.id} className="hover:bg-[#161616]">
                        <td className="p-3.5 font-mono text-xs text-[#E7C66A] whitespace-nowrap">
                          {appt.referenceCode}
                        </td>
                        <td className="p-3.5">
                          <p className="font-medium text-[#F7F3E9]">{appt.customerName}</p>
                          <p className="font-mono text-xs text-[#F7F3E9]/60">{appt.customerPhone}</p>
                        </td>
                        <td className="p-3.5 max-w-xs">
                          <p className="text-[#F7F3E9] truncate">{appt.serviceNames.join(', ')}</p>
                          <p className="text-xs text-[#F7F3E9]/55">
                            {appt.hairstyleName} · {appt.barberName}
                          </p>
                        </td>
                        <td className="p-3.5 font-mono tabular-nums text-xs whitespace-nowrap">
                          {appt.date} · {appt.time}
                        </td>
                        <td className="p-3.5 text-right font-mono tabular-nums text-[#E7C66A] whitespace-nowrap">
                          {formatPkr(appt.totalPricePkr)}
                        </td>
                        <td className="p-3.5 text-xs font-medium">{appt.status}</td>
                        <td className="p-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedAppt(appt)}
                              className="px-2.5 py-1 border border-[#2C2C2C] hover:border-[#D4AF37] text-[11px] uppercase cursor-pointer"
                            >
                              Details
                            </button>
                            {appt.status !== BookingStatus.CONFIRMED && (
                              <button
                                type="button"
                                disabled={busyAction}
                                onClick={() => void handleUpdateStatus(appt, BookingStatus.CONFIRMED)}
                                className="px-2.5 py-1 bg-[#D4AF37] text-[#080808] text-[11px] font-semibold uppercase cursor-pointer"
                              >
                                Approve
                              </button>
                            )}
                            {appt.status !== BookingStatus.COMPLETED && (
                              <button
                                type="button"
                                disabled={busyAction}
                                onClick={() => void handleUpdateStatus(appt, BookingStatus.COMPLETED)}
                                className="px-2.5 py-1 border border-emerald-500/40 text-emerald-300 text-[11px] uppercase cursor-pointer"
                              >
                                Complete
                              </button>
                            )}
                            {appt.status !== BookingStatus.CANCELLED && (
                              <button
                                type="button"
                                disabled={busyAction}
                                onClick={() => void handleUpdateStatus(appt, BookingStatus.CANCELLED)}
                                className="px-2.5 py-1 border border-red-500/40 text-red-300 text-[11px] uppercase cursor-pointer"
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {selectedAppt && (
              <div className="bg-[#111111] border border-[#D4AF37]/40 p-6 space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xl text-[#E7C66A]">
                    Customer Details · {selectedAppt.referenceCode}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSelectedAppt(null)}
                    className="text-xs underline cursor-pointer"
                  >
                    Close
                  </button>
                </div>
                <p>Name: {selectedAppt.customerName}</p>
                <p>Phone: {selectedAppt.customerPhone}</p>
                <p>Services: {selectedAppt.serviceNames.join(', ')}</p>
                <p>Hairstyle: {selectedAppt.hairstyleName}</p>
                <p>Barber: {selectedAppt.barberName}</p>
                <p>Date &amp; Time: {selectedAppt.date} at {selectedAppt.time}</p>
                {selectedAppt.additionalDates.length > 0 && (
                  <p>3-Day Dulha Dates: {selectedAppt.additionalDates.join(', ')}</p>
                )}
                <p>Notes: {selectedAppt.notes || 'None'}</p>
              </div>
            )}
          </div>
        )}

        {/* SERVICES MANAGEMENT TAB */}
        {activeTab === 'services' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl text-[#F7F3E9]">Service &amp; Price Menu Manager</h2>
              <button
                type="button"
                onClick={() => {
                  setNewServiceMode(true);
                  setEditingService({
                    id: `service-${Date.now()}`,
                    name: '',
                    category: ServiceCategory.HAIRCUTS,
                    price: 1200,
                    isStartingPrice: false,
                    durationMinutes: 35,
                    description: '',
                    isFeatured: false,
                    isPackage: false,
                    packageVisits: 1,
                    sortOrder: services.length + 1,
                    active: true,
                  });
                }}
                className="min-h-[42px] px-4 py-2 bg-[#D4AF37] text-[#080808] text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Service</span>
              </button>
            </div>

            {editingService && (
              <form
                onSubmit={handleSaveService}
                className="bg-[#111111] border border-[#D4AF37]/40 p-6 space-y-4"
              >
                <h3 className="font-display text-xl text-[#E7C66A]">
                  {newServiceMode ? 'Add New Service' : `Edit: ${editingService.name}`}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <input
                    type="text"
                    required
                    value={editingService.name}
                    onChange={(e) =>
                      setEditingService({ ...editingService, name: e.target.value })
                    }
                    placeholder="Service Name"
                    className="min-h-[42px] bg-[#080808] border border-[#2A2A2A] px-3 py-2 text-sm text-[#F7F3E9]"
                  />
                  <select
                    value={editingService.category}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        category: e.target.value as ServiceCategory,
                      })
                    }
                    className="min-h-[42px] bg-[#080808] border border-[#2A2A2A] px-3 py-2 text-sm text-[#F7F3E9]"
                  >
                    {Object.values(ServiceCategory).map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={0}
                    required
                    value={editingService.price}
                    onChange={(e) =>
                      setEditingService({ ...editingService, price: Number(e.target.value) })
                    }
                    placeholder="Price (PKR)"
                    className="min-h-[42px] bg-[#080808] border border-[#2A2A2A] px-3 py-2 text-sm font-mono text-[#F7F3E9]"
                  />
                  <input
                    type="number"
                    min={5}
                    required
                    value={editingService.durationMinutes}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        durationMinutes: Number(e.target.value),
                      })
                    }
                    placeholder="Duration (min)"
                    className="min-h-[42px] bg-[#080808] border border-[#2A2A2A] px-3 py-2 text-sm font-mono text-[#F7F3E9]"
                  />
                </div>
                <textarea
                  rows={2}
                  value={editingService.description}
                  onChange={(e) =>
                    setEditingService({ ...editingService, description: e.target.value })
                  }
                  placeholder="Service description"
                  className="w-full bg-[#080808] border border-[#2A2A2A] px-3 py-2 text-sm text-[#F7F3E9]"
                />
                <div className="flex flex-wrap gap-6 text-xs text-[#F7F3E9]/85">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingService.isStartingPrice}
                      onChange={(e) =>
                        setEditingService({
                          ...editingService,
                          isStartingPrice: e.target.checked,
                        })
                      }
                      className="accent-[#D4AF37]"
                    />
                    <span>Starting Price (&ldquo;From Rs.&rdquo;)</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingService.isFeatured}
                      onChange={(e) =>
                        setEditingService({ ...editingService, isFeatured: e.target.checked })
                      }
                      className="accent-[#D4AF37]"
                    />
                    <span>Feature on Homepage</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingService.active}
                      onChange={(e) =>
                        setEditingService({ ...editingService, active: e.target.checked })
                      }
                      className="accent-[#D4AF37]"
                    />
                    <span>Active on Menu</span>
                  </label>
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={busyAction}
                    className="min-h-[40px] px-5 py-2 bg-[#D4AF37] text-[#080808] text-xs font-semibold uppercase cursor-pointer"
                  >
                    Save Service
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingService(null)}
                    className="min-h-[40px] px-5 py-2 border border-[#2C2C2C] text-xs uppercase cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="bg-[#111111] border border-[#222222] overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-[#242424] text-[11px] uppercase tracking-wider text-[#F7F3E9]/55">
                  <tr>
                    <th className="p-3.5">Service</th>
                    <th className="p-3.5">Category</th>
                    <th className="p-3.5 text-right">Duration</th>
                    <th className="p-3.5 text-right">Price (PKR)</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E1E1E]">
                  {services.map((s) => (
                    <tr key={s.id}>
                      <td className="p-3.5 font-medium">
                        {s.name} {s.isFeatured ? '· Featured' : ''}
                      </td>
                      <td className="p-3.5 text-[#F7F3E9]/70">{s.category}</td>
                      <td className="p-3.5 text-right font-mono tabular-nums">{s.durationMinutes}m</td>
                      <td className="p-3.5 text-right font-mono tabular-nums text-[#E7C66A]">
                        {formatPkr(s.price, s.isStartingPrice)}
                      </td>
                      <td className="p-3.5 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => {
                            setNewServiceMode(false);
                            setEditingService(s);
                          }}
                          className="px-3 py-1 border border-[#2C2C2C] hover:border-[#D4AF37] text-xs cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={busyAction}
                          onClick={() => void handleDeleteService(s)}
                          aria-label={`Delete ${s.name}`}
                          className="px-2.5 py-1 border border-red-500/40 text-red-300 text-xs cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5 inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* GALLERY & HAIRSTYLE PHOTOS TAB */}
        {activeTab === 'gallery' && (
          <div className="space-y-8">
            <form
              onSubmit={handleAddGalleryItem}
              className="bg-[#111111] border border-[#222222] p-6 space-y-4"
            >
              <h2 className="font-display text-xl text-[#E7C66A]">Upload Gallery Photograph</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  value={galleryTitle}
                  onChange={(e) => setGalleryTitle(e.target.value)}
                  placeholder="Photo title (e.g. Clean Skin Fade Result)"
                  className="min-h-[42px] bg-[#080808] border border-[#2A2A2A] px-3 py-2 text-sm text-[#F7F3E9]"
                />
                <select
                  value={galleryCategory}
                  onChange={(e) =>
                    setGalleryCategory(
                      e.target.value as Exclude<GalleryCategory, GalleryCategory.ALL>,
                    )
                  }
                  className="min-h-[42px] bg-[#080808] border border-[#2A2A2A] px-3 py-2 text-sm text-[#F7F3E9]"
                >
                  {Object.values(GalleryCategory)
                    .filter((c) => c !== GalleryCategory.ALL)
                    .map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                </select>
                <input
                  type="text"
                  value={galleryImageUrl}
                  onChange={(e) => setGalleryImageUrl(e.target.value)}
                  placeholder="Paste https:// image URL or upload file below"
                  className="min-h-[42px] bg-[#080808] border border-[#2A2A2A] px-3 py-2 text-sm text-[#F7F3E9]"
                />
                <label className="min-h-[42px] bg-[#080808] border border-dashed border-[#D4AF37]/40 px-3 py-2 text-xs text-[#E7C66A] flex items-center justify-center gap-2 cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>Choose Image File from Device</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleGalleryFileUpload}
                    className="sr-only"
                  />
                </label>
              </div>
              <input
                type="text"
                value={galleryCaption}
                onChange={(e) => setGalleryCaption(e.target.value)}
                placeholder="Caption / description"
                className="w-full min-h-[42px] bg-[#080808] border border-[#2A2A2A] px-3 py-2 text-sm text-[#F7F3E9]"
              />
              <button
                type="submit"
                disabled={busyAction}
                className="min-h-[42px] px-6 py-2 bg-[#D4AF37] text-[#080808] text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                Publish to Gallery
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {gallery.map((item) => (
                <div key={item.id} className="bg-[#111111] border border-[#222222] p-3 space-y-2">
                  <div className="aspect-[4/3] overflow-hidden bg-[#080808]">
                    <ResilientImage
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-[11px] uppercase text-[#D4AF37]">{item.category}</p>
                  <p className="text-sm font-medium text-[#F7F3E9] truncate">{item.title}</p>
                  <button
                    type="button"
                    disabled={busyAction}
                    onClick={() => void handleRemoveGallery(item)}
                    className="w-full py-1.5 border border-red-500/40 text-red-300 text-xs uppercase cursor-pointer"
                  >
                    Remove Image
                  </button>
                </div>
              ))}
            </div>

            {/* Update Hairstyle Photographs */}
            <div className="bg-[#111111] border border-[#222222] p-6 space-y-4">
              <h3 className="font-display text-xl text-[#F7F3E9]">Update Hairstyle Photographs</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {hairstyles.slice(0, 8).map((style) => (
                  <div
                    key={style.id}
                    className="bg-[#0A0A0A] border border-[#222222] p-3 flex items-center gap-3"
                  >
                    {style.imageUrl ? (
                      <ResilientImage
                        src={style.imageUrl}
                        alt={style.name}
                        className="w-14 h-16 object-cover object-top shrink-0"
                      />
                    ) : (
                      <div
                        className="w-14 h-16 bg-[#080808] border border-[#D4AF37]/30 flex items-center justify-center shrink-0 text-[10px] font-mono text-[#D4AF37] uppercase tracking-wider text-center px-1"
                        title={style.name}
                      >
                        Plate
                      </div>
                    )}
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <p className="text-xs font-medium text-[#F7F3E9] truncate">{style.name}</p>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={hairstylePhotoUpdates[style.id] ?? ''}
                          onChange={(e) =>
                            setHairstylePhotoUpdates((prev) => ({
                              ...prev,
                              [style.id]: e.target.value,
                            }))
                          }
                          placeholder="New https:// image URL"
                          className="flex-1 min-w-0 bg-[#080808] border border-[#2A2A2A] px-2 py-1 text-xs text-[#F7F3E9]"
                        />
                        <button
                          type="button"
                          onClick={() => void handleUpdateHairstylePhoto(style)}
                          className="px-3 py-1 bg-[#D4AF37] text-[#080808] text-xs font-semibold cursor-pointer"
                        >
                          Update
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* BARBERS MANAGEMENT TAB */}
        {activeTab === 'barbers' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl text-[#F7F3E9]">Barber Profiles &amp; Availability</h2>
              <button
                type="button"
                onClick={() =>
                  setEditingBarber({
                    id: `barber-${Date.now()}`,
                    name: '',
                    role: 'Barber & Stylist',
                    bio: '',
                    photoUrl: '',
                    whatsapp: settings.salonWhatsapp,
                    phone: settings.salonPhone,
                    available: true,
                    workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
                    sortOrder: barbers.length + 1,
                  })
                }
                className="min-h-[40px] px-4 py-2 bg-[#D4AF37] text-[#080808] text-xs font-semibold uppercase cursor-pointer"
              >
                Add Barber
              </button>
            </div>

            {editingBarber && (
              <form
                onSubmit={handleSaveBarber}
                className="bg-[#111111] border border-[#D4AF37]/40 p-6 space-y-4"
              >
                <h3 className="font-display text-xl text-[#E7C66A]">
                  Edit Barber: {editingBarber.name || 'New Profile'}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    required
                    value={editingBarber.name}
                    onChange={(e) =>
                      setEditingBarber({ ...editingBarber, name: e.target.value })
                    }
                    placeholder="Barber Name"
                    className="min-h-[42px] bg-[#080808] border border-[#2A2A2A] px-3 py-2 text-sm text-[#F7F3E9]"
                  />
                  <input
                    type="text"
                    required
                    value={editingBarber.role}
                    onChange={(e) =>
                      setEditingBarber({ ...editingBarber, role: e.target.value })
                    }
                    placeholder="Profession / Role"
                    className="min-h-[42px] bg-[#080808] border border-[#2A2A2A] px-3 py-2 text-sm text-[#F7F3E9]"
                  />
                  <input
                    type="text"
                    value={editingBarber.whatsapp}
                    onChange={(e) =>
                      setEditingBarber({ ...editingBarber, whatsapp: e.target.value })
                    }
                    placeholder="WhatsApp Number"
                    className="min-h-[42px] bg-[#080808] border border-[#2A2A2A] px-3 py-2 text-sm font-mono text-[#F7F3E9]"
                  />
                  <label className="min-h-[42px] bg-[#080808] border border-dashed border-[#D4AF37]/40 px-3 py-2 text-xs text-[#E7C66A] flex items-center justify-center gap-2 cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>Upload Barber Portrait</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleBarberPhotoUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
                <textarea
                  rows={2}
                  value={editingBarber.bio}
                  onChange={(e) => setEditingBarber({ ...editingBarber, bio: e.target.value })}
                  placeholder="Short bio"
                  className="w-full bg-[#080808] border border-[#2A2A2A] px-3 py-2 text-sm text-[#F7F3E9]"
                />
                <label className="inline-flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={editingBarber.available}
                    onChange={(e) =>
                      setEditingBarber({ ...editingBarber, available: e.target.checked })
                    }
                    className="accent-[#D4AF37]"
                  />
                  <span>Available for Customer Bookings</span>
                </label>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={busyAction}
                    className="px-5 py-2 bg-[#D4AF37] text-[#080808] text-xs font-semibold uppercase cursor-pointer"
                  >
                    Save Barber
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingBarber(null)}
                    className="px-5 py-2 border border-[#2C2C2C] text-xs uppercase cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {barbers.map((barber) => (
                <div
                  key={barber.id}
                  className="bg-[#111111] border border-[#222222] p-6 flex items-start justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <p className="text-xs uppercase text-[#D4AF37]">{barber.role}</p>
                    <h3 className="font-display text-xl text-[#F7F3E9]">{barber.name}</h3>
                    <p className="text-xs text-[#F7F3E9]/70">{barber.bio}</p>
                    <p className="text-xs font-mono text-[#E7C66A]">
                      {barber.whatsapp} · {barber.available ? 'Available' : 'Unavailable'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingBarber(barber)}
                    className="px-4 py-2 border border-[#2C2C2C] hover:border-[#D4AF37] text-xs uppercase cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BUSINESS SETTINGS TAB */}
        {activeTab === 'settings' && (
          <form
            onSubmit={handleSaveSettings}
            className="bg-[#111111] border border-[#222222] p-6 sm:p-8 space-y-6"
          >
            <h2 className="font-display text-2xl text-[#F7F3E9]">Business &amp; Contact Settings</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className="block text-xs uppercase tracking-wider text-[#F7F3E9]/75">
                  Jalal Soomro WhatsApp / Phone
                </label>
                <input
                  type="text"
                  value={settingsDraft.jalalWhatsapp}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      jalalWhatsapp: e.target.value,
                      jalalPhone: e.target.value,
                    })
                  }
                  className="w-full min-h-[42px] bg-[#080808] border border-[#2A2A2A] px-3 py-2 text-sm font-mono text-[#F7F3E9]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs uppercase tracking-wider text-[#F7F3E9]/75">
                  Ali Hair Saloon Contact / WhatsApp
                </label>
                <input
                  type="text"
                  value={settingsDraft.salonWhatsapp}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      salonWhatsapp: e.target.value,
                      salonPhone: e.target.value,
                    })
                  }
                  className="w-full min-h-[42px] bg-[#080808] border border-[#2A2A2A] px-3 py-2 text-sm font-mono text-[#F7F3E9]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs uppercase tracking-wider text-[#F7F3E9]/75">
                  Salon Location Label
                </label>
                <input
                  type="text"
                  value={settingsDraft.addressLabel}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, addressLabel: e.target.value })
                  }
                  className="w-full min-h-[42px] bg-[#080808] border border-[#2A2A2A] px-3 py-2 text-sm text-[#F7F3E9]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs uppercase tracking-wider text-[#F7F3E9]/75">
                  Google Maps Link
                </label>
                <input
                  type="url"
                  value={settingsDraft.googleMapsUrl}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, googleMapsUrl: e.target.value })
                  }
                  className="w-full min-h-[42px] bg-[#080808] border border-[#2A2A2A] px-3 py-2 text-sm text-[#F7F3E9]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs uppercase tracking-wider text-[#F7F3E9]/75">
                  Instagram URL
                </label>
                <input
                  type="url"
                  value={settingsDraft.instagramUrl || ''}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, instagramUrl: e.target.value })
                  }
                  placeholder="https://instagram.com/..."
                  className="w-full min-h-[42px] bg-[#080808] border border-[#2A2A2A] px-3 py-2 text-sm text-[#F7F3E9]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs uppercase tracking-wider text-[#F7F3E9]/75">
                  Facebook URL
                </label>
                <input
                  type="url"
                  value={settingsDraft.facebookUrl || ''}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, facebookUrl: e.target.value })
                  }
                  placeholder="https://facebook.com/..."
                  className="w-full min-h-[42px] bg-[#080808] border border-[#2A2A2A] px-3 py-2 text-sm text-[#F7F3E9]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs uppercase tracking-wider text-[#F7F3E9]/75">
                  TikTok URL
                </label>
                <input
                  type="url"
                  value={settingsDraft.tiktokUrl || ''}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, tiktokUrl: e.target.value })
                  }
                  placeholder="https://tiktok.com/@..."
                  className="w-full min-h-[42px] bg-[#080808] border border-[#2A2A2A] px-3 py-2 text-sm text-[#F7F3E9]"
                />
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-[#222222]">
              <p className="text-xs uppercase tracking-widest text-[#D4AF37]">
                Editable Opening Hours
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {settingsDraft.openingHours.map((entry, index) => (
                  <div
                    key={entry.day}
                    className="bg-[#080808] border border-[#222222] p-3 flex items-center gap-3"
                  >
                    <span className="w-24 text-xs font-medium">{entry.day}</span>
                    <input
                      type="text"
                      value={entry.hours}
                      onChange={(e) => {
                        const updated = [...settingsDraft.openingHours];
                        updated[index] = { ...entry, hours: e.target.value };
                        setSettingsDraft({ ...settingsDraft, openingHours: updated });
                      }}
                      className="flex-1 bg-[#111111] border border-[#2A2A2A] px-2.5 py-1.5 text-xs font-mono text-[#F7F3E9]"
                    />
                    <label className="inline-flex items-center gap-1 text-xs">
                      <input
                        type="checkbox"
                        checked={entry.isOpen}
                        onChange={(e) => {
                          const updated = [...settingsDraft.openingHours];
                          updated[index] = { ...entry, isOpen: e.target.checked };
                          setSettingsDraft({ ...settingsDraft, openingHours: updated });
                        }}
                        className="accent-[#D4AF37]"
                      />
                      <span>Open</span>
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={busyAction}
              className="min-h-[44px] px-6 py-3 bg-[#D4AF37] hover:bg-[#E7C66A] text-[#080808] text-xs font-semibold uppercase tracking-widest cursor-pointer"
            >
              Save Business Settings
            </button>
          </form>
        )}
      </div>
    </section>
  );
};
