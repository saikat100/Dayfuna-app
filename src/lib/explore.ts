// Pure logic for the Explore + Booking flow: filter <-> query mapping, sort
// options, banner links, availability/range selection and booking error
// wording. No React, so it is unit tested (src/lib/__tests__/explore.test.ts).

import { ApiError } from '../api/errors';
import type { ServiceQueryParams, ServiceSortBy } from '../api/service.api';
import type { StayFilters } from '../navigation/types';
import type { ISODate, PropertyType, Service, UnavailableRange } from '../types';
import { amenityLabel } from './amenities';
import { addDays, formatDateRange, nightsBetween } from './dates';
import { formatCurrency, num, plural } from './format';
import { PROPERTY_TYPE_LABEL, PROPERTY_TYPES, isStay, isTravelPackage } from './stay';

// ─── Sorting ─────────────────────────────────────────────────────────────────

export type SortKey = 'recommended' | 'newest' | 'priceAsc' | 'priceDesc' | 'rating';

export const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'recommended', label: 'Recommended' },
  { key: 'newest', label: 'Newest' },
  { key: 'priceAsc', label: 'Price: low to high' },
  { key: 'priceDesc', label: 'Price: high to low' },
  { key: 'rating', label: 'Top rated' },
];

const SORT_PARAMS: Record<SortKey, { sortBy?: ServiceSortBy; sortOrder?: 'asc' | 'desc' }> = {
  recommended: {},
  newest: { sortBy: 'createdAt', sortOrder: 'desc' },
  priceAsc: { sortBy: 'price', sortOrder: 'asc' },
  priceDesc: { sortBy: 'price', sortOrder: 'desc' },
  rating: { sortBy: 'rating', sortOrder: 'desc' },
};

export function sortKeyFromFilters(f: Pick<StayFilters, 'sortBy' | 'sortOrder'>): SortKey {
  const hit = (Object.keys(SORT_PARAMS) as SortKey[]).find(
    k => SORT_PARAMS[k].sortBy === f.sortBy && (SORT_PARAMS[k].sortOrder ?? undefined) === (f.sortBy ? f.sortOrder : undefined),
  );
  return hit ?? 'recommended';
}

export function applySort(f: StayFilters, key: SortKey): StayFilters {
  const rest: StayFilters = { ...f };
  delete rest.sortBy;
  delete rest.sortOrder;
  return { ...rest, ...SORT_PARAMS[key] };
}

// ─── Filters <-> API / route params ──────────────────────────────────────────

export const GUEST_CHOICES = [1, 2, 3, 4, 5, 6, 8, 10];
export const BEDROOM_CHOICES = [1, 2, 3, 4, 5];

