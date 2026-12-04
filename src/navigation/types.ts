import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { ISODate, PropertyType } from '../types';
import type { ServiceSortBy } from '../api/service.api';

// ─── Shared param shapes ──────────────────────────────────────────────────────

/** Everything the stay search / filter UI can set. Mirrors `ServiceQueryParams`. */
export interface StayFilters {
  search?: string;
  categoryId?: number;
  city?: string;
  area?: string;
  propertyType?: PropertyType;
  minGuests?: number;
  bedrooms?: number;
  /** Amenity keys (see src/lib/amenities.tsx). */
  amenities?: string[];
  minPrice?: number;
  maxPrice?: number;
  checkIn?: ISODate;
  checkOut?: ISODate;
  sortBy?: ServiceSortBy;
  sortOrder?: 'asc' | 'desc';
}

export type LegalPageKey = 'privacy' | 'terms' | 'support';

// ─── Tabs ─────────────────────────────────────────────────────────────────────

/** Guest tab set (guests, signed-out users, and hosts in guest mode). */
export type GuestTabParamList = {
  Explore: undefined;
  Trips: undefined;
  Messages: undefined;
  Account: undefined;
};

/** Host tab set (AGENCY users in host mode). */
export type HostTabParamList = {
  HostDashboard: undefined;
  HostListings: undefined;
  HostBookings: undefined;
  HostMessages: undefined;
  HostAccount: undefined;
};

export type TabParamList = GuestTabParamList & HostTabParamList;

// ─── Root stack ───────────────────────────────────────────────────────────────
// One flat stack above the tabs. Every planned screen has a route here, so
// feature work only edits files under src/screens/<area>/.

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList> | undefined;

  // explore
  Search: StayFilters | undefined;
  Filters: { filters: StayFilters };
  ServiceDetail: { slug: string; checkIn?: ISODate; checkOut?: ISODate; guests?: number };
  Gallery: { images: string[]; index?: number; title?: string };
  AvailabilityCalendar: {
    serviceId: number;
    slug: string;
    checkIn?: ISODate;
    checkOut?: ISODate;
    minNights?: number;
    maxNights?: number | null;
  };
  DateGuests: { serviceId: number; slug: string; checkIn?: ISODate; checkOut?: ISODate; guests?: number; startDate?: ISODate };
  BookingReview: {
    serviceId: number;
    slug: string;
    checkIn?: ISODate;
    checkOut?: ISODate;
    guests: number;
    notes?: string;
    /** Travel packages: preferred start day (optional). */
    startDate?: ISODate;
  };
  BookingSuccess: { bookingId: number; bookingNumber?: string };
  AgencyProfile: { slug: string };
  BlogList: undefined;
  BlogDetail: { slug: string };

  // trips (guest)
  BookingDetail: { bookingId: number };
  Documents: { bookingId: number };
  Review: { bookingId: number; serviceTitle?: string };

  // messages
  Thread: { chatId?: number; bookingId?: number; title?: string };

  // account
  EditProfile: undefined;
  Notifications: undefined;
  Favourites: undefined;
  Settings: undefined;
  LegalPage: { page: LegalPageKey };
  DeleteAccount: undefined;
  About: undefined;
  BlockedUsers: undefined;

  // host
  ListingEditor: { serviceId?: number };
  HostBookingDetail: { bookingId: number };
  Availability: { serviceId: number; title?: string };
  HostReviews: undefined;

  // auth (modal group, shown only when signed out)
  Welcome: undefined;
  Login: { reason?: string } | undefined;
  Register: { role?: 'USER' | 'AGENCY' } | undefined;
  ForgotPassword: undefined;
  ResetPassword: { token?: string } | undefined;

  // ADMIN accounts are web-only
  AdminNotice: undefined;

  // dev only (`__DEV__`)
  DesignGallery: undefined;
};

export type RootStackScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, T>;

export type GuestTabScreenProps<T extends keyof GuestTabParamList> = CompositeScreenProps<
  BottomTabScreenProps<GuestTabParamList, T>,
  NativeStackScreenProps<RootStackParamList>
>;

export type HostTabScreenProps<T extends keyof HostTabParamList> = CompositeScreenProps<
  BottomTabScreenProps<HostTabParamList, T>,
  NativeStackScreenProps<RootStackParamList>
>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
