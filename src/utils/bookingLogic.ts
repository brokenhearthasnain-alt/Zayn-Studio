import { Appointment, BookedSlot, BookingStatus, ServiceItem } from '../types/salon';

export const DEFAULT_TIME_SLOTS: string[] = [
  '11:00 AM',
  '12:00 PM',
  '01:00 PM',
  '02:00 PM',
  '03:00 PM',
  '04:00 PM',
  '05:00 PM',
  '06:00 PM',
  '07:00 PM',
  '08:00 PM',
  '09:00 PM',
  '10:00 PM',
];

export function formatPkr(amount: number, isStartingPrice = false): string {
  const safeAmount = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  const formatted = `Rs. ${safeAmount.toLocaleString('en-PK')}`;
  return isStartingPrice ? `From ${formatted}` : formatted;
}

export function calculateBookingTotal(
  selectedServiceIds: string[],
  services: ServiceItem[],
): { totalPricePkr: number; hasStartingPrice: boolean; totalDurationMinutes: number } {
  const selectedSet = new Set(selectedServiceIds);
  let totalPricePkr = 0;
  let hasStartingPrice = false;
  let totalDurationMinutes = 0;

  for (const service of services) {
    if (selectedSet.has(service.id)) {
      totalPricePkr += service.price;
      totalDurationMinutes += service.durationMinutes;
      if (service.isStartingPrice) {
        hasStartingPrice = true;
      }
    }
  }

  return { totalPricePkr, hasStartingPrice, totalDurationMinutes };
}

export function normalizeSlotTimeToken(time: string): string {
  return time.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
}

export function buildSlotId(date: string, barberId: string, time: string): string {
  const cleanDate = date.replace(/[^0-9-]/g, '');
  const cleanBarber = barberId.replace(/[^a-zA-Z0-9_-]/g, '-');
  const cleanTime = normalizeSlotTimeToken(time);
  return `${cleanDate}_${cleanBarber}_${cleanTime}`;
}

export function getAvailableTimeSlots(
  date: string,
  barberId: string,
  bookedSlots: BookedSlot[],
  allSlots: string[] = DEFAULT_TIME_SLOTS,
): Array<{ time: string; slotId: string; isBooked: boolean }> {
  const bookedIds = new Set(bookedSlots.map((slot) => slot.id));
  return allSlots.map((time) => {
    const slotId = buildSlotId(date, barberId, time);
    return {
      time,
      slotId,
      isBooked: Boolean(date && barberId && bookedIds.has(slotId)),
    };
  });
}

export function generateBookingReference(now: Date = new Date()): string {
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `AHS-${yy}${mm}${dd}-${suffix}`;
}

export function formatPakistanPhoneForWhatsApp(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('92')) return digits;
  if (digits.startsWith('0')) return `92${digits.slice(1)}`;
  return `92${digits}`;
}

export function formatTelHref(rawPhone: string): string {
  const wa = formatPakistanPhoneForWhatsApp(rawPhone);
  return wa ? `tel:+${wa}` : 'tel:';
}

export interface WhatsAppMessageInput {
  customerName: string;
  serviceLabel: string;
  hairstyleName: string;
  barberName: string;
  date: string;
  time: string;
  estimatedPricePkr: number;
  referenceCode?: string;
}

export function buildWhatsAppBookingText(input: WhatsAppMessageInput): string {
  const lines = [
    "Assalamualaikum Ali's Hair Saloon. I would like to book an appointment.",
    '',
    `Name: ${input.customerName || 'Guest'}`,
    `Service: ${input.serviceLabel || 'Not selected'}`,
    `Hairstyle: ${input.hairstyleName || 'Barber Recommendation'}`,
    `Barber: ${input.barberName || 'Jalal Soomro'}`,
    `Date: ${input.date || 'TBD'}`,
    `Time: ${input.time || 'TBD'}`,
    `Estimated Price: PKR ${Math.max(0, Math.round(input.estimatedPricePkr)).toLocaleString('en-PK')}`,
  ];
  if (input.referenceCode) {
    lines.push(`Booking Reference: ${input.referenceCode}`);
  }
  lines.push('', 'Please confirm my appointment.');
  return lines.join('\n');
}