function toNumber(v: unknown): number | undefined {
  if (v === undefined || v === null || v === '') return undefined;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

function toText(v: unknown): string | undefined {
  return typeof v === 'string' && v.trim() ? v.trim() : undefined;
}

/**
 * Deep links deliver every param as a string (`dayfuna://services?categoryId=2`).
 * Coerce whatever arrived into a clean `StayFilters`.
 */
export function normalizeFilters(raw: Record<string, unknown> | undefined | null): StayFilters {
  const r = raw ?? {};
  const out: StayFilters = {};
  const search = toText(r.search);
  if (search) out.search = search;
  const categoryId = toNumber(r.categoryId);
  if (categoryId) out.categoryId = categoryId;
  const city = toText(r.city);
  if (city) out.city = city;
  const area = toText(r.area);
  if (area) out.area = area;
  if (typeof r.propertyType === 'string' && (PROPERTY_TYPES as string[]).includes(r.propertyType)) {
    out.propertyType = r.propertyType as PropertyType;
  }
  const minGuests = toNumber(r.minGuests);
  if (minGuests) out.minGuests = minGuests;
  const bedrooms = toNumber(r.bedrooms);
  if (bedrooms) out.bedrooms = bedrooms;
  const amenities = Array.isArray(r.amenities)
    ? r.amenities.filter((a): a is string => typeof a === 'string')
    : typeof r.amenities === 'string'
      ? r.amenities.split(',').map(s => s.trim())
      : [];
  if (amenities.filter(Boolean).length) out.amenities = amenities.filter(Boolean);
  const minPrice = toNumber(r.minPrice);
  if (minPrice) out.minPrice = minPrice;
  const maxPrice = toNumber(r.maxPrice);
  if (maxPrice) out.maxPrice = maxPrice;
  const ci = toText(r.checkIn);
  const co = toText(r.checkOut);
  if (ci && co && /^\d{4}-\d{2}-\d{2}/.test(ci) && /^\d{4}-\d{2}-\d{2}/.test(co) && co > ci) {
    out.checkIn = ci.slice(0, 10);
    out.checkOut = co.slice(0, 10);
  }
  if (r.sortBy === 'price' || r.sortBy === 'rating' || r.sortBy === 'createdAt') {
    out.sortBy = r.sortBy;
    out.sortOrder = r.sortOrder === 'asc' ? 'asc' : 'desc';
  }
  return out;
}

export function filtersToQuery(f: StayFilters, page: number, limit: number): ServiceQueryParams {
  return {
    page,
    limit,
    search: f.search?.trim() || undefined,
    categoryId: f.categoryId,
    city: f.city,
    area: f.area,
    propertyType: f.propertyType,
    minGuests: f.minGuests,
    bedrooms: f.bedrooms,
    amenities: f.amenities?.length ? f.amenities.join(',') : undefined,
    minPrice: f.minPrice,
    maxPrice: f.maxPrice,
    checkIn: f.checkIn,
    checkOut: f.checkOut,
    sortBy: f.sortBy,
    sortOrder: f.sortBy ? f.sortOrder ?? 'desc' : undefined,
  };
}

/** Fields the filter sheet owns. `search` and sort live on the Search screen itself. */
export type FilterKey =
  | 'category'
  | 'city'
  | 'area'
  | 'propertyType'
  | 'guests'
  | 'bedrooms'
  | 'price'
  | 'dates'
  | `amenity:${string}`;

export interface FilterChipSpec {
  key: FilterKey;
  label: string;
}

export function priceLabel(min?: number, max?: number): string {
  if (min && max) return `${formatCurrency(min)} - ${formatCurrency(max)}`;
  if (min) return `From ${formatCurrency(min)}`;
  if (max) return `Up to ${formatCurrency(max)}`;
  return '';
}

/** One chip per active filter, in the order shown above the results. */
export function filterChips(f: StayFilters, categoryName?: (id: number) => string | undefined): FilterChipSpec[] {
  const chips: FilterChipSpec[] = [];
  if (f.categoryId) chips.push({ key: 'category', label: categoryName?.(f.categoryId) ?? 'Category' });
  if (f.city) chips.push({ key: 'city', label: f.city });
  if (f.area) chips.push({ key: 'area', label: f.area });
  if (f.propertyType) chips.push({ key: 'propertyType', label: PROPERTY_TYPE_LABEL[f.propertyType] });
  if (f.checkIn && f.checkOut) chips.push({ key: 'dates', label: formatDateRange(f.checkIn, f.checkOut) });
  if (f.minGuests) chips.push({ key: 'guests', label: `${f.minGuests}+ guests` });
  if (f.bedrooms) chips.push({ key: 'bedrooms', label: `${f.bedrooms}+ bedrooms` });
  if (f.minPrice || f.maxPrice) chips.push({ key: 'price', label: priceLabel(f.minPrice, f.maxPrice) });
  (f.amenities ?? []).forEach(a => chips.push({ key: `amenity:${a}`, label: amenityLabel(a) }));
  return chips;
}

export function countActiveFilters(f: StayFilters): number {
  return filterChips(f).length;
}

export function removeFilter(f: StayFilters, key: FilterKey): StayFilters {
  const next: StayFilters = { ...f };
  if (key.startsWith('amenity:')) {
    const a = key.slice('amenity:'.length);
    const rest = (f.amenities ?? []).filter(x => x !== a);
    if (rest.length) next.amenities = rest;
    else delete next.amenities;
    return next;
  }
  switch (key) {
    case 'category':
      delete next.categoryId;
      break;
    case 'dates':
      delete next.checkIn;
      delete next.checkOut;
      break;
    case 'guests':
      delete next.minGuests;
      break;
    case 'price':
      delete next.minPrice;
      delete next.maxPrice;
      break;
    default:
      delete next[key as 'city' | 'area' | 'propertyType' | 'bedrooms'];
  }
  return next;
}

/** Everything cleared except the search words and the sort order. */
export function clearFilters(f: StayFilters): StayFilters {
  const out: StayFilters = {};
  if (f.search) out.search = f.search;
  if (f.sortBy) {
    out.sortBy = f.sortBy;
    out.sortOrder = f.sortOrder;
  }
  return out;
}

/** Spoken summary for the results header: "12 results for Cox's Bazar". */
export function resultsSummary(total: number, f: StayFilters): string {
  const base = plural(total, 'place');
  const where = f.search ? ` for "${f.search}"` : f.city ? ` in ${f.city}` : '';
  return `${base}${where}`;
}

// ─── Banner links ────────────────────────────────────────────────────────────

export type BannerTarget =
  | { name: 'Search'; params?: StayFilters }
  | { name: 'BlogList' }
  | { name: 'Register'; params: { role: 'AGENCY' } }
  | { name: 'ServiceDetail'; params: { slug: string } }
  | { name: 'AgencyProfile'; params: { slug: string } }
  | { name: 'BlogDetail'; params: { slug: string } };

/**
 * Banners carry web paths (`/services`, `/blog`, `/register`). Returns the
 * matching in-app destination, or null for links the app cannot open.
 */
export function resolveBannerLink(link?: string | null): BannerTarget | null {
  if (!link) return null;
  let path = link.trim();
  path = path.replace(/^https?:\/\/[^/]+/i, '');
  const [pathname, query = ''] = path.split('?');
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length === 0) return null;
  if (parts[0] === 'services') {
    if (parts[1]) return { name: 'ServiceDetail', params: { slug: parts[1] } };
    const q: Record<string, string> = {};
    query.split('&').forEach(pair => {
      const [k, v] = pair.split('=');
      if (k) q[decodeURIComponent(k)] = decodeURIComponent(v ?? '');
    });
    const filters = normalizeFilters(q);
    return Object.keys(filters).length ? { name: 'Search', params: filters } : { name: 'Search' };
  }
  if (parts[0] === 'blog') return parts[1] ? { name: 'BlogDetail', params: { slug: parts[1] } } : { name: 'BlogList' };
  if (parts[0] === 'agencies' && parts[1]) return { name: 'AgencyProfile', params: { slug: parts[1] } };
  if (parts[0] === 'register') return { name: 'Register', params: { role: 'AGENCY' } };
  return null;
}

