import React from 'react';
import { createNativeStackNavigator, type NativeStackNavigationOptions } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { AboutScreen } from '../screens/account/AboutScreen';
import { BlockedUsersScreen } from '../screens/account/BlockedUsersScreen';
import { DeleteAccountScreen } from '../screens/account/DeleteAccountScreen';
import { EditProfileScreen } from '../screens/account/EditProfileScreen';
import { FavouritesScreen } from '../screens/account/FavouritesScreen';
import { LegalPageScreen } from '../screens/account/LegalPageScreen';
import { NotificationsScreen } from '../screens/account/NotificationsScreen';
import { SettingsScreen } from '../screens/account/SettingsScreen';
import { AdminNoticeScreen } from '../screens/AdminNoticeScreen';
import { ForgotPasswordScreen } from '../screens/auth/ForgotPasswordScreen';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { RegisterScreen } from '../screens/auth/RegisterScreen';
import { ResetPasswordScreen } from '../screens/auth/ResetPasswordScreen';
import { WelcomeScreen } from '../screens/auth/WelcomeScreen';
import { DesignGalleryScreen } from '../screens/dev/DesignGalleryScreen';
import { AgencyProfileScreen } from '../screens/explore/AgencyProfileScreen';
import { AvailabilityCalendarScreen } from '../screens/explore/AvailabilityCalendarScreen';
import { BlogDetailScreen } from '../screens/explore/BlogDetailScreen';
import { BlogListScreen } from '../screens/explore/BlogListScreen';
import { BookingReviewScreen } from '../screens/explore/BookingReviewScreen';
import { BookingSuccessScreen } from '../screens/explore/BookingSuccessScreen';
import { DateGuestsScreen } from '../screens/explore/DateGuestsScreen';
import { FiltersScreen } from '../screens/explore/FiltersScreen';
import { GalleryScreen } from '../screens/explore/GalleryScreen';
import { SearchScreen } from '../screens/explore/SearchScreen';
import { ServiceDetailScreen } from '../screens/explore/ServiceDetailScreen';
import { AvailabilityScreen } from '../screens/host/AvailabilityScreen';
import { HostBookingDetailScreen } from '../screens/host/HostBookingDetailScreen';
import { ListingEditorScreen } from '../screens/host/ListingEditorScreen';
import { ReviewsScreen } from '../screens/host/ReviewsScreen';
import { ThreadScreen } from '../screens/messages/ThreadScreen';
import { BookingDetailScreen } from '../screens/trips/BookingDetailScreen';
import { DocumentsScreen } from '../screens/trips/DocumentsScreen';
import { ReviewScreen } from '../screens/trips/ReviewScreen';
import { X } from 'lucide-react-native';
import { IconButton } from '../components/ui';
import { fonts, useTheme } from '../theme';
import { MainTabs } from './MainTabs';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * Modal screens get an explicit close button (Android back also works, but is not discoverable).
 * They cover the whole screen: as a card sheet on iOS the status bar clock was drawn over whatever
 * screen sat underneath (dark text on the teal Home hero), which we cannot theme from here.
 */
function modalOptions(title: string) {
  return ({ navigation }: { navigation: { goBack: () => void } }): NativeStackNavigationOptions => ({
    title,
    presentation: 'fullScreenModal',
    headerRight: () => <IconButton icon={X} accessibilityLabel="Close" onPress={() => navigation.goBack()} />,
  });
}

/**
 * Root stack. Every planned screen is registered here once; feature work
 * edits the screen files, not this file. Pushed screens get a native header
 * (large-title style on iOS) unless noted; a screen can change its own with
 * `navigation.setOptions`.
 *
 * Auth gating: browsing is public. The auth modals exist only while signed
 * out (they unmount on login and reveal the screen underneath), ADMIN
 * accounts see only `AdminNotice`, and gated actions call `useRequireAuth`.
 */
