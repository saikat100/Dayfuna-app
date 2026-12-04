import type { LinkingOptions } from '@react-navigation/native';
import { APP_SCHEME, UNIVERSAL_LINK_HOSTS } from '../config/env';
import type { RootStackParamList } from './types';

/**
 * Deep links: `dayfuna://services/<slug>` works today. The https prefixes are
 * ready for universal links / Android App Links: they start working once the
 * `apple-app-site-association` and `assetlinks.json` files are served from
 * dayfuna.com and the Associated Domains entitlement / autoVerify intent
 * filter are added (see MOBILE.md). Paths mirror the web routes.
 */
export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: [`${APP_SCHEME}://`, ...UNIVERSAL_LINK_HOSTS.map(h => `https://${h}`)],
  config: {
    screens: {
      Tabs: {
        screens: {
          Explore: '',
          Trips: 'dashboard/bookings',
          Messages: 'dashboard/messages',
          Account: 'dashboard/profile',
          HostDashboard: 'agency',
          HostListings: 'agency/services',
          HostBookings: 'agency/bookings',
        },
      },
      Search: 'services',
      ServiceDetail: 'services/:slug',
      AgencyProfile: 'agencies/:slug',
      BlogList: 'blog',
      BlogDetail: 'blog/:slug',
      BookingDetail: 'dashboard/bookings/:bookingId',
      HostBookingDetail: 'agency/bookings/:bookingId',
      ListingEditor: 'agency/services/:serviceId/edit',
      Availability: 'agency/services/:serviceId/availability',
      HostReviews: 'agency/reviews',
      Notifications: 'notifications',
      LegalPage: 'legal/:page',
      BlockedUsers: 'settings/blocked',
      DesignGallery: 'design-gallery',
      Login: 'login',
      Register: 'register',
      ForgotPassword: 'forgot-password',
      ResetPassword: 'reset-password',
    },
  },
};