// ─── Availability and range selection ────────────────────────────────────────

const day = (s: string): ISODate => String(s).slice(0, 10);

/** Normalise API ranges (the backend may send datetimes) to plain days. */
export function normalizeRanges(ranges: UnavailableRange[] | undefined | null): UnavailableRange[] {
  return (ranges ?? []).map(r => ({ ...r, startDate: day(r.startDate), endDate: day(r.endDate) }));
}

/** True if this night is booked or blocked. */
export function isNightTaken(iso: ISODate, ranges: UnavailableRange[]): boolean {
  return ranges.some(r => r.startDate <= iso && iso <= r.endDate);
}

/** True if any night from `checkIn` up to the night before `checkOut` is taken. */
export function rangeHasTakenNight(checkIn: ISODate, checkOut: ISODate, ranges: UnavailableRange[]): boolean {
  return ranges.some(r => r.startDate < checkOut && r.endDate >= checkIn);
}

export interface RangeRules {
  today: ISODate;
  unavailable: UnavailableRange[];
  minNights: number;
  maxNights: number | null;
}

export interface RangeState {
  checkIn: ISODate | null;
  checkOut: ISODate | null;
}

export type DayStatus =
  | 'past'
  | 'taken'
  | 'blockedCheckout'
  | 'start'
  | 'end'
  | 'inRange'
  | 'available';

/**
 * How one calendar day should look and behave.
 * - `past` / `taken`: cannot start a stay here.
 * - `blockedCheckout`: while choosing a check-out, a day that would make the stay too short/long or cross a taken night.
 * - A taken night that follows a free night can still be the check-out day, so it stays tappable then.
 */
export function dayStatus(iso: ISODate, state: RangeState, rules: RangeRules): DayStatus {
  const { checkIn, checkOut } = state;
  if (checkIn && iso === checkIn) return 'start';
  if (checkIn && checkOut && iso === checkOut) return 'end';
  if (checkIn && checkOut && iso > checkIn && iso < checkOut) return 'inRange';
  if (iso < rules.today) return 'past';
  if (checkIn && !checkOut && iso > checkIn) {
    return canCheckOut(checkIn, iso, rules) ? 'available' : 'blockedCheckout';
  }
  if (isNightTaken(iso, rules.unavailable)) return 'taken';
  return 'available';
}