export function RootNavigator() {
  const { colors } = useTheme();
  const { isAuthenticated, isAdmin } = useAuth();

  const screenOptions: NativeStackNavigationOptions = {
    headerStyle: { backgroundColor: colors.header },
    headerTintColor: colors.text,
    headerTitleStyle: { fontFamily: fonts.displayBold, fontSize: 18 },
    headerShadowVisible: false,
    headerBackButtonDisplayMode: 'minimal',
    contentStyle: { backgroundColor: colors.background },
  };

  if (isAdmin) {
    return (
      <Stack.Navigator screenOptions={{ ...screenOptions, headerShown: false }}>
        <Stack.Screen name="AdminNotice" component={AdminNoticeScreen} />
      </Stack.Navigator>
    );
  }

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="Tabs" component={MainTabs} options={{ headerShown: false }} />

      {/* explore */}
      <Stack.Screen name="Search" component={SearchScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Filters" component={FiltersScreen} options={modalOptions('Filters')} />
      <Stack.Screen name="ServiceDetail" component={ServiceDetailScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Gallery" component={GalleryScreen} options={{ headerShown: false, presentation: 'fullScreenModal', animation: 'fade' }} />
      <Stack.Screen name="AvailabilityCalendar" component={AvailabilityCalendarScreen} options={{ title: 'Choose dates' }} />
      <Stack.Screen name="DateGuests" component={DateGuestsScreen} options={{ title: 'Dates and guests' }} />
      <Stack.Screen name="BookingReview" component={BookingReviewScreen} options={{ title: 'Review your request' }} />
      <Stack.Screen name="BookingSuccess" component={BookingSuccessScreen} options={{ headerShown: false, gestureEnabled: false }} />
      <Stack.Screen name="AgencyProfile" component={AgencyProfileScreen} options={{ title: 'Host' }} />
      <Stack.Screen name="BlogList" component={BlogListScreen} options={{ title: 'Travel stories' }} />
      <Stack.Screen name="BlogDetail" component={BlogDetailScreen} options={{ title: '' }} />

      {/* trips */}
      <Stack.Screen name="BookingDetail" component={BookingDetailScreen} options={{ title: 'Booking' }} />
      <Stack.Screen name="Documents" component={DocumentsScreen} options={{ title: 'Documents' }} />
      <Stack.Screen name="Review" component={ReviewScreen} options={modalOptions('Write a review')} />

      {/* messages */}
      <Stack.Screen name="Thread" component={ThreadScreen} options={{ title: 'Conversation' }} />

      {/* account */}
      <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ title: 'Edit profile' }} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} options={{ title: 'Notifications' }} />
      <Stack.Screen name="Favourites" component={FavouritesScreen} options={{ title: 'Favourites' }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
      <Stack.Screen name="LegalPage" component={LegalPageScreen} options={{ title: '' }} />
      <Stack.Screen name="DeleteAccount" component={DeleteAccountScreen} options={{ title: 'Delete account' }} />
      <Stack.Screen name="About" component={AboutScreen} options={{ title: 'About Dayfuna' }} />
      <Stack.Screen name="BlockedUsers" component={BlockedUsersScreen} options={{ title: 'Blocked users' }} />

      {/* host */}
      <Stack.Screen name="ListingEditor" component={ListingEditorScreen} options={{ title: 'Listing' }} />
      <Stack.Screen name="HostBookingDetail" component={HostBookingDetailScreen} options={{ title: 'Booking' }} />
      <Stack.Screen name="Availability" component={AvailabilityScreen} options={{ title: 'Availability' }} />
      <Stack.Screen name="HostReviews" component={ReviewsScreen} options={{ title: 'Reviews' }} />

      {/* auth: modals, present only while signed out */}
      {!isAuthenticated ? (
        <Stack.Group screenOptions={{ presentation: 'modal', headerShown: false }}>
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
          <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
          <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
        </Stack.Group>
      ) : null}

      {__DEV__ ? <Stack.Screen name="DesignGallery" component={DesignGalleryScreen} options={{ title: 'Design gallery' }} /> : null}
    </Stack.Navigator>
  );
}