export function buildWhatsAppBookingUrl(rawPhone: string, input: WhatsAppMessageInput): string {
  const intlNumber = formatPakistanPhoneForWhatsApp(rawPhone);
  const message = buildWhatsAppBookingText(input);
  return `https://wa.me/${intlNumber}?text=${encodeURIComponent(message)}`;
}

export interface BookingValidationInput {
  customerName: string;
  customerPhone: string;
  serviceIds: string[];
  barberId: string;
  date: string;
  time: string;
  isPackageThreeDay: boolean;
  additionalDates: string[];
  bookedSlots: BookedSlot[];
}

export interface BookingValidationResult {
  valid: boolean;
  errors: Partial<Record<
    'customerName' | 'customerPhone' | 'serviceIds' | 'barberId' | 'date' | 'time' | 'additionalDates',
    string
  >>;
}

export function validateBookingInput(input: BookingValidationInput): BookingValidationResult {
  const errors: BookingValidationResult['errors'] = {};

  if (!input.customerName || input.customerName.trim().length < 2) {
    errors.customerName = 'Please enter your full name (at least 2 characters).';
  }

  const digits = input.customerPhone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 13) {
    errors.customerPhone = 'Please enter a valid Pakistani mobile number (e.g. 03XX XXXXXXX).';
  }

  if (!input.serviceIds || input.serviceIds.length === 0) {
    errors.serviceIds = 'Please select at least one service or package.';
  }

  if (!input.barberId) {
    errors.barberId = 'Please select a barber.';
  }

  if (!input.date || !/^\d{4}-\d{2}-\d{2}$/.test(input.date)) {
    errors.date = 'Please select a valid appointment date.';
  }

  if (!input.time) {
    errors.time = 'Please select an available time slot.';
  } else if (input.date && input.barberId) {
    const slotId = buildSlotId(input.date, input.barberId, input.time);
    if (input.bookedSlots.some((s) => s.id === slotId)) {
      errors.time = 'This time slot has already been booked. Please choose another time.';
    }
  }

  if (input.isPackageThreeDay) {
    const validExtra = input.additionalDates.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d));
    if (validExtra.length < 2) {
      errors.additionalDates = 'Please schedule Day 2 and Day 3 dates for the Three-Day Dulha Grooming Package.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function isValidSafeUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/assets/') || trimmed.startsWith('/src/assets/')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isValidSafeImageSrc(src: string): boolean {
  if (!src || typeof src !== 'string') return false;
  const trimmed = src.trim();
  if (isValidSafeUrl(trimmed)) return true;
  return /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed);
}

export interface DashboardMetrics {
  total: number;
  pending: number;
  confirmed: number;
  completed: number;
  cancelled: number;
  completedRevenuePkr: number;
}

export function calculateDashboardMetrics(appointments: Appointment[]): DashboardMetrics {
  let pending = 0;
  let confirmed = 0;
  let completed = 0;
  let cancelled = 0;
  let completedRevenuePkr = 0;

  for (const appt of appointments) {
    switch (appt.status) {
      case BookingStatus.PENDING:
        pending++;
        break;
      case BookingStatus.CONFIRMED:
        confirmed++;
        break;
      case BookingStatus.COMPLETED:
        completed++;
        completedRevenuePkr += Number.isFinite(appt.totalPricePkr) ? appt.totalPricePkr : 0;
        break;
      case BookingStatus.CANCELLED:
        cancelled++;
        break;
    }
  }

  return {
    total: appointments.length,
    pending,
    confirmed,
    completed,
    cancelled,
    completedRevenuePkr,
  };
}
