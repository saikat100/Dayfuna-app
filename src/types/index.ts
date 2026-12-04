// Types for the DayfunaBackend API. Ported from DayfunaFrontend/src/types and
// checked against live responses. Prisma Decimal columns (price, totalAmount,
// cleaningFee, nightlyRate) arrive as strings: always read them through `num()`
// from src/lib/stay.ts.

// ─── Enums ────────────────────────────────────────────────────────────────────

export type UserRole = 'USER' | 'AGENCY' | 'ADMIN';

export type BookingStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'REFUNDED'
  | 'REJECTED';

export type BookingPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
export type PaymentMethod = 'CASH' | 'BANK_TRANSFER' | 'MOBILE_BANKING' | 'CARD' | 'ONLINE';
export type PaymentStatus = 'PENDING' | 'PAID' | 'COMPLETED' | 'FAILED' | 'REFUNDED' | 'PARTIALLY_REFUNDED';
export type PriceType =
  | 'FIXED'
  | 'HOURLY'
  | 'CUSTOM'
  | 'STARTING_FROM'
  | 'PER_PERSON'
  | 'NEGOTIABLE'
  | 'PER_NIGHT';
export type PropertyType = 'APARTMENT' | 'HOUSE' | 'HOTEL_ROOM' | 'TRAVEL_PACKAGE';
export type CancellationPolicy = 'FLEXIBLE' | 'MODERATE' | 'STRICT';
export type BlogStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type BannerPosition = 'HOME_HERO' | 'HOME_MID' | 'SERVICES_TOP';

/** Decimal columns come back as strings. */
export type Decimal = number | string;

/** Calendar day, `YYYY-MM-DD`. */
export type ISODate = string;

// ─── Envelopes ────────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface PageMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage?: boolean;
  hasPrevPage?: boolean;
}

export interface Paginated<T> {
  data: T[];
  meta: PageMeta;
}

export interface PageParams {
  page?: number;
  limit?: number;
}

// ─── Core entities ────────────────────────────────────────────────────────────

export interface Agency {
  id: number;
  userId?: number;
  name: string;
  slug: string;
  description?: string | null;
  logo?: string | null;
  coverImage?: string | null;
  address?: string | null;
  city?: string | null;
  country?: string | null;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  isVerified: boolean;
  isActive?: boolean;
  rating: number;
  totalReviews: number;
  totalBookings?: number;
  createdAt?: string;
  _count?: { services?: number; reviews?: number };
}

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  avatar?: string | null;
  role: UserRole;
  isActive: boolean;
  isEmailVerified: boolean;
  agency?: Agency | null;
  createdAt: string;
}

export interface ServiceCategory {
  id: number;
  name: string;
  slug: string;
  icon?: string | null;
  description?: string | null;
  sortOrder: number;
  isActive: boolean;
  _count?: { services: number };
}

export interface Service {
  id: number;
  agencyId: number;
  categoryId: number;
  title: string;
  slug: string;
  description: string;
  features?: string[] | null;
  requirements?: string[] | null;
  price: Decimal;
  priceType: PriceType;
  currency: string;
  duration?: number | null;
  durationUnit?: string | null;
  thumbnail?: string | null;
  gallery?: string[] | null;
  isFeatured: boolean;
  isActive: boolean;
  totalBookings: number;
  rating: number;
  totalReviews: number;
  // Stay fields (nullable: non-stay listings do not have them)
  propertyType?: PropertyType | null;
  address?: string | null;
  city?: string | null;
  area?: string | null;
  country?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  maxGuests?: number | null;
  bedrooms?: number | null;
  beds?: number | null;
  bathrooms?: number | null;
  amenities?: string[] | null;
  checkInTime?: string | null;
  checkOutTime?: string | null;
  minNights?: number | null;
  maxNights?: number | null;
  cleaningFee?: Decimal | null;
  houseRules?: string | null;
  cancellationPolicy?: CancellationPolicy | null;
  /** Only on `GET /services/mine`: true when Dayfuna paused the listing (the host cannot resume it). */
  deactivatedByAdmin?: boolean | null;
  agency?: Agency;
  category?: ServiceCategory;
  createdAt: string;
}

/** Fields a host can send when creating or editing a listing. */
export type ServiceInput = Partial<
  Pick<
    Service,
    | 'categoryId'
    | 'title'
    | 'description'
    | 'features'
    | 'requirements'
    | 'price'
    | 'priceType'
    | 'currency'
    | 'thumbnail'
    | 'gallery'
    | 'propertyType'
    | 'address'
    | 'city'
    | 'area'
    | 'country'
    | 'latitude'
    | 'longitude'
    | 'maxGuests'
    | 'bedrooms'
    | 'beds'
    | 'bathrooms'
    | 'amenities'
    | 'checkInTime'
    | 'checkOutTime'
    | 'minNights'
    | 'maxNights'
    | 'cleaningFee'
    | 'houseRules'
    | 'cancellationPolicy'
    | 'isActive'
  >
>;

export interface Payment {
  id: number;
  bookingId: number;
  userId: number;
  amount: Decimal;
  currency: string;
  method: PaymentMethod;
  status: PaymentStatus;
  transactionId?: string | null;
  paidAt?: string | null;
  createdAt?: string;
}

export interface BookingDocument {
  id: number;
  bookingId: number;
  userId: number;
  name: string;
  fileUrl: string;
  fileType: string;
  fileSize?: number | null;
  isRequired: boolean;
  uploadedAt: string;
}

