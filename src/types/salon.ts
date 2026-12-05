export enum ServiceCategory {
  HAIRCUTS = 'Haircuts',
  BEARD = 'Beard Services',
  GROOMING = 'Grooming Services',
  COMBINED = 'Combined Services',
  PACKAGES = 'Premium Packages',
}

export enum HairstyleCategory {
  ALL = 'All Styles',
  FADE = 'Fade Styles',
  MODERN = 'Modern Styles',
  CLASSIC = 'Classic Styles',
  LONG = 'Long Hairstyles',
  SHORT = 'Short Hairstyles',
  CELEBRITY = 'Celebrity Inspired',
}

export enum GalleryCategory {
  ALL = 'All Work',
  HAIRCUTS = 'Haircut Transformations',
  BEARD = 'Beard Styling',
  BRANDING = 'Salon Branding',
  GROOMING = 'Grooming Results',
  BARBER = 'Barber Work',
}

export enum BookingStatus {
  PENDING = 'Pending',
  CONFIRMED = 'Confirmed',
  COMPLETED = 'Completed',
  CANCELLED = 'Cancelled',
}

export interface ServiceItem {
  id: string;
  name: string;
  category: ServiceCategory;
  price: number;
  isStartingPrice: boolean;
  durationMinutes: number;
  description: string;
  inclusions?: string[];
  isFeatured: boolean;
  isPackage: boolean;
  packageVisits: number;
  imageUrl?: string;
  sortOrder: number;
  active: boolean;
}

export interface BarberProfile {
  id: string;
  name: string;
  role: string;
  bio: string;
  photoUrl: string;
  whatsapp: string;
  phone: string;
  available: boolean;
  workingDays?: string[];
  sortOrder: number;
}

export interface HairstyleItem {
  id: string;
  name: string;
  category: Exclude<HairstyleCategory, HairstyleCategory.ALL>;
  secondaryCategories?: Exclude<HairstyleCategory, HairstyleCategory.ALL>[];
  description: string;
  hairType: string;
  suggestedPrice: number;
  serviceId: string;
  imageUrl: string;
  imageAlt: string;
  isCelebrityInspired: boolean;
  attributionNote?: string;
  sortOrder: number;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: Exclude<GalleryCategory, GalleryCategory.ALL>;
  imageUrl: string;
  caption: string;
  featured: boolean;
}

export interface OpeningHourEntry {
  day: string;
  hours: string;
  isOpen: boolean;
}

export interface BusinessSettings {
  businessName: string;
  tagline: string;
  city: string;
  addressLabel: string;
  googleMapsUrl: string;
  jalalName: string;
  jalalRole: string;
  jalalWhatsapp: string;
  jalalPhone: string;
  salonWhatsapp: string;
  salonPhone: string;
  openingHours: OpeningHourEntry[];
  instagramUrl?: string;
  facebookUrl?: string;
  tiktokUrl?: string;
}

export interface BookedSlot {
  id: string;
  date: string;
  time: string;
  barberId: string;
  status: 'booked';
}

export interface Appointment {
  id: string;
  referenceCode: string;
  customerName: string;
  customerPhone: string;
  serviceIds: string[];
  serviceNames: string[];
  hairstyleName: string;
  barberId: string;
  barberName: string;
  date: string;
  time: string;
  totalPricePkr: number;
  notes: string;
  status: BookingStatus;
  isPackageThreeDay: boolean;
  additionalDates: string[];
  slotId: string;
  createdAtIso?: string;
  updatedAtIso?: string;
}

export type ActivePage =
  | 'home'
  | 'services'
  | 'hairstyles'
  | 'gallery'
  | 'booking'
  | 'contact'
  | 'admin';
