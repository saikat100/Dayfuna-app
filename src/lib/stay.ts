// Stay domain helpers. Pure and dependency-free so they are unit tested.
// Ported from DayfunaFrontend/src/lib/stay.ts. Icons live in ./amenities.

import type { CancellationPolicy, ISODate, PropertyType, Service } from '../types';
import { nightsBetween } from './dates';
import { formatCurrency, num, plural } from './format';

export { num, plural };

// ─── Property types ──────────────────────────────────────────────────────────

export const PROPERTY_TYPE_LABEL: Record<PropertyType, string> = {
  APARTMENT: 'Apartment',
  HOUSE: 'House',
  HOTEL_ROOM: 'Hotel room',
  TRAVEL_PACKAGE: 'Travel package',
};

export const PROPERTY_TYPES: PropertyType[] = ['APARTMENT', 'HOUSE', 'HOTEL_ROOM', 'TRAVEL_PACKAGE'];

/** True for listings booked by check-in and check-out date. */
export function isStay(s: Pick<Service, 'propertyType'> | null | undefined): boolean {
  const t = s?.propertyType;
  return t === 'APARTMENT' || t === 'HOUSE' || t === 'HOTEL_ROOM';
}

export function isTravelPackage(s: Pick<Service, 'propertyType'> | null | undefined): boolean {
  return s?.propertyType === 'TRAVEL_PACKAGE';
}

/** Property type that belongs with a category, judged from its name. */
export function propertyTypeForCategory(name?: string | null): PropertyType | null {
  const n = (name ?? '').toLowerCase();
  if (n.includes('apartment')) return 'APARTMENT';
  if (n.includes('house') || n.includes('villa')) return 'HOUSE';
  if (n.includes('hotel')) return 'HOTEL_ROOM';
  if (n.includes('travel') || n.includes('package') || n.includes('trip') || n.includes('tour')) {
    return 'TRAVEL_PACKAGE';
  }
  return null;
}

// ─── Price wording ───────────────────────────────────────────────────────────

export function priceUnitLabel(priceType?: string | null): string {
  switch (priceType) {
    case 'PER_NIGHT':
      return 'per night';
    case 'PER_PERSON':
      return 'per person';
    case 'HOURLY':
      return 'per hour';
    case 'STARTING_FROM':
      return 'starting from';
    case 'NEGOTIABLE':
      return 'negotiable';
    case 'CUSTOM':
      return 'custom price';
    default:
      return 'fixed price';
  }
}

export interface StayQuote {
  nights: number;
  nightly: number;
  cleaning: number;
  subtotal: number;
  total: number;
}

/** `total = nights x price + cleaningFee`, same as the backend. */
export function quoteStay(service: Pick<Service, 'price' | 'cleaningFee'>, nights: number): StayQuote {
  const n = Math.max(0, Math.floor(nights));
  const nightly = num(service.price);
  const cleaning = num(service.cleaningFee);
  const subtotal = nightly * n;
  return { nights: n, nightly, cleaning, subtotal, total: subtotal + cleaning };
}

export interface PriceLine {
  key: 'nights' | 'cleaning' | 'total';
  label: string;
  /** Formatted amount. */
  amount: string;
  strong?: boolean;
}

/** Rows for a price breakdown card: `৳4,750 x 2 nights`, `Cleaning fee`, `Total`. */
export function priceBreakdown(quote: StayQuote, currency = 'BDT'): PriceLine[] {
  const lines: PriceLine[] = [
    {
      key: 'nights',
      label: `${formatCurrency(quote.nightly, currency)} x ${plural(quote.nights, 'night')}`,
      amount: formatCurrency(quote.subtotal, currency),
    },
  ];
  if (quote.cleaning > 0) {
    lines.push({ key: 'cleaning', label: 'Cleaning fee', amount: formatCurrency(quote.cleaning, currency) });
  }
  lines.push({ key: 'total', label: 'Total', amount: formatCurrency(quote.total, currency), strong: true });
  return lines;
}

