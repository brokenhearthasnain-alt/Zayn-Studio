import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DEFAULT_BARBERS,
  DEFAULT_GALLERY,
  DEFAULT_HAIRSTYLES,
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
} from '../data/catalog';
import {
  Appointment,
  BarberProfile,
  BookedSlot,
  BookingStatus,
  BusinessSettings,
  GalleryItem,
  HairstyleItem,
  ServiceItem,
} from '../types/salon';
import { db, handleFirestoreError, OperationType } from './client';

export interface PublicCatalogSnapshot {
  services: ServiceItem[];
  barbers: BarberProfile[];
  hairstyles: HairstyleItem[];
  gallery: GalleryItem[];
  settings: BusinessSettings;
  isLiveSynced: boolean;
}

export async function loadPublicCatalog(): Promise<PublicCatalogSnapshot> {
  try {
    const [servicesSnap, barbersSnap, hairstylesSnap, gallerySnap, settingsSnap] = await Promise.all([
      getDocs(query(collection(db, 'services'), orderBy('sortOrder', 'asc'), limit(100))),
      getDocs(query(collection(db, 'barbers'), orderBy('sortOrder', 'asc'), limit(20))),
      getDocs(query(collection(db, 'hairstyles'), orderBy('sortOrder', 'asc'), limit(100))),
      getDocs(query(collection(db, 'gallery'), limit(100))),
      getDoc(doc(db, 'settings', 'business')),
    ]);

    const services =
      servicesSnap.size > 0
        ? servicesSnap.docs.map((d) => d.data() as ServiceItem)
        : DEFAULT_SERVICES;

    const barbers =
      barbersSnap.size > 0
        ? barbersSnap.docs.map((d) => d.data() as BarberProfile)
        : DEFAULT_BARBERS;

    const hairstyles =
      hairstylesSnap.size > 0
        ? hairstylesSnap.docs.map((d) => d.data() as HairstyleItem)
        : DEFAULT_HAIRSTYLES;

    const gallery =
      gallerySnap.size > 0
        ? gallerySnap.docs.map((d) => d.data() as GalleryItem)
        : DEFAULT_GALLERY;

    const settings = settingsSnap.exists()
      ? (settingsSnap.data() as BusinessSettings)
      : DEFAULT_SETTINGS;

    const isLiveSynced =
      servicesSnap.size > 0 ||
      barbersSnap.size > 0 ||
      hairstylesSnap.size > 0 ||
      gallerySnap.size > 0 ||
      settingsSnap.exists();

    return { services, barbers, hairstyles, gallery, settings, isLiveSynced };
  } catch (error) {
    console.warn('Using bundled default catalog while Firestore catalog loads or is unseeded:', error);
    return {
      services: DEFAULT_SERVICES,
      barbers: DEFAULT_BARBERS,
      hairstyles: DEFAULT_HAIRSTYLES,
      gallery: DEFAULT_GALLERY,
      settings: DEFAULT_SETTINGS,
      isLiveSynced: false,
    };
  }
}

export async function loadBookedSlotsForDate(date: string): Promise<BookedSlot[]> {
  if (!date) return [];
  try {
    const q = query(collection(db, 'slots'), where('date', '==', date), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<BookedSlot, 'id'>),
    }));
  } catch (error) {
    console.warn('Could not fetch slots for date:', date, error);
    return [];
  }
}

export interface CreateAppointmentPayload {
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
  isPackageThreeDay: boolean;
  additionalDates: string[];
  slotId: string;
}

