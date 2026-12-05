import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSlotId,
  buildWhatsAppBookingUrl,
  calculateBookingTotal,
  calculateDashboardMetrics,
  formatPakistanPhoneForWhatsApp,
  formatPkr,
  formatTelHref,
  generateBookingReference,
  getAvailableTimeSlots,
  isValidSafeUrl,
  validateBookingInput,
} from './bookingLogic';
import { Appointment, BookingStatus, ServiceCategory, ServiceItem } from '../types/salon';
import {
  BRAND_ASSETS,
  DEFAULT_GALLERY,
  DEFAULT_HAIRSTYLES,
  DEFAULT_SERVICES,
  STUDIO_PHOTOS,
  ZAYN_2014_FEATURED,
} from '../data/catalog';

const sampleServices: ServiceItem[] = [
  {
    id: 'skin-fade',
    name: 'Skin Fade',
    category: ServiceCategory.HAIRCUTS,
    price: 1200,
    isStartingPrice: false,
    durationMinutes: 40,
    description: 'Precision skin fade',
    isFeatured: true,
    isPackage: false,
    packageVisits: 1,
    sortOrder: 1,
    active: true,
  },
  {
    id: 'hair-color',
    name: 'Hair Color',
    category: ServiceCategory.GROOMING,
    price: 1500,
    isStartingPrice: true,
    durationMinutes: 45,
    description: 'Starting price',
    isFeatured: false,
    isPackage: false,
    packageVisits: 1,
    sortOrder: 2,
    active: true,
  },
];

test('formatPkr handles standard and starting prices', () => {
  assert.equal(formatPkr(1200), 'Rs. 1,200');
  assert.equal(formatPkr(1500, true), 'From Rs. 1,500');
});

test('calculateBookingTotal sums prices, duration, and tracks starting price', () => {
  const result = calculateBookingTotal(['skin-fade', 'hair-color'], sampleServices);
  assert.equal(result.totalPricePkr, 2700);
  assert.equal(result.totalDurationMinutes, 85);
  assert.equal(result.hasStartingPrice, true);
});

test('formatPakistanPhoneForWhatsApp normalizes local PK numbers', () => {
  assert.equal(formatPakistanPhoneForWhatsApp('0312 3457455'), '923123457455');
  assert.equal(formatPakistanPhoneForWhatsApp('0336 3468816'), '923363468816');
  assert.equal(formatTelHref('0312 3457455'), 'tel:+923123457455');
});

test('buildWhatsAppBookingUrl encodes required greeting and booking fields', () => {
  const url = buildWhatsAppBookingUrl('0312 3457455', {
    customerName: 'Bilal Ahmed',
    serviceLabel: 'Skin Fade',
    hairstyleName: 'Wolf Cut',
    barberName: 'Jalal Soomro',
    date: '2026-12-15',
    time: '04:00 PM',
    estimatedPricePkr: 1500,
    referenceCode: 'AHS-261215-TEST',
  });
  assert.ok(url.startsWith('https://wa.me/923123457455?text='));
  const decoded = decodeURIComponent(url.split('?text=')[1]);
  assert.ok(decoded.includes("Assalamualaikum Ali's Hair Saloon."));
  assert.ok(decoded.includes('Name: Bilal Ahmed'));
  assert.ok(decoded.includes('Estimated Price: PKR 1,500'));
});

test('getAvailableTimeSlots prevents double booking on taken slotId', () => {
  const slotId = buildSlotId('2026-12-15', 'jalal-soomro', '04:00 PM');
  const slots = getAvailableTimeSlots('2026-12-15', 'jalal-soomro', [
    { id: slotId, date: '2026-12-15', time: '04:00 PM', barberId: 'jalal-soomro', status: 'booked' },
  ]);
  const fourPm = slots.find((s) => s.time === '04:00 PM');
  const fivePm = slots.find((s) => s.time === '05:00 PM');
  assert.equal(fourPm?.isBooked, true);
  assert.equal(fivePm?.isBooked, false);
});

