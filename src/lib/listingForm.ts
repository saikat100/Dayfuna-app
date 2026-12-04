// Listing editor form: Zod schema (mirrors DayfunaBackend `service.validator.ts`),
// conversions between the API model and form values, and the dirty check.

import { z } from 'zod';
import type { CancellationPolicy, PriceType, PropertyType, Service, ServiceCategory, ServiceInput } from '../types';
import { num } from './format';
import { isStay, propertyTypeForCategory } from './stay';

/** The API accepts at most 30 gallery URLs. */
export const MAX_LISTING_PHOTOS = 30;

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** A text field holding an optional whole number ('' = not set). */
const optionalInt = (label: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .refine(v => v === '' || /^\d+$/.test(v), `${label}: whole numbers only`)
    .refine(v => v === '' || (Number(v) >= min && Number(v) <= max), `${label} must be between ${min} and ${max}`);

export const listingSchema = z
  .object({
    title: z.string().trim().min(3, 'Title must be at least 3 characters').max(250, 'Title must be at most 250 characters'),
    categoryId: z.number({ error: 'Choose a category' }).int().positive('Choose a category'),
    description: z.string().trim().min(10, 'Description must be at least 10 characters'),
    price: z
      .string()
      .trim()
      .refine(v => v !== '' && Number.isFinite(Number(v)) && Number(v) > 0, 'Enter a price above 0'),
    priceType: z.enum(['FIXED', 'PER_NIGHT', 'PER_PERSON']),
    address: z.string().trim().max(300, 'Address is too long (300 characters)'),
    city: z.string().trim().max(100, 'City is too long'),
    area: z.string().trim().max(100, 'Area is too long'),
    maxGuests: optionalInt('Guests', 1, 100),
    bedrooms: optionalInt('Bedrooms', 0, 100),
    beds: optionalInt('Beds', 0, 200),
    bathrooms: optionalInt('Bathrooms', 0, 100),
    amenities: z.array(z.string()).max(100),
    checkInTime: z.string().trim().refine(v => v === '' || TIME.test(v), 'Use 24-hour time like 14:00'),
    checkOutTime: z.string().trim().refine(v => v === '' || TIME.test(v), 'Use 24-hour time like 12:00'),
    minNights: optionalInt('Minimum nights', 1, 365),
    maxNights: optionalInt('Maximum nights', 1, 365),
    cleaningFee: z
      .string()
      .trim()
      .refine(v => v === '' || (Number.isFinite(Number(v)) && Number(v) >= 0), 'Cleaning fee cannot be negative'),
    houseRules: z.string().trim().max(5000, 'House rules are too long (5000 characters)'),
    cancellationPolicy: z.enum(['FLEXIBLE', 'MODERATE', 'STRICT']),
    photos: z.array(z.string()).max(MAX_LISTING_PHOTOS, `Add up to ${MAX_LISTING_PHOTOS} photos`),
  })
  .superRefine((v, ctx) => {
    if (v.minNights && v.maxNights && Number(v.maxNights) < Number(v.minNights)) {
      ctx.addIssue({ code: 'custom', path: ['maxNights'], message: 'Maximum nights must be at least the minimum' });
    }
  });

export type ListingFormValues = Omit<z.infer<typeof listingSchema>, 'categoryId'> & { categoryId: number | null };

export const EMPTY_LISTING: ListingFormValues = {
  title: '',
  categoryId: null,
  description: '',
  price: '',
  priceType: 'PER_NIGHT',
  address: '',
  city: '',
  area: '',
  maxGuests: '',
  bedrooms: '',
  beds: '',
  bathrooms: '',
  amenities: [],
  checkInTime: '14:00',
  checkOutTime: '12:00',
  minNights: '1',
  maxNights: '',
  cleaningFee: '',
  houseRules: '',
  cancellationPolicy: 'MODERATE',
  photos: [],
};

const str = (v: unknown) => (v === null || v === undefined ? '' : String(v));

/** Prefill the form from a saved listing. */
export function serviceToForm(s: Service): ListingFormValues {
  const type: PriceType = s.priceType === 'PER_PERSON' || s.priceType === 'FIXED' ? s.priceType : 'PER_NIGHT';
  const photos = [s.thumbnail, ...(s.gallery ?? [])].filter((u): u is string => !!u);
  return {
    title: s.title ?? '',
    categoryId: s.categoryId ?? null,
    description: s.description ?? '',
    price: str(num(s.price) || ''),
    priceType: type as ListingFormValues['priceType'],
    address: str(s.address),
    city: str(s.city),
    area: str(s.area),
    maxGuests: str(s.maxGuests),
    bedrooms: str(s.bedrooms),
    beds: str(s.beds),
    bathrooms: str(s.bathrooms),
    amenities: s.amenities ?? [],
    checkInTime: str(s.checkInTime),
    checkOutTime: str(s.checkOutTime),
    minNights: str(s.minNights ?? 1),
    maxNights: str(s.maxNights),
    cleaningFee: s.cleaningFee != null ? str(num(s.cleaningFee) || '') : '',
    houseRules: str(s.houseRules),
    cancellationPolicy: (s.cancellationPolicy ?? 'MODERATE') as CancellationPolicy,
    photos: Array.from(new Set(photos)),
  };
}

/** Property type implied by the chosen category (falls back to the listing's own). */
export function resolvePropertyType(
  categoryId: number | null,
  categories: ServiceCategory[],
  fallback?: PropertyType | null,
): PropertyType | null {
  const cat = categories.find(c => c.id === categoryId);
  return propertyTypeForCategory(cat?.name) ?? fallback ?? null;
}

const intOrNull = (v: string) => (v.trim() === '' ? null : Number(v));

/**
 * Payload for `POST/PATCH /services`. Stay-only fields are sent only for stays.
 * Photos go as `thumbnail` (the first) and `gallery` (all of them); when an edit
 * removes every photo they are cleared (`null` / `[]`).
 */
export function formToInput(v: ListingFormValues, propertyType: PropertyType | null, editing = false): ServiceInput {
  const stay = isStay({ propertyType });
  const priceType = stay ? 'PER_NIGHT' : v.priceType === 'FIXED' ? 'FIXED' : 'PER_PERSON';
  const input: ServiceInput = {
    title: v.title.trim(),
    categoryId: v.categoryId ?? undefined,
    description: v.description.trim(),
    price: Number(v.price),
    priceType,
    currency: 'BDT',
    ...(v.photos.length > 0 ? { thumbnail: v.photos[0], gallery: v.photos } : editing ? { thumbnail: null, gallery: [] } : {}),
  };
  if (propertyType) {
    Object.assign(input, {
      propertyType,
      address: v.address.trim() || null,
      city: v.city.trim() || null,
      area: v.area.trim() || null,
      country: 'Bangladesh',
      maxGuests: intOrNull(v.maxGuests),
      cancellationPolicy: v.cancellationPolicy,
    });
  }
  if (stay) {
    Object.assign(input, {
      bedrooms: intOrNull(v.bedrooms),
      beds: intOrNull(v.beds),
      bathrooms: intOrNull(v.bathrooms),
      amenities: v.amenities,
      checkInTime: v.checkInTime.trim() || null,
      checkOutTime: v.checkOutTime.trim() || null,
      minNights: intOrNull(v.minNights) ?? 1,
      maxNights: intOrNull(v.maxNights),
      cleaningFee: v.cleaningFee.trim() === '' ? 0 : Number(v.cleaningFee),
      houseRules: v.houseRules.trim() || null,
    });
  }
  return input;
}

/** First error message per field from a failed Zod parse. */
export function fieldErrors(values: ListingFormValues): Partial<Record<keyof ListingFormValues, string>> {
  const res = listingSchema.safeParse(values);
  if (res.success) return {};
  const out: Partial<Record<keyof ListingFormValues, string>> = {};
  for (const issue of res.error.issues) {
    const key = issue.path[0] as keyof ListingFormValues;
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}

/** True when the form differs from where it started (drives the discard prompt). */
export function isDirty(a: ListingFormValues, b: ListingFormValues): boolean {
  return JSON.stringify(a) !== JSON.stringify(b);
}