export async function createAppointmentWithSlot(
  payload: CreateAppointmentPayload,
): Promise<{ savedToDb: boolean; appointmentId: string; errorMessage?: string }> {
  const appointmentId = `appt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const batch = writeBatch(db);

  const slotRef = doc(db, 'slots', payload.slotId);
  const apptRef = doc(db, 'appointments', appointmentId);

  batch.set(slotRef, {
    date: payload.date,
    time: payload.time,
    barberId: payload.barberId,
    status: 'booked',
    createdAt: serverTimestamp(),
  });

  batch.set(apptRef, {
    referenceCode: payload.referenceCode,
    customerName: payload.customerName.trim(),
    customerPhone: payload.customerPhone.trim(),
    serviceIds: payload.serviceIds,
    serviceNames: payload.serviceNames,
    hairstyleName: payload.hairstyleName || 'Barber Consultation',
    barberId: payload.barberId,
    barberName: payload.barberName,
    date: payload.date,
    time: payload.time,
    totalPricePkr: payload.totalPricePkr,
    notes: payload.notes.trim(),
    status: BookingStatus.PENDING,
    isPackageThreeDay: payload.isPackageThreeDay,
    additionalDates: payload.additionalDates,
    slotId: payload.slotId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return { savedToDb: true, appointmentId };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('Booking batch failed:', msg);
    return {
      savedToDb: false,
      appointmentId,
      errorMessage: msg.includes('PERMISSION_DENIED') || msg.includes('Missing or insufficient')
        ? 'That time slot may already be reserved or database permissions need configuration. Please confirm via WhatsApp.'
        : 'Unable to save to the booking database right now. Your appointment is awaiting WhatsApp confirmation.',
    };
  }
}

// ==================================================
// ADMIN OPERATIONS (Verified Admin Only via Rules)
// ==================================================

export async function seedDefaultCatalogToFirestore(): Promise<void> {
  const batch = writeBatch(db);

  for (const service of DEFAULT_SERVICES) {
    const ref = doc(db, 'services', service.id);
    batch.set(ref, {
      id: service.id,
      name: service.name,
      category: service.category,
      price: service.price,
      isStartingPrice: service.isStartingPrice,
      durationMinutes: service.durationMinutes,
      description: service.description,
      ...(service.inclusions ? { inclusions: service.inclusions } : {}),
      isFeatured: service.isFeatured,
      isPackage: service.isPackage,
      packageVisits: service.packageVisits,
      ...(service.imageUrl ? { imageUrl: service.imageUrl } : {}),
      sortOrder: service.sortOrder,
      active: service.active,
      updatedAt: serverTimestamp(),
    });
  }

  for (const barber of DEFAULT_BARBERS) {
    const ref = doc(db, 'barbers', barber.id);
    batch.set(ref, {
      id: barber.id,
      name: barber.name,
      role: barber.role,
      bio: barber.bio,
      photoUrl: barber.photoUrl,
      whatsapp: barber.whatsapp,
      phone: barber.phone,
      available: barber.available,
      workingDays: barber.workingDays ?? [],
      sortOrder: barber.sortOrder,
      updatedAt: serverTimestamp(),
    });
  }

  for (const style of DEFAULT_HAIRSTYLES) {
    const ref = doc(db, 'hairstyles', style.id);
    batch.set(ref, {
      id: style.id,
      name: style.name,
      category: style.category,
      secondaryCategories: style.secondaryCategories ?? [],
      description: style.description,
      hairType: style.hairType,
      suggestedPrice: style.suggestedPrice,
      serviceId: style.serviceId,
      imageUrl: style.imageUrl,
      imageAlt: style.imageAlt,
      isCelebrityInspired: style.isCelebrityInspired,
      ...(style.attributionNote ? { attributionNote: style.attributionNote } : {}),
      sortOrder: style.sortOrder,
      updatedAt: serverTimestamp(),
    });
  }

  for (const item of DEFAULT_GALLERY) {
    const ref = doc(db, 'gallery', item.id);
    batch.set(ref, {
      id: item.id,
      title: item.title,
      category: item.category,
      imageUrl: item.imageUrl,
      caption: item.caption,
      featured: item.featured,
      createdAt: serverTimestamp(),
    });
  }

  batch.set(doc(db, 'settings', 'business'), {
    ...DEFAULT_SETTINGS,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'catalog_seed');
  }
}

export async function fetchAllAppointments(): Promise<Appointment[]> {
  try {
    const q = query(collection(db, 'appointments'), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        referenceCode: data.referenceCode,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        serviceIds: data.serviceIds ?? [],
        serviceNames: data.serviceNames ?? [],
        hairstyleName: data.hairstyleName ?? '',
        barberId: data.barberId,
        barberName: data.barberName,
        date: data.date,
        time: data.time,
        totalPricePkr: data.totalPricePkr ?? 0,
        notes: data.notes ?? '',
        status: data.status as BookingStatus,
        isPackageThreeDay: Boolean(data.isPackageThreeDay),
        additionalDates: data.additionalDates ?? [],
        slotId: data.slotId ?? '',
        createdAtIso: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : undefined,
        updatedAtIso: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : undefined,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'appointments');
  }
}

export async function updateAppointmentStatus(
  appointment: Appointment,
  newStatus: BookingStatus,
): Promise<void> {
  try {
    const apptRef = doc(db, 'appointments', appointment.id);
    await updateDoc(apptRef, {
      status: newStatus,
      updatedAt: serverTimestamp(),
    });

    // Release the slot reservation when cancelled so other customers can book
    if (newStatus === BookingStatus.CANCELLED && appointment.slotId) {
      await deleteDoc(doc(db, 'slots', appointment.slotId));
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `appointments/${appointment.id}`);
  }
}

export async function saveServiceItem(service: ServiceItem): Promise<void> {
  try {
    await setDoc(doc(db, 'services', service.id), {
      id: service.id,
      name: service.name,
      category: service.category,
      price: Number(service.price),
      isStartingPrice: Boolean(service.isStartingPrice),
      durationMinutes: Number(service.durationMinutes),
      description: service.description,
      ...(service.inclusions && service.inclusions.length > 0 ? { inclusions: service.inclusions } : {}),
      isFeatured: Boolean(service.isFeatured),
      isPackage: Boolean(service.isPackage),
      packageVisits: Number(service.packageVisits || 1),
      ...(service.imageUrl ? { imageUrl: service.imageUrl } : {}),
      sortOrder: Number(service.sortOrder || 50),
      active: Boolean(service.active),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `services/${service.id}`);
  }
}

export async function deleteServiceItem(serviceId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'services', serviceId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `services/${serviceId}`);
  }
}

export async function saveGalleryItem(item: GalleryItem): Promise<void> {
  try {
    await setDoc(doc(db, 'gallery', item.id), {
      id: item.id,
      title: item.title,
      category: item.category,
      imageUrl: item.imageUrl,
      caption: item.caption,
      featured: Boolean(item.featured),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `gallery/${item.id}`);
  }
}

export async function deleteGalleryItem(itemId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'gallery', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `gallery/${itemId}`);
  }
}

export async function saveHairstyleItem(style: HairstyleItem): Promise<void> {
  try {
    await setDoc(doc(db, 'hairstyles', style.id), {
      id: style.id,
      name: style.name,
      category: style.category,
      secondaryCategories: style.secondaryCategories ?? [],
      description: style.description,
      hairType: style.hairType,
      suggestedPrice: Number(style.suggestedPrice),
      serviceId: style.serviceId,
      imageUrl: style.imageUrl,
      imageAlt: style.imageAlt,
      isCelebrityInspired: Boolean(style.isCelebrityInspired),
      ...(style.attributionNote ? { attributionNote: style.attributionNote } : {}),
      sortOrder: Number(style.sortOrder || 1),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `hairstyles/${style.id}`);
  }
}

export async function saveBarberProfile(barber: BarberProfile): Promise<void> {
  try {
    await setDoc(doc(db, 'barbers', barber.id), {
      id: barber.id,
      name: barber.name,
      role: barber.role,
      bio: barber.bio,
      photoUrl: barber.photoUrl,
      whatsapp: barber.whatsapp,
      phone: barber.phone,
      available: Boolean(barber.available),
      workingDays: barber.workingDays ?? [],
      sortOrder: Number(barber.sortOrder || 1),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `barbers/${barber.id}`);
  }
}

export async function saveBusinessSettings(settings: BusinessSettings): Promise<void> {
  try {
    await setDoc(doc(db, 'settings', 'business'), {
      ...settings,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/business');
  }
}