export interface StayRuleInput {
  service: Pick<Service, 'maxGuests' | 'minNights' | 'maxNights'>;
  checkIn?: ISODate | null;
  checkOut?: ISODate | null;
  guests: number;
  /** Today as `YYYY-MM-DD`. */
  today: ISODate;
}

/**
 * Client-side mirror of the backend booking rules, so the form can explain a
 * problem before the request. Returns a user-facing message, or null if valid.
 */
export function validateStayRequest({ service, checkIn, checkOut, guests, today }: StayRuleInput): string | null {
  if (!checkIn || !checkOut) return 'Choose check-in and check-out dates.';
  if (checkIn < today) return 'Check-in cannot be in the past.';
  if (checkOut <= checkIn) return 'Check-out must be after check-in.';
  const nights = nightsBetween(checkIn, checkOut);
  const min = service.minNights ?? 1;
  if (nights < min) return `This stay needs at least ${plural(min, 'night')}.`;
  if (service.maxNights && nights > service.maxNights) {
    return `This stay allows at most ${plural(service.maxNights, 'night')}.`;
  }
  if (guests < 1) return 'Add at least one guest.';
  if (service.maxGuests && guests > service.maxGuests) {
    return `This place sleeps up to ${plural(service.maxGuests, 'guest')}.`;
  }
  return null;
}

// ─── Location & wording ──────────────────────────────────────────────────────

export function locationLine(s: Pick<Service, 'area' | 'city' | 'country'>, withCountry = false): string {
  return [s.area, s.city, withCountry ? s.country : null].filter(Boolean).join(', ');
}

/** Link that opens the place in the maps app. No embedded map, so no key is needed. */
export function mapsUrl(s: Pick<Service, 'latitude' | 'longitude' | 'address' | 'city'>): string | null {
  if (s.latitude != null && s.longitude != null) {
    return `https://www.google.com/maps/search/?api=1&query=${s.latitude},${s.longitude}`;
  }
  const q = [s.address, s.city].filter(Boolean).join(', ');
  return q ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}` : null;
}

export function capacityLine(s: Pick<Service, 'maxGuests' | 'bedrooms' | 'beds' | 'bathrooms'>): string {
  const parts: string[] = [];
  if (s.maxGuests) parts.push(`up to ${plural(s.maxGuests, 'guest')}`);
  if (s.bedrooms) parts.push(plural(s.bedrooms, 'bedroom'));
  if (s.beds) parts.push(plural(s.beds, 'bed'));
  if (s.bathrooms) parts.push(plural(s.bathrooms, 'bathroom'));
  return parts.join(' · ');
}

// ─── Cancellation ────────────────────────────────────────────────────────────

export const CANCELLATION_LABEL: Record<CancellationPolicy, string> = {
  FLEXIBLE: 'Flexible',
  MODERATE: 'Moderate',
  STRICT: 'Strict',
};

/** Plain-words meaning of each level. Dayfuna takes no payment online, so refunds are settled with the host. */
export const CANCELLATION_TEXT: Record<CancellationPolicy, string> = {
  FLEXIBLE: 'Guests can cancel a day or more before check-in and expect a full refund.',
  MODERATE: 'Guests can cancel about five days before check-in and expect a full refund.',
  STRICT: 'Refunds are limited. Cancel only if you are sure, and ask the host before booking if you are not.',
};

export const CANCELLATION_NOTE =
  'Dayfuna does not take payment online yet, so any refund is settled directly with the host.';

/** Refund wording for one booking, from the listing's own policy (same words as the web). */
export function refundNote(policy?: CancellationPolicy | null): { title: string; body: string } {
  const p: CancellationPolicy = policy && policy in CANCELLATION_LABEL ? policy : 'MODERATE';
  return { title: `${CANCELLATION_LABEL[p]} cancellation`, body: `${CANCELLATION_TEXT[p]} ${CANCELLATION_NOTE}` };
}