function canCheckOut(checkIn: ISODate, checkOut: ISODate, rules: RangeRules): boolean {
  if (checkOut <= checkIn) return false;
  if (rangeHasTakenNight(checkIn, checkOut, rules.unavailable)) return false;
  const nights = nightsBetween(checkIn, checkOut);
  if (nights < rules.minNights) return false;
  if (rules.maxNights && nights > rules.maxNights) return false;
  return true;
}

export interface RangeSelection extends RangeState {
  /** Explains a tap that was refused; show it near the calendar. */
  message?: string;
}

/**
 * Apply a tap on `iso`. First tap picks check-in, second picks check-out.
 * A refused tap keeps the state and returns a plain message.
 */
export function selectDate(state: RangeState, iso: ISODate, rules: RangeRules): RangeSelection {
  const canStart = iso >= rules.today && !isNightTaken(iso, rules.unavailable);
  const { checkIn, checkOut } = state;

  if (!checkIn || checkOut) {
    if (iso < rules.today) return { ...state, message: 'That day has passed.' };
    if (!canStart) return { ...state, message: 'That night is already taken. Pick another check-in day.' };
    return { checkIn: iso, checkOut: null };
  }

  if (iso <= checkIn) {
    if (canStart) return { checkIn: iso, checkOut: null };
    return { checkIn, checkOut: null, message: 'That night is already taken.' };
  }

  if (rangeHasTakenNight(checkIn, iso, rules.unavailable)) {
    return { checkIn, checkOut: null, message: 'Those dates include a night that is already taken.' };
  }
  const nights = nightsBetween(checkIn, iso);
  if (nights < rules.minNights) {
    return { checkIn, checkOut: null, message: `This place needs at least ${plural(rules.minNights, 'night')}.` };
  }
  if (rules.maxNights && nights > rules.maxNights) {
    return { checkIn, checkOut: null, message: `This place allows at most ${plural(rules.maxNights, 'night')}.` };
  }
  return { checkIn, checkOut: iso };
}

/** Weeks (Sunday first) for a month; `null` pads the grid. */
export function monthGrid(year: number, monthIndex: number): (ISODate | null)[][] {
  const first = new Date(year, monthIndex, 1);
  const count = new Date(year, monthIndex + 1, 0).getDate();
  const cells: (ISODate | null)[] = Array(first.getDay()).fill(null);
  for (let d = 1; d <= count; d++) {
    cells.push(`${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
  }
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (ISODate | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** Last day the availability calendar covers (one year out). */
export function availabilityHorizon(today: ISODate): ISODate {
  return addDays(today, 365);
}

// ─── Booking kind, totals and wording ────────────────────────────────────────

export type BookingKind = 'stay' | 'package' | 'legacy';

export function bookingKind(service: Pick<Service, 'propertyType'>): BookingKind {
  return isStay(service) ? 'stay' : isTravelPackage(service) ? 'package' : 'legacy';
}

/** A per-person package total; fixed-price packages have no computed total. */
export function packageTotal(service: Pick<Service, 'price' | 'priceType'>, guests: number): number | null {
  return service.priceType === 'PER_PERSON' ? num(service.price) * Math.max(1, guests) : null;
}

/** Friendly wording for a failed `POST /bookings`. */
export function bookingErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.isNetwork) return 'No connection. Check your internet and try again.';
    if (error.status === 409) return 'Someone else has just taken some of these nights. Go back and choose other dates.';
    if (error.isValidation) {
      const first = error.fieldErrors[0]?.message;
      return first ? `${first.charAt(0).toUpperCase()}${first.slice(1)}` : 'Some details are not valid. Check your dates and guests.';
    }
    if (error.status === 401 || error.status === 403) return 'Sign in with a guest account to request this booking.';
    if (error.status === 404) return 'This listing is no longer available.';
    return error.message || 'We could not send your request. Please try again.';
  }
  return 'We could not send your request. Please try again.';
}

export function reviewCountLabel(rating: number, count: number): string {
  if (!count) return 'No reviews yet';
  return `${rating.toFixed(1)} · ${plural(count, 'review')}`;
}
