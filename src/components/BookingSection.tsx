import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  MessageCircle,
  Phone,
  Scissors,
  UserCheck,
} from 'lucide-react';
import { createAppointmentWithSlot, loadBookedSlotsForDate } from '../firebase/repository';
import { BrandLogo } from './BrandLogo';
import {
  BarberProfile,
  BookedSlot,
  BusinessSettings,
  HairstyleItem,
  ServiceItem,
} from '../types/salon';
import {
  buildSlotId,
  buildWhatsAppBookingUrl,
  calculateBookingTotal,
  DEFAULT_TIME_SLOTS,
  formatPkr,
  formatTelHref,
  generateBookingReference,
  getAvailableTimeSlots,
  validateBookingInput,
} from '../utils/bookingLogic';

interface BookingSectionProps {
  services: ServiceItem[];
  hairstyles: HairstyleItem[];
  barbers: BarberProfile[];
  settings: BusinessSettings;
  preselectedServiceIds: string[];
  preselectedHairstyleName: string;
  preselectedBarberId: string;
  onClearPreselection?: () => void;
}

interface ConfirmedReceipt {
  referenceCode: string;
  customerName: string;
  customerPhone: string;
  serviceNames: string[];
  hairstyleName: string;
  barberName: string;
  date: string;
  time: string;
  additionalDates: string[];
  totalPricePkr: number;
  hasStartingPrice: boolean;
  savedToDb: boolean;
  dbNotice?: string;
}

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const BookingSection: React.FC<BookingSectionProps> = ({
  services,
  hairstyles,
  barbers,
  settings,
  preselectedServiceIds,
  preselectedHairstyleName,
  preselectedBarberId,
}) => {
  const activeServices = useMemo(
    () => services.filter((s) => s.active).sort((a, b) => a.sortOrder - b.sortOrder),
    [services],
  );

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>(['skin-fade']);
  const [hairstyleName, setHairstyleName] = useState('Barber Recommendation');
  const [barberId, setBarberId] = useState('jalal-soomro');
  const [date, setDate] = useState(getTodayIsoDate());
  const [time, setTime] = useState('');
  const [day2Date, setDay2Date] = useState('');
  const [day3Date, setDay3Date] = useState('');
  const [notes, setNotes] = useState('');

  const [bookedSlots, setBookedSlots] = useState<BookedSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<ConfirmedReceipt | null>(null);

  // Sync incoming pre-selections from Services / Hairstyles / Barber buttons
  useEffect(() => {
    if (preselectedServiceIds.length > 0) {
      setSelectedServiceIds(preselectedServiceIds);
      setReceipt(null);
    }
  }, [preselectedServiceIds]);

  useEffect(() => {
    if (preselectedHairstyleName) {
      setHairstyleName(preselectedHairstyleName);
      setReceipt(null);
    }
  }, [preselectedHairstyleName]);

  useEffect(() => {
    if (preselectedBarberId) {
      setBarberId(preselectedBarberId);
      setReceipt(null);
    }
  }, [preselectedBarberId]);

  // Fetch booked slots whenever date changes
  useEffect(() => {
    let active = true;
    if (!date) return;
    setLoadingSlots(true);
    loadBookedSlotsForDate(date)
      .then((slots) => {
        if (!active) return;
        setBookedSlots(slots);
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });
    return () => {
      active = false;
    };
  }, [date]);

  const selectedServices = useMemo(
    () => activeServices.filter((s) => selectedServiceIds.includes(s.id)),
    [activeServices, selectedServiceIds],
  );

  const isThreeDayPackageSelected = useMemo(
    () => selectedServices.some((s) => s.packageVisits >= 3),
    [selectedServices],
  );

  const { totalPricePkr, hasStartingPrice, totalDurationMinutes } = useMemo(
    () => calculateBookingTotal(selectedServiceIds, activeServices),
    [activeServices, selectedServiceIds],
  );

  const selectedBarber = useMemo(
    () => barbers.find((b) => b.id === barberId) || barbers[0],
    [barbers, barberId],
  );

  const slotOptions = useMemo(
    () => getAvailableTimeSlots(date, barberId, bookedSlots, DEFAULT_TIME_SLOTS),
    [date, barberId, bookedSlots],
  );

  // Clear selected time if it becomes booked for the selected barber/date
  useEffect(() => {
    if (!time) return;
    const match = slotOptions.find((s) => s.time === time);
    if (match?.isBooked) {
      setTime('');
    }
  }, [slotOptions, time]);

  const toggleService = (id: string) => {
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
    setFormErrors((prev) => ({ ...prev, serviceIds: '' }));
  };

  const serviceLabel = useMemo(
    () => selectedServices.map((s) => s.name).join(', '),
    [selectedServices],
  );

  const liveWhatsAppPayload = useMemo(
    () => ({
      customerName: customerName || 'Guest',
      serviceLabel: serviceLabel || 'Consultation',
      hairstyleName: hairstyleName || 'Barber Recommendation',
      barberName: selectedBarber?.name || 'Jalal Soomro',
      date,
      time: time || 'Flexible',
      estimatedPricePkr: totalPricePkr,
    }),
    [customerName, serviceLabel, hairstyleName, selectedBarber, date, time, totalPricePkr],
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const additionalDates = isThreeDayPackageSelected
      ? [day2Date, day3Date].filter(Boolean)
      : [];

    const validation = validateBookingInput({
      customerName,
      customerPhone,
      serviceIds: selectedServiceIds,
      barberId,
      date,
      time,
      isPackageThreeDay: isThreeDayPackageSelected,
      additionalDates,
      bookedSlots,
    });

    if (!validation.valid) {
      setFormErrors(validation.errors as Record<string, string>);
      return;
    }

    setFormErrors({});
    setSubmitting(true);

    const referenceCode = generateBookingReference();
    const slotId = buildSlotId(date, barberId, time);
    const serviceNames = selectedServices.map((s) => s.name);

    const result = await createAppointmentWithSlot({
      referenceCode,
      customerName,
      customerPhone,
      serviceIds: selectedServiceIds,
      serviceNames,
      hairstyleName,
      barberId,
      barberName: selectedBarber?.name || 'Jalal Soomro',
      date,
      time,
      totalPricePkr,
      notes,
      isPackageThreeDay: isThreeDayPackageSelected,
      additionalDates,
      slotId,
    });

    // Update local slot list immediately so double booking is blocked in UI too
    if (result.savedToDb) {
      setBookedSlots((prev) => [
        ...prev,
        { id: slotId, date, time, barberId, status: 'booked' },
      ]);
    }

    setReceipt({
      referenceCode,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      serviceNames,
      hairstyleName,
      barberName: selectedBarber?.name || 'Jalal Soomro',
      date,
      time,
      additionalDates,
      totalPricePkr,
      hasStartingPrice,
      savedToDb: result.savedToDb,
      dbNotice: result.errorMessage,
    });

    setSubmitting(false);
    window.setTimeout(() => {
      document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  return (
    <section id="booking" className="py-16 lg:py-24 bg-[#0B0B0B] border-b border-[#202020] scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs uppercase tracking-[0.2em] text-[#D4AF37]">
              Appointment Reservation
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F7F3E9] text-balance">
              Book Your Grooming Session
            </h2>
            <p className="text-sm text-[#F7F3E9]/75 leading-relaxed">
              Choose your services, signature hairstyle, preferred barber, and available time slot.
              Confirm online and send your booking details directly via WhatsApp.
            </p>
          </div>

          {/* Direct Booking Contact Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={buildWhatsAppBookingUrl(settings.jalalWhatsapp, liveWhatsAppPayload)}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-5 py-2.5 bg-[#111111] border border-[#D4AF37]/50 hover:bg-[#D4AF37] hover:text-[#080808] text-[#E7C66A] text-xs font-semibold tracking-widest uppercase inline-flex items-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>BOOK WITH JALAL</span>
            </a>

            <a
              href={buildWhatsAppBookingUrl(settings.salonWhatsapp, liveWhatsAppPayload)}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-5 py-2.5 bg-[#111111] border border-[#D4AF37]/50 hover:bg-[#D4AF37] hover:text-[#080808] text-[#E7C66A] text-xs font-semibold tracking-widest uppercase inline-flex items-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>BOOK WITH ALI HAIR SALOON</span>
            </a>
          </div>
        </div>

        {/* CONFIRMATION STATE OR BOOKING FORM */}
        {receipt ? (
          <div
            data-testid="booking-confirmation"
            className="bg-[#111111] border border-[#D4AF37]/45 p-6 sm:p-10 max-w-3xl mx-auto space-y-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-5 border-b border-[#242424] pb-6">
              <BrandLogo
                alt="Ali's Hair Saloon emblem"
                sizeClassName="w-16 h-16 sm:w-20 sm:h-20"
              />
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#E7C66A]">
                  <CheckCircle2 className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                  <span>
                    {receipt.savedToDb
                      ? 'Pending — Saved to Salon Schedule'
                      : 'Awaiting WhatsApp Confirmation'}
                  </span>
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F7F3E9]">
                  Booking Reference:{' '}
                  <span className="font-mono text-[#E7C66A]">{receipt.referenceCode}</span>
                </h3>
              </div>
            </div>

            {!receipt.savedToDb && (
              <div className="bg-[#1C1507] border border-[#D4AF37]/50 p-4 flex items-start gap-3 text-sm text-[#F7F3E9]/90">
                <AlertCircle className="w-5 h-5 text-[#E7C66A] shrink-0 mt-0.5" aria-hidden="true" />
                <p>
                  {receipt.dbNotice ||
                    'Database confirmation is unavailable right now. Your appointment is awaiting WhatsApp confirmation—please tap a WhatsApp button below to send your details.'}
                </p>
              </div>
            )}

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
              <div>
                <dt className="text-xs uppercase tracking-widest text-[#F7F3E9]/55">Customer</dt>
                <dd className="mt-1 font-medium text-[#F7F3E9]">{receipt.customerName}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-widest text-[#F7F3E9]/55">Mobile Number</dt>
                <dd className="mt-1 font-mono tabular-nums text-[#F7F3E9]">
                  {receipt.customerPhone}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-widest text-[#F7F3E9]/55">Services</dt>
                <dd className="mt-1 text-[#F7F3E9]">{receipt.serviceNames.join(', ')}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-widest text-[#F7F3E9]/55">Hairstyle</dt>
                <dd className="mt-1 text-[#F7F3E9]">{receipt.hairstyleName}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-widest text-[#F7F3E9]/55">Barber</dt>
                <dd className="mt-1 text-[#F7F3E9]">{receipt.barberName}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-widest text-[#F7F3E9]/55">Date &amp; Time</dt>
                <dd className="mt-1 font-mono tabular-nums text-[#E7C66A]">
                  {receipt.date} · {receipt.time}
                </dd>
              </div>
              {receipt.additionalDates.length > 0 && (
                <div className="sm:col-span-2">
                  <dt className="text-xs uppercase tracking-widest text-[#F7F3E9]/55">
                    3-Day Dulha Package Follow-Up Visits
                  </dt>
                  <dd className="mt-1 font-mono tabular-nums text-[#F7F3E9]">
                    Day 2: {receipt.additionalDates[0]} · Day 3: {receipt.additionalDates[1]}
                  </dd>
                </div>
              )}
              <div className="sm:col-span-2 pt-3 border-t border-[#242424] flex items-center justify-between">
                <dt className="text-xs uppercase tracking-widest text-[#F7F3E9]/65">
                  Estimated Total
                </dt>
                <dd className="font-mono tabular-nums text-2xl font-semibold text-[#E7C66A]">
                  {formatPkr(receipt.totalPricePkr, receipt.hasStartingPrice)}
                </dd>
              </div>
            </dl>

            <div className="space-y-3 pt-2">
              <p className="text-xs uppercase tracking-widest text-[#D4AF37]">
                Send Direct WhatsApp Confirmation
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={buildWhatsAppBookingUrl(settings.jalalWhatsapp, {
                    customerName: receipt.customerName,
                    serviceLabel: receipt.serviceNames.join(', '),
                    hairstyleName: receipt.hairstyleName,
                    barberName: receipt.barberName,
                    date: receipt.date,
                    time: receipt.time,
                    estimatedPricePkr: receipt.totalPricePkr,
                    referenceCode: receipt.referenceCode,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[46px] px-5 py-3 bg-[#D4AF37] hover:bg-[#E7C66A] text-[#080808] text-xs font-semibold tracking-widest uppercase inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>BOOK WITH JALAL</span>
                </a>

                <a
                  href={buildWhatsAppBookingUrl(settings.salonWhatsapp, {
                    customerName: receipt.customerName,
                    serviceLabel: receipt.serviceNames.join(', '),
                    hairstyleName: receipt.hairstyleName,
                    barberName: receipt.barberName,
                    date: receipt.date,
                    time: receipt.time,
                    estimatedPricePkr: receipt.totalPricePkr,
                    referenceCode: receipt.referenceCode,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[46px] px-5 py-3 border border-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#080808] text-[#E7C66A] text-xs font-semibold tracking-widest uppercase inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>BOOK WITH ALI HAIR SALOON</span>
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <a
                  href={formatTelHref(settings.jalalPhone)}
                  className="min-h-[42px] px-4 py-2 border border-[#282828] hover:border-[#D4AF37]/50 text-[#F7F3E9]/85 text-xs font-medium tracking-wider uppercase inline-flex items-center justify-center gap-2"
                >
                  <Phone className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                  <span>Call Jalal: {settings.jalalPhone}</span>
                </a>
                <a
                  href={formatTelHref(settings.salonPhone)}
                  className="min-h-[42px] px-4 py-2 border border-[#282828] hover:border-[#D4AF37]/50 text-[#F7F3E9]/85 text-xs font-medium tracking-wider uppercase inline-flex items-center justify-center gap-2"
                >
                  <Phone className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                  <span>Call Salon: {settings.salonPhone}</span>
                </a>
              </div>
            </div>

            <div className="pt-4 border-t border-[#242424]">
              <button
                type="button"
                onClick={() => {
                  setReceipt(null);
                  setTime('');
                }}
                className="min-h-[42px] px-5 py-2.5 border border-[#303030] hover:border-[#D4AF37] text-[#F7F3E9]/85 text-xs font-semibold tracking-widest uppercase cursor-pointer"
              >
                Book Another Appointment
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* Left 8 Columns: Interactive Booking Inputs */}
            <div className="lg:col-span-8 bg-[#111111] border border-[#222222] p-6 sm:p-8 space-y-8">
              {/* Step 1: Customer Details */}
              <div className="space-y-4">
                <h3 className="font-display text-xl text-[#F7F3E9] border-b border-[#222222] pb-3">
                  01. Your Contact Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="booking-fullname"
                      className="block text-xs uppercase tracking-widest text-[#F7F3E9]/80"
                    >
                      Full Name
                    </label>
                    <input
                      id="booking-fullname"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => {
                        setCustomerName(e.target.value);
                        setFormErrors((prev) => ({ ...prev, customerName: '' }));
                      }}
                      placeholder="e.g. Hamza Khan"
                      className="w-full min-h-[44px] bg-[#080808] border border-[#2A2A2A] focus:border-[#D4AF37] px-3.5 py-2.5 text-sm text-[#F7F3E9] placeholder:text-[#F7F3E9]/35 focus:outline-none"
                    />
                    {formErrors.customerName && (
                      <p className="text-xs text-red-400">{formErrors.customerName}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="booking-phone"
                      className="block text-xs uppercase tracking-widest text-[#F7F3E9]/80"
                    >
                      Mobile Number
                    </label>
                    <input
                      id="booking-phone"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => {
                        setCustomerPhone(e.target.value);
                        setFormErrors((prev) => ({ ...prev, customerPhone: '' }));
                      }}
                      placeholder="e.g. 0300 1234567"
                      className="w-full min-h-[44px] bg-[#080808] border border-[#2A2A2A] focus:border-[#D4AF37] px-3.5 py-2.5 text-sm font-mono text-[#F7F3E9] placeholder:text-[#F7F3E9]/35 focus:outline-none"
                    />
                    {formErrors.customerPhone && (
                      <p className="text-xs text-red-400">{formErrors.customerPhone}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Step 2: Select Services */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#222222] pb-3">
                  <h3 className="font-display text-xl text-[#F7F3E9]">
                    02. Select Services &amp; Packages
                  </h3>
                  <span className="text-xs text-[#E7C66A] tabular-nums">
                    {selectedServiceIds.length} selected
                  </span>
                </div>

                {formErrors.serviceIds && (
                  <p className="text-xs text-red-400">{formErrors.serviceIds}</p>
                )}

                <div className="max-h-80 overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeServices.map((service) => {
                    const checked = selectedServiceIds.includes(service.id);
                    return (
                      <label
                        key={service.id}
                        className={`min-h-[48px] p-3 border flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                          checked
                            ? 'bg-[#19150B] border-[#D4AF37] text-[#F7F3E9]'
                            : 'bg-[#0A0A0A] border-[#222222] text-[#F7F3E9]/80 hover:border-[#3A3A3A]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleService(service.id)}
                            className="accent-[#D4AF37] w-4 h-4 shrink-0"
                          />
                          <div className="min-w-0">
                            <span className="text-xs font-medium block truncate">
                              {service.name}
                            </span>
                            <span className="text-[11px] text-[#F7F3E9]/50 block">
                              {service.category} · {service.durationMinutes}m
                            </span>
                          </div>
                        </div>
                        <span className="font-mono tabular-nums text-xs text-[#E7C66A] shrink-0">
                          {formatPkr(service.price, service.isStartingPrice)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: Select Hairstyle & Barber */}
              <div className="space-y-4">
                <h3 className="font-display text-xl text-[#F7F3E9] border-b border-[#222222] pb-3">
                  03. Hairstyle &amp; Barber Preference
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="booking-hairstyle"
                      className="block text-xs uppercase tracking-widest text-[#F7F3E9]/80"
                    >
                      Select Hairstyle
                    </label>
                    <select
                      id="booking-hairstyle"
                      value={hairstyleName}
                      onChange={(e) => setHairstyleName(e.target.value)}
                      className="w-full min-h-[44px] bg-[#080808] border border-[#2A2A2A] focus:border-[#D4AF37] px-3.5 py-2.5 text-sm text-[#F7F3E9] focus:outline-none"
                    >
                      <option value="Barber Recommendation">Barber Recommendation</option>
                      {hairstyles.map((style) => (
                        <option key={style.id} value={style.name}>
                          {style.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="booking-barber"
                      className="block text-xs uppercase tracking-widest text-[#F7F3E9]/80"
                    >
                      Select Barber
                    </label>
                    <select
                      id="booking-barber"
                      value={barberId}
                      onChange={(e) => setBarberId(e.target.value)}
                      className="w-full min-h-[44px] bg-[#080808] border border-[#2A2A2A] focus:border-[#D4AF37] px-3.5 py-2.5 text-sm text-[#F7F3E9] focus:outline-none"
                    >
                      {barbers.map((b) => (
                        <option key={b.id} value={b.id} disabled={!b.available}>
                          {b.name} {!b.available ? '(Unavailable)' : ''}
                        </option>
                      ))}
                    </select>
                    {formErrors.barberId && (
                      <p className="text-xs text-red-400">{formErrors.barberId}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Step 4: Date & Available Time Slots */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-[#222222] pb-3">
                  <h3 className="font-display text-xl text-[#F7F3E9]">
                    04. Appointment Date &amp; Available Time
                  </h3>
                  {loadingSlots && (
                    <span className="text-xs text-[#D4AF37]">Checking availability...</span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="booking-date"
                      className="block text-xs uppercase tracking-widest text-[#F7F3E9]/80"
                    >
                      {isThreeDayPackageSelected ? 'Day 1 Visit Date' : 'Appointment Date'}
                    </label>
                    <input
                      id="booking-date"
                      type="date"
                      min={getTodayIsoDate()}
                      value={date}
                      onChange={(e) => {
                        setDate(e.target.value);
                        setFormErrors((prev) => ({ ...prev, date: '' }));
                      }}
                      className="w-full min-h-[44px] bg-[#080808] border border-[#2A2A2A] focus:border-[#D4AF37] px-3.5 py-2.5 text-sm font-mono text-[#F7F3E9] focus:outline-none"
                    />
                    {formErrors.date && (
                      <p className="text-xs text-red-400">{formErrors.date}</p>
                    )}
                  </div>
                </div>

                {/* 3-Day Dulha Visit Scheduler */}
                {isThreeDayPackageSelected && (
                  <div className="bg-[#0B0B0B] border border-[#D4AF37]/40 p-4 space-y-4">
                    <p className="text-xs uppercase tracking-widest text-[#E7C66A]">
                      Three-Day Dulha Grooming Schedule
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="dulha-day2"
                          className="block text-xs uppercase tracking-wider text-[#F7F3E9]/80"
                        >
                          Day 2 Visit Date (Facial &amp; Color)
                        </label>
                        <input
                          id="dulha-day2"
                          type="date"
                          min={date || getTodayIsoDate()}
                          value={day2Date}
                          onChange={(e) => {
                            setDay2Date(e.target.value);
                            setFormErrors((prev) => ({ ...prev, additionalDates: '' }));
                          }}
                          className="w-full min-h-[42px] bg-[#080808] border border-[#2A2A2A] focus:border-[#D4AF37] px-3 py-2 text-sm font-mono text-[#F7F3E9]"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label
                          htmlFor="dulha-day3"
                          className="block text-xs uppercase tracking-wider text-[#F7F3E9]/80"
                        >
                          Day 3 Event-Day Visit Date
                        </label>
                        <input
                          id="dulha-day3"
                          type="date"
                          min={day2Date || date || getTodayIsoDate()}
                          value={day3Date}
                          onChange={(e) => {
                            setDay3Date(e.target.value);
                            setFormErrors((prev) => ({ ...prev, additionalDates: '' }));
                          }}
                          className="w-full min-h-[42px] bg-[#080808] border border-[#2A2A2A] focus:border-[#D4AF37] px-3 py-2 text-sm font-mono text-[#F7F3E9]"
                        />
                      </div>
                    </div>
                    {formErrors.additionalDates && (
                      <p className="text-xs text-red-400">{formErrors.additionalDates}</p>
                    )}
                  </div>
                )}

                {/* Time Slots Grid */}
                <div className="space-y-2">
                  <span className="block text-xs uppercase tracking-widest text-[#F7F3E9]/80">
                    Available Time Slots for {selectedBarber?.name}
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                    {slotOptions.map((slot) => {
                      const isSelected = time === slot.time;
                      return (
                        <button
                          key={slot.slotId}
                          type="button"
                          disabled={slot.isBooked}
                          onClick={() => {
                            setTime(slot.time);
                            setFormErrors((prev) => ({ ...prev, time: '' }));
                          }}
                          className={`min-h-[42px] px-3 py-2 text-xs font-mono tabular-nums border transition-colors ${
                            slot.isBooked
                              ? 'bg-[#090909] border-[#1D1D1D] text-[#F7F3E9]/30 line-through cursor-not-allowed'
                              : isSelected
                              ? 'bg-[#D4AF37] border-[#D4AF37] text-[#080808] font-semibold cursor-pointer'
                              : 'bg-[#080808] border-[#2A2A2A] text-[#F7F3E9]/85 hover:border-[#D4AF37] cursor-pointer'
                          }`}
                        >
                          {slot.time} {slot.isBooked ? '(Booked)' : ''}
                        </button>
                      );
                    })}
                  </div>
                  {formErrors.time && (
                    <p className="text-xs text-red-400">{formErrors.time}</p>
                  )}
                </div>
              </div>

              {/* Step 5: Notes */}
              <div className="space-y-2">
                <label
                  htmlFor="booking-notes"
                  className="block text-xs uppercase tracking-widest text-[#F7F3E9]/80"
                >
                  Additional Notes (Optional)
                </label>
                <textarea
                  id="booking-notes"
                  rows={3}
                  maxLength={500}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share hair preferences, beard line style, or event timing..."
                  className="w-full bg-[#080808] border border-[#2A2A2A] focus:border-[#D4AF37] px-3.5 py-2.5 text-sm text-[#F7F3E9] placeholder:text-[#F7F3E9]/35 focus:outline-none"
                />
              </div>

              {submitError && (
                <div className="bg-red-950/40 border border-red-500/40 p-4 text-sm text-red-200">
                  {submitError}
                </div>
              )}
            </div>

            {/* Right 4 Columns: Live Summary & Submit */}
            <aside className="lg:col-span-4 bg-[#111111] border border-[#D4AF37]/35 p-6 sm:p-7 space-y-6 lg:sticky lg:top-24">
              <div className="flex items-center justify-between border-b border-[#222222] pb-4">
                <div>
                  <p className="text-xs uppercase tracking-widest text-[#D4AF37]">Summary</p>
                  <h3 className="font-display text-2xl text-[#F7F3E9]">Your Appointment</h3>
                </div>
                <Scissors className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />
              </div>

              <div className="space-y-3 text-sm">
                {selectedServices.length === 0 ? (
                  <p className="text-xs text-[#F7F3E9]/55">No services selected yet.</p>
                ) : (
                  <ul className="space-y-2">
                    {selectedServices.map((s) => (
                      <li key={s.id} className="flex items-start justify-between gap-3">
                        <span className="text-[#F7F3E9]/85">{s.name}</span>
                        <span className="font-mono tabular-nums text-[#E7C66A] shrink-0">
                          {formatPkr(s.price, s.isStartingPrice)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="pt-4 border-t border-[#222222] space-y-2.5 text-xs text-[#F7F3E9]/75">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                    <span>Barber</span>
                  </span>
                  <span className="text-[#F7F3E9] font-medium">{selectedBarber?.name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5">
                    <Scissors className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                    <span>Hairstyle</span>
                  </span>
                  <span className="text-[#F7F3E9] font-medium">{hairstyleName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                    <span>Schedule</span>
                  </span>
                  <span className="font-mono tabular-nums text-[#F7F3E9]">
                    {date} {time ? `· ${time}` : ''}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                    <span>Estimated Duration</span>
                  </span>
                  <span className="font-mono tabular-nums text-[#F7F3E9]">
                    {totalDurationMinutes} min
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-[#222222] flex items-baseline justify-between">
                <span className="text-xs uppercase tracking-widest text-[#F7F3E9]/70">
                  Estimated Total
                </span>
                <span
                  data-testid="booking-total-pkr"
                  className="font-mono tabular-nums text-2xl font-semibold text-[#E7C66A]"
                >
                  {formatPkr(totalPricePkr, hasStartingPrice)}
                </span>
              </div>

              {hasStartingPrice && (
                <p className="text-[11px] text-[#F7F3E9]/60 leading-relaxed">
                  Includes a length-dependent service marked as a starting price. Final rate is
                  confirmed before treatment begins.
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[48px] px-6 py-3.5 bg-[#D4AF37] hover:bg-[#E7C66A] disabled:opacity-60 text-[#080808] text-xs font-semibold tracking-widest uppercase transition-colors cursor-pointer"
              >
                {submitting ? 'Confirming Reservation...' : 'Confirm Appointment'}
              </button>

              <p className="text-[11px] text-center text-[#F7F3E9]/55">
                Instant WhatsApp confirmation buttons appear immediately after submission.
              </p>
            </aside>
          </form>
        )}
      </div>
    </section>
  );
};