export interface Booking {
  id: number;
  userId: number;
  agencyId: number;
  serviceId: number;
  bookingNumber: string;
  status: BookingStatus;
  priority: BookingPriority;
  totalAmount: Decimal;
  currency: string;
  notes?: string | null;
  scheduledDate?: string | null;
  /** ISO datetime at midnight UTC; use `parseISODate` (date part only). */
  checkIn?: string | null;
  checkOut?: string | null;
  guests?: number | null;
  nights?: number | null;
  nightlyRate?: Decimal | null;
  cleaningFee?: Decimal | null;
  completedAt?: string | null;
  cancelledAt?: string | null;
  cancellationReason?: string | null;
  user?: Pick<User, 'id' | 'name' | 'avatar'> & { email?: string; phone?: string | null };
  agency?: Partial<Agency> & { id: number; name: string };
  service?: Partial<Service> & { id: number; title: string };
  payment?: Payment | null;
  documents?: BookingDocument[];
  review?: Review | null;
  /** Present on host responses when a chat exists. */
  chat?: { id: number } | null;
  /** Platform commission. Returned to hosts and admins only (never to guests). */
  commission?: { amount: Decimal; rate: number; status: string; paidAt?: string | null } | null;
  createdAt: string;
}

export interface ChatMessage {
  id: number;
  chatId?: number;
  senderId?: number;
  senderType: 'USER' | 'AGENCY' | 'ADMIN';
  content?: string | null;
  fileUrl?: string | null;
  fileType?: string | null;
  isRead: boolean;
  readAt?: string | null;
  createdAt: string;
  sender?: Pick<User, 'id' | 'name' | 'avatar'>;
}

export interface Chat {
  id: number;
  bookingId: number;
  userId: number;
  agencyId: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  booking?: {
    id: number;
    bookingNumber: string;
    status: BookingStatus;
    service: { id: number; title: string; thumbnail?: string | null };
  };
  /** Present on guest chats. */
  agency?: { id: number; name: string; logo?: string | null };
  /** Present on host chats: the guest. */
  user?: Pick<User, 'id' | 'name' | 'avatar'>;
  lastMessage?: ChatMessage | null;
  /** Messages from the other side that this user has not read yet (both inbox lists). */
  unreadCount?: number;
}

export interface Review {
  id: number;
  bookingId: number;
  userId: number;
  agencyId: number;
  serviceId: number;
  rating: number;
  comment?: string | null;
  reply?: string | null;
  repliedAt?: string | null;
  isPublished: boolean;
  user?: Pick<User, 'name' | 'avatar'> & { id?: number };
  createdAt: string;
}

export interface Blog {
  id: number;
  authorId?: number;
  title: string;
  slug: string;
  excerpt?: string | null;
  /** Only present on the detail endpoint. */
  content?: string;
  thumbnail?: string | null;
  status: BlogStatus;
  publishedAt?: string | null;
  author?: Pick<User, 'name' | 'avatar'> & { id?: number };
  createdAt: string;
}

export interface Banner {
  id: number;
  title: string;
  subtitle?: string | null;
  image: string;
  link?: string | null;
  position: BannerPosition | string;
  isActive: boolean;
  sortOrder: number;
}

export type NotificationType = string;

export interface AppNotification {
  id: number;
  userId: number;
  type: NotificationType;
  title: string;
  message: string;
  /** Free-form payload, usually `{ bookingId, bookingNumber, serviceId }`. */
  data?: { bookingId?: number; bookingNumber?: string; serviceId?: number; [key: string]: unknown } | null;
  isRead: boolean;
  readAt?: string | null;
  createdAt: string;
}

// ─── Availability ─────────────────────────────────────────────────────────────

export interface UnavailableRange {
  /** First occupied night, `YYYY-MM-DD`. */
  startDate: ISODate;
  /** Last occupied night, inclusive. */
  endDate: ISODate;
  type: 'booking' | 'block';
  reason?: string | null;
}

export interface ServiceAvailability {
  unavailable: UnavailableRange[];
  minNights: number;
  maxNights: number | null;
}

export interface ServiceBlock {
  id: number;
  serviceId: number;
  startDate: ISODate;
  endDate: ISODate;
  reason?: string | null;
}

// ─── Dashboards ───────────────────────────────────────────────────────────────

export interface UserDashboard {
  totalBookings: number;
  pending: number;
  confirmed: number;
  inProgress: number;
  completed: number;
  cancelled: number;
  totalSpent: number;
}

export interface AgencyDashboard {
  totalServices: number;
  totalBookings: number;
  pendingBookings: number;
  totalRevenue: number;
  averageRating: number;
  recentBookings: Booking[];
  /** Last six UTC months, oldest first. Booked (not paid) revenue by check-in month. */
  monthlyRevenue?: MonthlyRevenue[];
  currentMonth?: CurrentMonthStats;
}

export interface MonthlyRevenue {
  /** `YYYY-MM` */
  month: string;
  revenue: number;
  bookings: number;
}

export interface CurrentMonthStats extends MonthlyRevenue {
  occupiedNights: number;
  occupancyPercent: number;
}

// ─── Moderation ───────────────────────────────────────────────────────────────

export type ReportTargetType = 'MESSAGE' | 'REVIEW' | 'USER' | 'SERVICE';
export type ReportReason = 'SPAM' | 'HARASSMENT' | 'INAPPROPRIATE' | 'SCAM' | 'OTHER';

export interface BlockedUser {
  id: number;
  name: string;
  avatar?: string | null;
  blockedAt: string;
}

/** `GET /services/cities` */
export interface CitySummary {
  city: string;
  count: number;
  cover: string | null;
}