test('validateBookingInput rejects missing fields, double-booked slots, and incomplete 3-day Dulha dates', () => {
  const takenSlotId = buildSlotId('2026-12-15', 'jalal-soomro', '04:00 PM');
  const bad = validateBookingInput({
    customerName: 'A',
    customerPhone: '123',
    serviceIds: [],
    barberId: 'jalal-soomro',
    date: '2026-12-15',
    time: '04:00 PM',
    isPackageThreeDay: true,
    additionalDates: ['2026-12-16'],
    bookedSlots: [{ id: takenSlotId, date: '2026-12-15', time: '04:00 PM', barberId: 'jalal-soomro', status: 'booked' }],
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.customerName);
  assert.ok(bad.errors.customerPhone);
  assert.ok(bad.errors.serviceIds);
  assert.ok(bad.errors.time);
  assert.ok(bad.errors.additionalDates);
});

test('generateBookingReference matches AHS pattern', () => {
  const ref = generateBookingReference(new Date('2026-12-05T12:00:00Z'));
  assert.match(ref, /^AHS-261205-[A-Z0-9]{4}$/);
});

test('calculateDashboardMetrics counts statuses and sums completed revenue only', () => {
  const appts: Appointment[] = [
    {
      id: '1', referenceCode: 'AHS-1', customerName: 'Ali', customerPhone: '03001234567',
      serviceIds: ['skin-fade'], serviceNames: ['Skin Fade'], hairstyleName: 'Skin Fade',
      barberId: 'jalal-soomro', barberName: 'Jalal Soomro', date: '2026-12-05', time: '02:00 PM',
      totalPricePkr: 1200, notes: '', status: BookingStatus.COMPLETED, isPackageThreeDay: false,
      additionalDates: [], slotId: 's1',
    },
    {
      id: '2', referenceCode: 'AHS-2', customerName: 'Zain', customerPhone: '03001234568',
      serviceIds: ['wolf-cut'], serviceNames: ['Wolf Cut'], hairstyleName: 'Wolf Cut',
      barberId: 'jalal-soomro', barberName: 'Jalal Soomro', date: '2026-12-05', time: '03:00 PM',
      totalPricePkr: 1500, notes: '', status: BookingStatus.PENDING, isPackageThreeDay: false,
      additionalDates: [], slotId: 's2',
    },
    {
      id: '3', referenceCode: 'AHS-3', customerName: 'Hamza', customerPhone: '03001234569',
      serviceIds: ['buzz-cut'], serviceNames: ['Buzz Cut'], hairstyleName: 'Buzz Cut',
      barberId: 'jalal-soomro', barberName: 'Jalal Soomro', date: '2026-12-05', time: '04:00 PM',
      totalPricePkr: 800, notes: '', status: BookingStatus.CANCELLED, isPackageThreeDay: false,
      additionalDates: [], slotId: 's3',
    },
  ];
  const metrics = calculateDashboardMetrics(appts);
  assert.equal(metrics.total, 3);
  assert.equal(metrics.completed, 1);
  assert.equal(metrics.pending, 1);
  assert.equal(metrics.cancelled, 1);
  assert.equal(metrics.completedRevenuePkr, 1200);
});

test('isValidSafeUrl blocks javascript: scheme and allows https and local assets', () => {
  assert.equal(isValidSafeUrl('javascript:alert(1)'), false);
  assert.equal(isValidSafeUrl('https://maps.app.goo.gl/9hTzCjL3gZLPYN3k6'), true);
  assert.equal(isValidSafeUrl('/assets/aistudio/585aa001-c46e-4d5c-a05b-4faa0ae22c12_6dd9f830.png'), true);
  assert.equal(isValidSafeUrl('/src/assets/images/hero_barbershop_craft_1796505754898.jpg'), true);
});

test('catalog enforces zero repeated images globally across Hero, Services, Hairstyles, Spotlight, and Gallery', () => {
  const stylePhotos = DEFAULT_HAIRSTYLES.map((h) => h.imageUrl).filter(Boolean);
  assert.equal(stylePhotos.length, DEFAULT_HAIRSTYLES.length, 'Every hairstyle must have an assigned photo URL');
  assert.equal(new Set(stylePhotos).size, stylePhotos.length, 'Duplicate photo found in DEFAULT_HAIRSTYLES');

  const servicePhotos = DEFAULT_SERVICES.map((s) => s.imageUrl).filter(Boolean) as string[];
  assert.equal(new Set(servicePhotos).size, servicePhotos.length, 'Duplicate photo found in DEFAULT_SERVICES');

  const galleryPhotos = DEFAULT_GALLERY.map((g) => g.imageUrl).filter(Boolean);
  assert.equal(new Set(galleryPhotos).size, galleryPhotos.length, 'Duplicate photo found in DEFAULT_GALLERY');
  assert.ok(DEFAULT_HAIRSTYLES.length >= 21, 'All 20 named cuts plus Zayn inspired cut must exist');

  const globalImages = [
    BRAND_ASSETS.emblemLogo,
    BRAND_ASSETS.heroCrest,
    STUDIO_PHOTOS.heroBarbershopCraft,
    ZAYN_2014_FEATURED.primaryPhotoUrl,
    ZAYN_2014_FEATURED.profilePhotoUrl,
    ...servicePhotos,
    ...stylePhotos,
    ...galleryPhotos,
  ];
  assert.equal(
    new Set(globalImages).size,
    globalImages.length,
    'Cross-section duplicate photo detected across Hero/Services/Hairstyles/Spotlight/Gallery',
  );
});
