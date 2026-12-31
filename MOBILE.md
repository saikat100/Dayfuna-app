# Dayfuna Mobile — build plan and log

Publishing: see `PUBLISHING.md` (scripts in `scripts/release/`, uploadable files in `store/`).

Single source of truth for the full mobile build (iOS + Android). Every agent reads this first and appends to the **Build log** at the bottom when it finishes a unit of work.

## Goal

A complete, store-ready Dayfuna app (App Store + Google Play) that uses the real `DayfunaBackend` API and matches the web app's identity (Dhaka rickshaw-art: deep teal, marigold, magenta; Bricolage Grotesque + Figtree). International-standard UI/UX, correct on every phone and tablet size, light + dark, accessible.

## Roles in the app

| Role | In the app |
|---|---|
| Guest (no login) | Browse, search, filter, listing detail, availability calendar, blog, hosts |
| USER (guest account) | Book stays, trips (bookings), booking detail, cancel, documents upload, messages (chat), notifications, reviews, favourites (on-device), profile, delete account |
| AGENCY (host) | Host mode inside the same app: dashboard, listings (view, activate/deactivate, edit basics, create), bookings (confirm/decline/complete), availability blocks, reviews + reply, messages |
| ADMIN | Web only. An ADMIN who logs in sees a "use the web dashboard" screen |

## Backend (local)

`DayfunaBackend` runs at `http://localhost:8000` (`npm run dev`), base `/api/v1`, DB `dayfunaDB` with demo data. All demo accounts use password `Demo@12345`: guest `tariq.biswas@example.com`, host `farhana.rahman@example.com`. Dev base URL: iOS simulator `http://localhost:8000/api/v1`; Android emulator `http://10.0.2.2:8000/api/v1`; production `https://dayfuna.com/api/v1`. Choose by `__DEV__`. Never commit secrets.

Backend API reference: `DayfunaBackend/CONTEXT.md` (routes, enums, stay rules). Web app (`DayfunaFrontend/src`) is the reference for flows, copy, types and API usage: `src/api/*`, `src/types/index.ts`, `src/lib/stay.ts`, `src/components/service/BookingPanel.tsx`, `useBookingForm.ts`, `calendar/*`.

## Design system (must match the web identity)

Read `DayfunaFrontend/PRODUCT.md`, `DayfunaFrontend/.impeccable/surfaces/src-pages-public-home-tsx.md`, `DayfunaFrontend/src/index.css` (tokens) and `DayfunaFrontend/src/components/frame/PaintedFrame.tsx`, and the Impeccable rules at `DayfunaFrontend/.claude/skills/impeccable/reference/craft-floor.md`. Mobile adaptation, not a copy: native feel per platform, same palette/type/voice.

Hard UI/UX criteria (store review + quality bar):

- **Touch targets** >= 44pt iOS / 48dp Android; spacing on a 4pt grid; one spacing scale in `theme`.
- **Type** uses the font scale with Dynamic Type / font scaling respected (`allowFontScaling` on, `maxFontSizeMultiplier` capped ~1.3 on tight UI); body >= 15–16, never below 12. Static TTF weights of Bricolage Grotesque + Figtree bundled (iOS `UIAppFonts`, Android `assets/fonts`).
- **Contrast** WCAG AA (4.5:1 body, 3:1 large/UI). Check marigold-on-white; use dark text on marigold.
- **Light + dark mode** (follow system), semantic color tokens, no hard-coded hex in screens.
- **Safe areas / notch / Dynamic Island / Android edge-to-edge / gesture nav / keyboard** handled everywhere (`KeyboardAvoidingView`, `react-native-safe-area-context`). Forms scroll above the keyboard.
- **Layouts adapt**: small phones (iPhone SE 375x667, 320dp Android), large phones, foldables, and tablets (iPad / Android tablet: max content width + 2-column grids). Portrait phones; tablets may rotate. No horizontal overflow at any width.
- **States everywhere**: skeleton loading, empty, error with retry, offline banner, pull-to-refresh, pagination, disabled, pressed feedback.
- **Accessibility**: `accessibilityLabel/Role/State` on every touchable and icon button, logical focus order, screen-reader friendly dates/prices, reduced-motion respected.
- **Platform conventions**: iOS large titles / back swipe / native date picker feel; Android back button + ripple + material-ish sheets. Haptics sparingly.
- **Copy**: product voice from `CONTEXT.md` files (stays and travel in Bangladesh; BDT `৳` formatting like web). No GlobeAdmit/study-abroad text. No invented claims.
- **No emoji as icons**, one icon family (`lucide-react-native`), consistent stroke.

## Store-readiness criteria (checklist)

Apple App Store:
- Final bundle id `com.dayfuna.app`, display name `Dayfuna`, version 1.0.0 / build 1.
- Privacy Manifest `PrivacyInfo.xcprivacy` (required-reason APIs, no tracking), purpose strings only for permissions actually used (photos, camera) with clear text; remove empty `NSLocationWhenInUseUsageDescription`.
- **In-app account deletion** (Guideline 5.1.1(v)) — requires backend `DELETE /users/me`.
- No payment SDK needed (stays are real-world services paid outside the app); no "Sign in with Apple" required (no third-party login).
- Privacy policy + Terms + Support URLs (web pages exist: `/privacy`, `/terms`, `/contact`), linked in-app.
- App icon 1024 (no alpha) + all sizes, launch screen, iPad supported (layouts above), `ITSAppUsesNonExemptEncryption=false`.
- ATS secure (HTTPS only in release; local networking only for dev).

Google Play:
- `applicationId com.dayfuna.app`, `targetSdk` current requirement, minSdk 24, adaptive + monochrome icon, release signing config via gradle properties (no keystore committed), `android:allowBackup` decision, R8/ProGuard enabled for release, only needed permissions (no leftover), 64-bit, edge-to-edge.
- Data safety form answers + account deletion web/app path documented.
- Store listing assets list + copy (short/long description, keywords, screenshots plan, age rating answers, review notes with demo login) — documented in `STORE_LISTING.md`.

## Engineering rules

- TypeScript strict, `npx tsc --noEmit` clean, `npm run lint` clean, Jest tests for pure logic (booking price/date helpers, formatters, API error mapping) and key components. No dead code, no unused deps, no `any` leaks.
- Tokens in Keychain/Keystore-backed secure storage is preferred over AsyncStorage for the refresh token (use a maintained RN library compatible with RN 0.87 / new architecture; verify it builds before adopting).
- API layer: one axios client, typed envelopes, 401/403 refresh-once-then-logout, network error mapping, request timeout.
- Do NOT run `git commit`/`git push`. The user asks for that. Never touch `DayfunaFrontend`, `GlobeAdmit*`, or backend files except where a task says so.
- Working iOS verification: Xcode + iPhone 17 simulator exist. Android SDK/Java are NOT installed on this Mac, so Android builds cannot be run; verify Android by `tsc`, Metro bundle for Android (`npx react-native bundle --platform android`), and careful Gradle/manifest review, and say so honestly.

## Foundation API (use this; do not re-read the code)

Everything below exists and is tested. **Rules for feature work:** edit only the screen file you own under `src/screens/<area>/` (keep its exported component name); never touch `src/navigation/*`, `src/components/ui/*`, `src/theme/*`, `src/api/client.ts` without asking. Need a new shared piece? Add a new file, do not edit the shared ones concurrently. Use tokens/components, never raw hex or raw `<Text>`/`Pressable`.

### Theme and identity (`src/theme`)
- `import { useTheme } from '../../theme'` returns `{ scheme, isDark, colors, spacing, radius, shadows, typeScale, fonts, motion, minTouch }` and follows the system appearance. `colors.<token>` are the semantic tokens (light/dark values live in `src/theme/palette.js`, the single source also read by `tailwind.config.js`).
- Colour tokens: `background, surface, surfaceMuted, surfaceSunken, border, borderStrong, text, textMuted, textSubtle, textInverse, textOnPrimary, textOnAction, textOnAccent, primary(+Pressed/Soft/textOnPrimarySoft), action(+Pressed/Soft/textOnActionSoft), accent(+Soft/textOnAccentSoft), success/warning/danger/info (+Soft/textOn...Soft), focus, overlay, skeleton, tabBar, tabIconInactive, header`. Roles: teal `primary` = structure/links/selected, marigold `action` = THE main CTA (text on it is `textOnAction`), magenta `accent` = badges/highlights, `danger` = destructive. Every fg/bg pair is contrast-tested (AA).
- Static (non-hook) access: `import { lightTheme, darkTheme, getTheme, palette } from '../../theme'`.
- Scales: `spacing` (4pt grid; keys equal Tailwind steps: `spacing[4] === 16`), `radius` (`sm 6 ... xl 16, 2xl 20, 3xl 28, full`), `shadows.card|elevated|modal` (spread into a style), `MIN_TOUCH` (44 iOS / 48 Android), `GUTTER` 16, `MAX_CONTENT_WIDTH` 720.
- NativeWind classes work too: semantic colours `bg-background bg-surface bg-surface-muted border-border text-fg text-fg-muted text-fg-subtle bg-primary bg-action text-on-action bg-accent text-danger bg-danger-soft ...` (names are the token names in kebab-case; `text*` becomes `fg*`, `textOn*` becomes `on-*`), raw scales `bg-teal-600 bg-marigold-400 bg-magenta-500 bg-parrot-500 bg-vermilion-600 bg-slate-100`, fonts `font-body font-body-medium font-body-semibold font-body-bold font-body-extrabold font-display-semibold font-display-bold font-display-extrabold`, 1 spacing step = 4pt (`p-4` = 16). Semantic colours switch with the system appearance automatically (CSS variables); opacity modifiers like `bg-primary/50` do not work on them.
- **Fonts**: Figtree (Regular, Medium, SemiBold, Bold, ExtraBold) and Bricolage Grotesque (SemiBold, Bold, ExtraBold), static TTFs in `assets/fonts` (OFL licences included), linked in `ios/Dayfuna/Fonts` (+ `UIAppFonts`, Xcode resources) and `android/app/src/main/assets/fonts`. The file name = PostScript name, so `fontFamily: 'Figtree-Bold'` resolves on both platforms. RN cannot synthesise weights for custom fonts: always set `fontFamily` per weight (use `<Text weight=...>` or `fonts.bodyBold`), never `fontWeight`.

### Components (`import { ... } from '../../components/ui'`)
| Export | Key props / notes |
|---|---|
| `Text` | `variant` display\|title\|heading\|subheading\|body\|bodySmall\|label\|caption\|overline, `color` (token), `weight` regular\|medium\|semibold\|bold\|extrabold, `align`, `maxScale` (OS font-scale cap; defaults per variant 1.2-1.5). Dynamic Type on. |
| `Pressable` | RN Pressable + iOS opacity / Android ripple, `haptic?: 'selection'\|'light'\|'medium'\|'success'\|'warning'\|'error'`, `pressedStyle`, `borderless`, default `accessibilityRole="button"`. Always pass `accessibilityLabel`. |
| `Screen` | `scroll`, `padded` (gutter 16/24), `topPadding`, `edges`, `keyboard` (avoidance, default on for scroll), `onRefresh`+`refreshing`, `footer` (slot, pass `StickyFooterBar`), `background`, `constrain` (720 col on tablets), `scrollProps`. Sets StatusBar style. Uses native SafeAreaView, so under a native header/tab bar the matching edge is already 0. For FlatList screens use `<Screen>` (no scroll) and put the FlatList inside with `contentContainerStyle`; tablets: use `useResponsive().columns`. |
| `Button` | `title`, `variant` primary(marigold)\|secondary(teal)\|ghost\|destructive, `size` sm\|md\|lg, `loading`, `disabled`, `icon` (lucide), `fullWidth`, `haptic`. One primary per screen. |
| `IconButton` | `icon`, **`accessibilityLabel` (required)**, `variant` plain\|soft\|solid, `size`, `selected`. 44/48pt target. |
| `Input` | `label` (required, floating-style label above), `error`, `hint`, `icon`, `password` (show/hide toggle), `right`, all TextInput props. `TextArea` (`minHeight`). Ref = `TextInputHandle`. |
| `Card` | `variant` elevated\|outlined\|flat, `padding`, `onPress` (then give `accessibilityLabel`). |
| `Badge`, `StatusPill`, `CountBadge` | `Badge label tone icon size`; `StatusPill status={BookingStatus}` (icon+word+tone); `CountBadge count` (0 renders nothing, 99+). Tones: neutral info success warning danger accent action. |
| `Chip` | `label selected onPress icon`; selected shows a check (not colour alone). |
| `SegmentedControl` | `options [{value,label,count?}] value onChange accessibilityLabel`. |
| `ListRow` | `title subtitle icon leading trailing onPress destructive noChevron`. |
| `Avatar` | `name uri size` with initials fallback. |
| `RatingStars` | `value count size compact onChange` (interactive when `onChange`). |
| `Skeleton`, `CardSkeleton` | `width height radius`; pulse respects reduce-motion. |
| `EmptyState` | `title message icon actionLabel onAction`. |
| `ErrorState` | `error` (any thrown value: offline/404 wording derived), `message`, `title`, `onRetry`, `retryLabel`. |
| `OfflineBanner` | mounted once in `App.tsx`; nothing to do. |
| `BottomSheet` | `visible onClose title children scroll footer maxHeightRatio`; drag handle, backdrop, back button, keyboard-safe, 560 max width. |
| `ToastProvider` / `useToast()` | `toast.success('..') / .error / .info / .show(msg,{type,action:{label,onPress},duration})`. Mounted in `App.tsx`. Appears at the top (not inside Modals). |
| `ConfirmProvider` / `useConfirm()` | `if (await confirm({ title, message, confirmLabel, cancelLabel, destructive })) ...`. `ConfirmDialog` is the controlled version. Name the action in `confirmLabel`. |
| `SectionHeader` | `title subtitle actionLabel onAction actionAccessibilityLabel`. |
| `PriceText` | `amount currency unit was variant color`; shows `৳4,750 per night`, speaks "4,750 Bangladeshi taka per night". |
| `PaintedFrame`, `Bunting` | decorative rickshaw-art plate (`paint` marigold\|magenta\|parrot\|teal, `compact`, `tilt`) and pennant strip. Use at most once or twice per screen (welcome, empty state, featured card). |
| `Divider` | `inset vertical`. |
| `StickyFooterBar` | CTA bar above the home indicator; pass as `<Screen footer={<StickyFooterBar>...}>`. |
| `SearchBar` | `value onChangeText onSubmit placeholder`, or `onPressField` for the tappable fake field on Home. |
| `Logo` | `variant` full\|mark, `height`; white artwork in dark mode. |

Dev only: `DesignGallery` route (Account placeholder -> "Design gallery (dev)") shows every component in light/dark.

### Responsive (`src/hooks/useBreakpoint.ts`)
`useResponsive()` returns `{ breakpoint ('phoneSmall' <360 | 'phone' | 'tablet' >=600), width, height, isLandscape, isSmallPhone, isTablet, gutter (16/24), contentWidth (<=720 on tablets), columns (1 phone / 2 tablet / 3 wide), tileColumns (2/3/4), select({phoneSmall?, phone, tablet?}) }`. `useBreakpoint()` returns just the name. Pure `getBreakpoint(width)`, `getResponsive(w,h)` for tests.

### Config, API and state
- `src/config/env.ts`: `API_BASE_URL` (dev: iOS `http://localhost:8000/api/v1`, Android `http://10.0.2.2:8000/api/v1`; release `https://dayfuna.com/api/v1`; set `DEV_API_HOST` for a physical device), `WEB_BASE_URL`, `LEGAL_URLS {privacy, terms, support}`, `SUPPORT_EMAIL`, `APP_SCHEME`, `UNIVERSAL_LINK_HOSTS`.
- `src/api/client.ts`: the one axios client. `request<T>(config)` unwraps `{success,message,data}`; `requestPage<T>(config)` returns `{data, meta}`. Request interceptor adds the Bearer token; on 401 (and 403 "token invalid / account no longer available") it refreshes ONCE with a shared promise, retries, and on a rejected refresh clears tokens and emits `onSessionExpired` (AuthContext then signs out). A refresh that fails only because the network is down keeps the session. Every failure rejects with **`ApiError`** (`status` (0 offline), `message` readable, `kind` network|timeout|http|unknown, `fieldErrors [{field,message}]`, `isNetwork, isUnauthorized, isNotFound, isValidation, fieldMessage(field)`). `errorMessage(e)` gives text for any thrown value.
- Typed API modules (all in `src/api/`, namespaced in `src/api/index.ts` as `authApi, userApi, serviceApi, categoryApi, agencyApi, bookingApi, paymentApi, reviewApi, notificationApi, chatApi, documentApi, blogApi, bannerApi, uploadApi`):
  - `auth.api`: `login, register({name,email,password,role?:'USER'|'AGENCY',phone?}), logout, getMe, forgotPassword(email), resetPassword(token,password)`
  - `user.api`: `getProfile, updateProfile({name?,phone?}), getUserDashboard, deleteAccount(password)` (`DELETE /users/me`, body `{password}`)
  - `service.api`: `getServices(ServiceQueryParams: page, limit, search, categoryId, agencyId, city, area, propertyType, minGuests, bedrooms, amenities (comma list), minPrice, maxPrice, isFeatured, checkIn, checkOut, sortBy price|rating|createdAt, sortOrder)`, `getFeaturedServices(limit)`, `getServiceBySlug`, `getServiceById`, `getServiceAvailability(id, from, to)` -> `{unavailable[], minNights, maxNights}`; host: `createService, updateService, deleteService, getMyServices(agencyId), getServiceBlocks, createServiceBlock, deleteServiceBlock`; `cleanParams()`
  - `category.api`: `getCategories, getCategoryById`
  - `agency.api`: `getAgencies, getAgencyBySlug, getAgencyDashboard, getAgencyBookings, updateAgency`
  - `booking.api`: `getBookings({page,limit,status,...})` (role-scoped), `getBookingById`, `createBooking({serviceId, checkIn, checkOut, guests, notes})` (409 = dates taken), `updateBookingStatus(id, status, reason?)`
  - `payment.api`: `getMyPayments, getPaymentByBooking, createPayment`
  - `review.api`: `getServiceReviews(serviceId,{page,limit}), getAgencyReviews, createReview(bookingId,{rating,comment}), replyToReview(reviewId, reply)`
  - `notification.api`: `getNotifications, getUnreadCount, markNotificationRead, markAllNotificationsRead, registerDevice(token,'IOS'|'ANDROID'), removeDevice`
  - `chat.api`: `getMyChats` (guest), `getAgencyChats` (host), `getOrCreateChat(bookingId), getChatMessages(chatId,{page,limit}), sendChatMessage(chatId, content), markChatRead`
  - `document.api`: `getDocumentsByBooking, uploadBookingDocument(bookingId, {uri,name,type}, name?)` (multipart field `document`), `deleteDocument`
  - `blog.api`: `getBlogs, getBlogBySlug`; `banner.api`: `getActiveBanners`
  - `upload.api`: `uploadImage({uri,name,type})` -> hosted URL (multipart field `image`)
- Types: `src/types/index.ts` (`User, Agency, Service, ServiceInput, Booking, BookingStatus, Chat, ChatMessage, Review, Blog, Banner, AppNotification, ServiceAvailability, ServiceBlock, UserDashboard, AgencyDashboard, Paginated<T>, ApiResponse<T>, PageParams`...). Decimal columns (`price`, `totalAmount`, `cleaningFee`, `nightlyRate`) arrive as **strings**: always wrap in `num()` (`src/lib/format.ts`).
- `src/lib/storage.ts`: `tokenStorage` (react-native-keychain: iOS Keychain / Android Keystore-backed; in-memory cache; wipes a stale Keychain after reinstall) and `prefs.getJSON/setJSON/remove` (AsyncStorage, non-secret: favourites, flags).
- `useAuth()` (`src/context/AuthContext`): `{ user, role, isAuthenticated, isHost, isAdmin, isLoading, login(email,pw), register(input), logout(), refreshUser(), updateUser(patch) }`. Errors are `ApiError`.
- `useAppMode()` (`src/context/AppModeContext`): `{ mode 'guest'|'host', setMode, toggleMode, canSwitch }`; only AGENCY users can be `host`; persisted. The Account screens own the "Switch to hosting / traveling" row.
- `useBadges()` (`src/context/BadgeContext`): `{ unreadNotifications, unreadMessages, refreshBadges() }`, polled every 60 s and on foreground. Call `refreshBadges()` after reading a thread or notifications.
- `useRequireAuth()` (`src/navigation/useRequireAuth`): `requireAuth(() => doThing(), 'Sign in to request this stay')` runs the action or opens the Login modal.
- Hooks (`src/hooks`): `useApi(fetcher, deps, {enabled, initialData})` -> `{ data, error: ApiError|null, loading, refreshing, refetch, refresh, setData }`; `usePaginatedList(page => api(...), deps, {enabled})` -> `{ items, loading, loadingMore, refreshing, error, hasMore, total, refresh, reload, loadMore, setItems }` (wire `onEndReached={loadMore}`, `onRefresh={refresh}`); `useDebounce(value, ms=350)`; `useIsOnline()`; `useReducedMotion()`; `useResponsive()/useBreakpoint()`.
- Pure helpers (`src/lib`, unit tested): `dates.ts` (`toISODate, parseISODate, addDays, todayISO, nightsBetween, formatDay, formatDayShort, formatDateRange, spokenDay, formatClock, formatDateTime, timeAgo, daysInMonth, monthLabel, weekdayIndex`), `format.ts` (`num, formatCurrency` -> `৳12,500`, `spokenCurrency, plural, firstName, badgeCount, groupDigits`), `stay.ts` (`PROPERTY_TYPE_LABEL, isStay, isTravelPackage, propertyTypeForCategory, priceUnitLabel, quoteStay(service, nights), priceBreakdown(quote), validateStayRequest(...)` (mirrors backend rules), `locationLine, mapsUrl, capacityLine, CANCELLATION_LABEL/TEXT/NOTE`), `status.ts` (`bookingStatusLabel/Tone, BOOKING_STATUS_*, PAYMENT_STATUS_*, guestBookingActions, hostNextStatuses`), `amenities.tsx` (`AMENITIES, amenityDef(key) -> {key,label,Icon}, amenityLabel`), `haptics.ts` (`haptic(kind)`), `utils.ts` (`cn, getInitials`).

### Navigation (`src/navigation`)
- Flat typed stack: `Tabs` (guest tabs Explore/Trips/Messages/Account, or host tabs HostDashboard/HostListings/HostBookings/HostMessages/HostAccount for AGENCY users in host mode) plus every planned screen as a root route. All route names and param types: `src/navigation/types.ts` (`RootStackParamList`, `StayFilters`, `RootStackScreenProps<'Name'>`, `GuestTabScreenProps`, `HostTabScreenProps`). `useNavigation<NativeStackNavigationProp<RootStackParamList>>()`.
- Registered placeholders (fill these in; names fixed): explore `Home Search Filters ServiceDetail Gallery AvailabilityCalendar DateGuests BookingReview BookingSuccess AgencyProfile BlogList BlogDetail`, trips `TripsList BookingDetail Documents Review`, messages `Inbox Thread`, account `Account EditProfile Notifications Favourites Settings LegalPage DeleteAccount About`, auth `Welcome Login Register ForgotPassword ResetPassword`, host `Dashboard Listings ListingEditor Bookings HostBookingDetail Availability Reviews`; each is `src/screens/<area>/<Name>Screen.tsx` exporting `<Name>Screen`. `InboxScreen` and `AccountScreen` serve both guest and host tabs (branch with `useAppMode()`). Shared stand-in: `src/screens/PlaceholderScreen.tsx`.
- Auth gating: browsing is public. Auth screens are a modal group present only while signed out; they unmount on login, revealing the screen underneath, so after `login()` just await it (no manual navigation needed; use `navigation.navigate('Tabs')` only if you want to reset). ADMIN users see only `AdminNotice`. Native stack header is on for pushed screens (titles set in `RootNavigator`); `Tabs`, `Search`, `ServiceDetail`, `Gallery`, `BookingSuccess` and auth screens hide it. Change per screen with `navigation.setOptions`.
- Deep links: `dayfuna://services/<slug>`, `dayfuna://agencies/<slug>`, `dayfuna://blog/<slug>`, `dayfuna://dashboard/bookings/<id>`, `dayfuna://reset-password?token=...` (paths mirror the web). `https://dayfuna.com/...` is configured too but only activates after the association files are published (see Store/native notes).
- Tab bar: safe-area aware, 12pt labels, token colours, unread badges (Messages = chats, Account = notifications). Navigation theme comes from tokens (`src/navigation/theme.ts`).

## Build log

(append newest at the bottom: date, agent/unit, what changed, what is verified, what is not)

### 2026-12-05 | Foundation (theme, UI kit, API/state, navigation, native config)

**Built**
- Identity: semantic light/dark tokens from the web palette (`src/theme/palette.js` is shared by `tailwind.config.js` and TS), spacing/radius/shadow/type scales, `useTheme()`, NativeWind classes + typed theme (NativeWind `inlineRem: 16` so `p-4` = 16pt). Figtree (5 weights) + Bricolage Grotesque (3 weights) static TTFs bundled and linked on iOS (Info.plist `UIAppFonts` + Xcode resources) and Android (`assets/fonts`); file name = PostScript name.
- Shared UI kit in `src/components/ui/` (29 exports, see Foundation API), responsive hooks, haptics, reduce-motion, offline banner (netinfo 12 works on 0.87), toast/confirm providers, painted frame, dev-only Design Gallery.
- API/state: single axios client (shared refresh-once, queue, logout only on rejected refresh, `ApiError` with field errors), Keychain token storage, `AuthContext`, `AppModeContext` (guest/host), `BadgeContext`, typed modules for every backend resource, `useApi`/`usePaginatedList`/`useDebounce`.
- Navigation: typed flat root stack + guest/host tab sets, auth modal group (only while signed out), ADMIN notice, deep links (`dayfuna://`, https prefixes ready), 39 placeholder screens under `src/screens/<area>/`.
- Native: iOS project/target renamed `AwesomeApp` -> `Dayfuna` (workspace, scheme, Podfile, pods reinstalled), bundle id `com.dayfuna.app`, 1.0.0 (1), Info.plist cleaned (empty location string removed, `ITSAppUsesNonExemptEncryption=false`, camera + photo purpose strings, URL scheme, UIAppFonts), `PrivacyInfo.xcprivacy` (already in the target; now declares collected name/email/phone/user content, no tracking), full AppIcon set (1024 without alpha), launch screen (brand colour + mark, dark variant). Android: package/applicationId `com.dayfuna.app`, versionName 1.0.0 / code 1, R8 + shrinkResources on release, release signing from properties/env, only INTERNET + ACCESS_NETWORK_STATE, backup disabled (+ data extraction rules), adaptive + monochrome icon, brand window background, custom-scheme + https App Link intent filters.
- Removed: all old screens/components (`screens/public|auth`, `components/service|agency`, old ui), `useBooking`, old theme/utils, template test. No new unused deps (`sharp` is only `npm i --no-save` for the asset script).
- Brand art is reproducible: `npm i --no-save sharp && node scripts/brand/generate-assets.js` (white silhouette of the "df" mark from `src/assets/logo-mark.png` on a teal gradient plus a marigold/magenta/parrot pennant strip). It also writes `assets/store/ios-icon-1024.png` and `play-icon-512.png`.

**Android release signing**: put in `~/.gradle/gradle.properties` (never in the repo) `DAYFUNA_UPLOAD_STORE_FILE`, `DAYFUNA_UPLOAD_STORE_PASSWORD`, `DAYFUNA_UPLOAD_KEY_ALIAS`, `DAYFUNA_UPLOAD_KEY_PASSWORD` (or same names as env vars). Without them `assembleRelease`/`bundleRelease` produce an unsigned artifact on purpose (never the debug key). Bump `versionCode` in `android/app/build.gradle` per upload.

**Universal links (not active yet)**: needs `https://dayfuna.com/.well-known/apple-app-site-association` (appID `<TEAMID>.com.dayfuna.app`, paths `/services/*` etc.) plus the Associated Domains entitlement (`applinks:dayfuna.com`) once the App ID has the capability, and `https://dayfuna.com/.well-known/assetlinks.json` with the Play signing SHA-256 for Android.

**Verified (real runs)**
- `npx tsc --noEmit` clean; `npm run lint` 0 errors 0 warnings; `npm test` 12 suites / 126 tests pass (dates, format, stay rules/quote, status, amenities, contrast AA for light+dark, type scale, ApiError mapping, client refresh/queue/logout/offline, token storage, hooks, breakpoints, component a11y).
- `react-native bundle` for ios and android succeed.
- `bundle exec pod install` works (keychain, haptics, netinfo, webview, gesture-handler 3, svg, screens all link on RN 0.87 new arch).
- iPhone 17 simulator: app builds, installs, launches; Bricolage titles, Figtree body, taka sign, paper background, teal tab bar, marigold primary button verified in light and dark by screenshot (Design Gallery temporarily mounted as the Explore tab, then reverted).

**Not verified**
- Android build/run (no SDK/JDK): manifest/gradle/resources only reviewed by reading. Keyboard avoidance on Android edge-to-edge (`behavior="padding"`), ripple, adaptive/monochrome icon rendering, R8 keep rules.
- NativeWind semantic classes (`bg-surface`, CSS-variable dark switching) compile in Metro but were not eyeballed on device; the kit itself uses the typed theme.
- BottomSheet drag, Toast, ConfirmDialog, PaintedFrame, launch screen storyboard rendering, tablet layouts (components tested logically; Design Gallery shows them but they were not inspected beyond the top of the page).
- Real login flow against the local backend from the app (API modules are typed from live responses; the client logic is covered by unit tests with a fake adapter).

**Decisions for the user**: (1) camera/photo purpose strings are present for planned document and listing-photo uploads; remove them if those features are dropped. (2) ATS keeps `NSAllowsLocalNetworking` (dev localhost) in all builds; it does not allow public HTTP. (3) The "df" source mark is only 329px wide, so the 1024 icon is slightly soft: supply a vector/hi-res mark and re-run the script. (4) `react-native-edge-to-edge` is still in package.json from before (native-only, kept per CONTEXT policy).

### 2026-12-05 | Agent A (Explore + Booking) | favourites contract (written first for Agent B)
`src/hooks/useFavourites.ts` exports `useFavourites()` -> `{ ids: number[], isFavourite(id), toggle(service), items: ServiceSummary[] }` (items newest-first, persisted via `prefs` key `favourites.v1`, shared module store so every heart updates at once; `toggle` accepts a `Service` or `ServiceSummary` and returns nothing relevant to render). Also exports `ServiceSummary`, `toSummary`, `toggleFavourite`. A reusable `ServiceCard` (list|compact|grid) lands in `src/components/service/ServiceCard.tsx`.

### 2026-12-05 | Agent A: Explore + Booking (Home, Search, Filters, Detail, Gallery, calendars, booking flow, Agency, Blog)

**Built (screens in `src/screens/explore`)**
- `HomeScreen`: deep-teal hero in the rickshaw identity (white wordmark, display headline with marigold "stay"/"trip", `PaintedFrame` search entry, `Bunting` edge), the 4 real categories as soft-colour tiles, `/banners/active` rails (HOME_HERO under the categories, HOME_MID between sections; links resolved by `resolveBannerLink`, sign-up banners hidden once signed in), featured stays rail, popular destinations (live count + photo per city), "New on Dayfuna", travel stories rail, pull-to-refresh across all sections, per-section skeleton/error/retry.
- `SearchScreen`: back + debounced `SearchBar` + filter button with applied-count badge, applied-filter chips (tap to remove, "Clear all"), result count (live region), sort sheet (Recommended, Newest, price asc/desc, Top rated), infinite `FlatList` (12/page, footer spinner, footer retry), pull-to-refresh, skeletons, empty state with "Clear filters", full-screen error with retry; 2/3 columns on tablets. Deep-link params (strings) are coerced by `normalizeFilters`.
- `FiltersScreen` (modal): category, type of place, city (+ free-text area), dates (inline `RangeCalendar`), guests, bedrooms, min/max price (validated), amenities (all 23). Footer shows live "Show N places" (limit-1 count query) and "Clear all"; applies back to Search with `popTo('Search', params)`.
- `ServiceDetailScreen`: paged photo carousel (tap -> Gallery), floating back/share (native `Share`)/favourite, badges, title, location, rating, key facts, host card (-> AgencyProfile), expandable description, amenities with icons (8 + "Show all N"), included features/requirements (packages), address + "Open in Maps", check-in/out + min/max nights, house rules, cancellation policy, availability button, reviews (author names, host replies, show more), sticky booking bar (price, or total once dates are known; "Check dates" / "Request to book" / "Choose trip details"). Max-width column on tablets.
- `GalleryScreen` + `ZoomableImage`: full-screen dark pager, pinch (JS gesture-handler + core Animated, works on both platforms), pan while zoomed, double-tap zoom, counter, close.
- `AvailabilityCalendarScreen`: month calendar of taken/free nights, range select, Continue -> DateGuests.
- `DateGuestsScreen`: range calendar (taken nights from `/services/:id/availability`, check-out may be the day another guest arrives, min/max nights explained on refused taps, past days disabled), guests stepper capped by `maxGuests`, live price breakdown, Continue. Travel packages: people stepper (no nights), optional single-day preferred start, per-person total.
- `BookingReviewScreen`: summary + Change, price (nights x rate + cleaning / people x price), host note (1000 chars), house rules, cancellation policy, notices (hosts/admins cannot book), `POST /bookings` with friendly 409/422/network/404 messages (409 offers "Choose other dates"), login gate via `useRequireAuth` (Login modal; on return a toast says to tap Request again - nothing is auto-submitted, dates/guests/note are kept).
- `BookingSuccessScreen`: summary from `GET /bookings/:id`, status pill, next steps, "View my trip" (stack reset to Tabs/Trips + BookingDetail), "Keep exploring"; Android back leaves the flow instead of returning to the form.
- `AgencyProfileScreen`: cover, avatar, verified badge, rating/listings/bookings stats, about, tap-to-call/email/website, Listings and Reviews tabs (paginated).
- `BlogListScreen` (paginated, 2 columns on tablets) and `BlogDetailScreen` (share in header, plain-text body split into headings/paragraphs).

**New shared pieces (all additive)**
- `src/hooks/useFavourites.ts` (contract above), `src/hooks/useService.ts` (`useService(slug)` with an in-memory cache so booking steps open instantly, `useAvailability(serviceId)`), `src/hooks/useDestinations.ts`.
- `src/components/service/`: `ServiceCard` (variants `list` | `grid` | `compact`, heart overlay, full spoken label), `FavouriteButton`, `ServiceImage` (photo with icon fallback), `ReviewItem`, `DetailSection`.
- `src/components/calendar/RangeCalendar` (range or single-day mode), `src/components/booking/` (`GuestStepper`, `PriceBreakdown`+`priceRows`, `DatePair`, `ServiceMini`), `src/components/explore/` (`PhotoCarousel`, `ZoomableImage`, `BlogCard`, `CategoryTile`, `DestinationTile`, `PromoBanner`, `Rail`).
- `src/lib/explore.ts` (pure, tested): filters <-> query, sort keys, banner link resolution, availability/range selection (`selectDate`, `dayStatus`), `bookingKind`, `packageTotal`, `bookingErrorMessage`; `src/lib/destinations.ts` (city list).
- `src/navigation/types.ts`: added optional `startDate` to `DateGuests` and `BookingReview` params (additive, packages).

**Backend gaps / decisions**
- No cities/facets endpoint: Home destinations and the Filters city chips use a fixed list of the demo data's cities (`src/lib/destinations.ts`), with live counts from `GET /services?city=&limit=1`. A `GET /services/cities` (name, count, cover) would replace it.
- Service reviews list endpoint is `/reviews/services/:id` (not under `/services`); used as the brief says.
- Booking for TRAVEL_PACKAGE sends `{serviceId, guests, notes, scheduledDate}`; the per-person total is computed client-side for display only (the server computes the real total).

### 2026-12-05 | Agent C: Host mode (Today, Listings, ListingEditor, Bookings, HostBookingDetail, Availability, Reviews)

**Built** (`src/screens/host/*`, `src/components/host/*`, `src/lib/host.ts`, `src/lib/listingForm.ts`, `src/hooks/useHostAgency.ts`)
- **Today** (`DashboardScreen`): greeting + "Travel mode" switch button, "N requests to answer" card, arriving/leaving tiles, today's guests (includes confirmed stays that should already be checked in), this-month booked revenue + occupancy, six-month revenue bars (react-native-svg, no chart lib), quick actions, pull-to-refresh, quiet refresh on focus, skeleton/error states. Month numbers are computed on-device from `/bookings` (see gaps).
- **Listings**: photo, status, price, facts, rating, bookings count, live/paused switch (confirm before pausing), Edit, Calendar, add button, empty state, pagination, 2-column on tablets.
- **ListingEditor** (create + edit): sections (about, photos, location, capacity, amenities, pricing, check-in/stay length, rules/cancellation), category chips drive property type (stay fields hidden for travel packages), Zod schema mirroring `service.validator.ts` (`lib/listingForm.ts`), server field errors mapped back, photos from library/camera uploaded through `/uploads` with cover/reorder (move buttons, screen-reader friendly)/remove, draft protection on back/swipe (`beforeRemove`), keyboard-safe, sticky save bar.
- **Bookings**: Pending / Upcoming / Staying / Past segments (server status filter; Past filtered client-side because the API takes one status), debounced search (guest, listing, number), pending count, pagination, pull-to-refresh.
- **HostBookingDetail**: status, timing hint, guest card (message / call / email), stay (times from the listing), price breakdown (+ commission/payout only when the API returns `commission`), payment, guest documents (open), cancellation reason. Actions from `hostBookingActions`: PENDING confirm / decline (reason sheet), CONFIRMED mark checked in / cancel (reason), IN_PROGRESS complete, each behind a confirm dialog; 422/409 refreshes the booking. "Message guest" opens/creates the chat then `Thread`.
- **Availability**: month calendar (guest bookings read-only, blocked nights dashed, range select), reason, block, unblock via list or tapping a blocked day, 409 explained, refresh.
- **Reviews** (route `HostReviews`): average + count, "Needs a reply" filter, reply/edit reply sheet (1-1000 chars), pagination, listing title per review.
- Additive shared changes: `bookingApi.getBookings` accepts `search/sortBy/sortOrder`; `ServiceInput` allows `isActive`; `Booking` type gains `chat`, `commission`; deep links `agency/services/:serviceId/availability` and `agency/reviews`.
- Mode switch: "Travel mode" button on Today and Listings, plus the Account row ("Switch to traveling" / "Switch to hosting", owned by the account agent). An AGENCY user browses as a guest in guest mode.
- Tests: `lib/__tests__/host.test.ts`, `listingForm.test.ts`, `components/host/__tests__/host-components.test.tsx` (25 + 5).

**Verified (real runs)**: tsc clean, `npm run lint` clean, `npm test` 24 suites / 218 tests green, iOS + Android bundles build. On the shared iPhone 17 Pro Max (light, one dark check) against the live backend as farhana: Today (real arrivals, revenue, occupancy, chart), Listings (3 real listings), Bookings (empty Pending state, segment labels), HostBookingDetail (booking 885: guest, stay, actions), ListingEditor (edit prefill), Availability (booked nights 3-5 Dec shown), Reviews (4 reviews, reply shown). API calls used by actions checked with curl: confirm, decline with reason (CANCELLED), block, 409 on overlap, unblock.

**NOT verified**: no taps were possible (no accessibility permission for the simulator), so interactions (toggles, confirm dialogs, reason sheet, photo picking/camera, saving a listing, replying) are code-reviewed and API-checked only. No iPad/small-phone/large-text screenshots (single device rule). Android not run (bundle + review only: camera permission requested at runtime, keyboard padding via `Screen`).

**Backend gaps and decisions (for the owner)**
1. `service.validator.ts` strips `thumbnail`/`gallery` and `service.service.ts` never stores them, so uploaded listing photos are sent but NOT persisted (PATCH returns the old thumbnail). Photos upload fine to `/uploads`. Needs backend support.
2. Host cannot reactivate a paused listing: `GET /services` and `PATCH /services/:id` only see `isActive: true`; `PATCH /services/:id/active` is admin-only. The switch pauses a listing (it then leaves the list) and the confirm says support can restore it.
3. Declining is `CANCELLED` + reason: the API rejects `REJECTED`. `hostNextStatuses` in `lib/status.ts` still lists REJECTED (unused by host screens, left as is). The backend also lets a host send CANCELLED from any status; the UI only offers it on PENDING/CONFIRMED.
4. `/agencies/dashboard` has no month earnings/occupancy; computed on-device from up to 100 bookings per status (fine for demo, wants a server aggregate for big hosts). No payout/commission data exists (`commission` is null for all demo bookings), so none is invented.
5. `/auth/login` returns the user without `agency`; `useHostAgency` calls `/auth/me` once when it is missing.
6. Host `GET /chats/agency` rows have no guest `user`; the Thread title falls back to the booking.
7. Guests can only cancel PENDING on the backend, but `guestBookingActions` in `lib/status.ts` allows cancelling CONFIRMED (guest side, not mine).
8. Test data touched: booking 959 (tariq, service 1, Mar 2027) created then cancelled while testing.

**Verified (real runs)**
- `npx tsc --noEmit` clean; `npm run lint` clean (0 errors, 0 warnings); `npm test` 23 suites / 213 tests pass (mine: `lib/explore` 16 tests for filters, sort, banner links, availability and range selection, package totals, booking error wording; `useFavourites` toggle/order/persist/hydrate; RangeCalendar/GuestStepper/PriceBreakdown rendering and a11y; blog heading rule). iOS and Android `react-native bundle` (release, `--dev false`) both succeed.
- iPhone 17 simulator (light): Home verified by screenshot (hero, painted search plate, bunting, category tiles with live counts, banner rail starting). Data was confirmed against the live API (categories, banners, featured/new, blogs, agencies, service reviews with author names, availability).

**NOT verified on a device** (the shared simulator was taken over by another agent's signed-in host session, and the iOS "Open in Dayfuna?" deep-link prompt plus AppleScript taps proved unreliable, so the remaining screens were verified by tsc/lint/unit tests and code review only): visual check of Search, Filters, Service detail, Gallery pinch/zoom (gesture code is JS gesture-handler + core Animated and was never exercised), calendars, DateGuests, BookingReview, BookingSuccess, Agency, Blog; dark mode and large-text passes for all Explore screens; iPhone SE and iPad layouts (by reasoning only: gutters/columns/max-width come from `useResponsive`, all rows wrap or truncate); end-to-end booking submit against the backend; login-gate round trip. Android was never run (no SDK): back handling on BookingSuccess, keyboard avoidance in Filters/BookingReview and ripple are code-reviewed only. Please do a visual pass on these before release.

### 2026-12-05 | Agent B: Auth + Trips + Messages + Account

**Built (screens)**
- Auth (`src/screens/auth`, `src/components/auth`): `Welcome` (painted plate, create / sign in / keep browsing), `Login` (RHF + Zod, `textContentType`/`autoComplete` for password managers, focus chain, optional "reason" banner from `useRequireAuth`), `Register` (guest vs host radio cards -> role `USER` / `AGENCY`; host adds a business name; live password rule checklist; terms checkbox linking to the legal pages; phone optional), `ForgotPassword` (generic "if an account exists" success), `ResetPassword` (token from `dayfuna://reset-password?token=`, or paste-a-code field when opened without one). Server field errors land under their field (`mapAuthError`), 409 on register -> email field, 429 -> calm wait message, offline wording kept, login failure is one form-level message.
- Trips: `TripsList` (Upcoming / Past / Cancelled; the backend filters one status at a time so a segment is the merge of several queries, sorted client-side; pull-to-refresh, pagination, silent refresh on focus, skeletons, empty states leading to Explore, signed-out state, 2/3 columns on tablets), `BookingDetail` (stay card -> listing, dates/times/guests, status timeline with icon+text, price breakdown, payment info, host card with call/email/message, documents entry, own review display, cancel via reason sheet then confirm dialog, contextual sticky CTA: Message host or Write a review), `Documents` (list, add via Files / photo library / camera with up-front type and 10 MB validation, delete with confirm, permission-denied path to Settings), `Review` (1-5 stars + comment, friendly errors).
- Messages: `Inbox` (guest `/chats/my`, host `/chats/agency`; unread dot + bold, preview, quiet 15 s poll while focused), `Thread` (inverted list, day separators, grouping within 5 min, optimistic send with sending/failed+retry states, polling every 4 s while focused and foregrounded, marks read and refreshes badges, keyboard-safe composer that only clears the home indicator while the keyboard is closed, "Read" under the last read message, link to the booking).
- Account: `Account` (profile header, hosting switch for AGENCY, Notifications with unread count, Favourites, Settings, Help, About, Sign out with confirm, Delete account; signed-out variant), `EditProfile` (RHF/Zod, name + phone), `Notifications` (paginated, unread styling, mark one/all read, taps route to the booking or chat, host mode routes to `HostBookingDetail`), `Favourites` (`useFavourites` + Agent A's `ServiceCard`), `Settings` (appearance System/Light/Dark persisted and applied app-wide via `Appearance.setColorScheme`, language note, legal links, version, delete), `About`, `LegalPage` (in-app `react-native-webview` of `/privacy` `/terms` `/contact` with a native fallback: try again / open in browser / email support), `DeleteAccount` (explains what is removed and kept, password field, confirm dialog, `DELETE /users/me`, 409 active-bookings message with a "View my bookings" button, wrong password as a field error, then navigation reset to Explore and sign out). Delete is reachable from Account, Settings and About.

**New shared pieces / additive edits**
- `src/lib/appearance.ts` (`initAppearance`, `setAppearance`, `useAppearancePref`); `App.tsx` calls `initAppearance()` once in `Root`.
- `src/config/env.ts`: `APP_VERSION`, `APP_BUILD` (keep in step with the native version).
- `src/api/auth.api.ts`: `RegisterInput.agencyName?`. `src/components/ui/index.ts` exports `TextInputHandle`. `EmptyState` and `ErrorState` now centre their action button (`Button` defaults to `alignSelf: flex-start`, which ignored the parent's `alignItems: center`).
- Pure logic in `src/components/{auth,trips,messages,account}` (schemas, authErrors, segments, timeline, documentRules, priceRows, threadModel, chatModel, notificationTarget) with 47 unit tests plus component tests (RoleCards radio semantics, PasswordChecklist speech, MessageBubble labels/retry).
- Layout note for everyone: on pushed screens with a native header, `Screen`'s default `edges` includes `top`, which leaves a ~60 pt gap on iOS 26 (the header does not zero the native top inset). My pushed screens pass `edges={['left','right','bottom']}`; other areas' pushed screens may show the same gap.

**Verified (real runs)**
- `npx tsc --noEmit` clean; `npm run lint` 0 problems; `npm test` 24 suites / 218 tests pass; `react-native bundle` for ios and android both succeed.
- iPhone 17 Pro Max simulator, real backend, signed in as the demo guest (a temporary JS dev driver, since removed, did login and navigation because taps are not possible here): Trips, Booking detail (confirmed and completed), Messages inbox (unread dot, tab badge), Thread (grouping, day separator, Read, composer), Notifications, Documents (empty), Review, EditProfile, DeleteAccount, Account, Favourites (empty), light, dark (Thread, Account) and extra-extra-large text (Account); signed out: Welcome, Login (with reason), Register.
- API contract with curl: login, bookings/chats/notifications shapes, register AGENCY, `DELETE /users/me` wrong password -> 422 with a `password` field error, correct password -> success and the account can no longer sign in.

**NOT verified**
- Any tap interaction (form submit, cancel flow, confirm dialogs, optimistic send/retry, polling, mark read, document picking and camera permission, delete flow in the UI, WebView load of the real legal pages, appearance override toggle) - code review, unit tests and API checks only. iPhone SE, iPad, Android (never run; keyboard padding via `Screen`/`KeyboardAvoidingView`, back button via native stack) and the signed-out Trips/Messages empty states were not seen on a device. Dark mode of Welcome/Login/Register/Settings/Trips and large text of the other screens were not screenshotted.
- Push registration skipped (no push library is installed; `POST /notifications/devices` needs a real token).

**Backend gaps / decisions**
1. `PUT /users/profile` ignores `avatar` (zod schema only allows name/phone), so avatar upload is not offered; EditProfile says photos are not available yet.
2. `POST /auth/register` strips `agencyName` (validator has no such field; the service reads it via `as any`), so a host's business name is not saved and the agency is named after the person. The app sends it anyway.
3. `GET /chats/agency` rows have no guest `user`, so host inbox rows read "Guest <booking number>".
4. Bookings list filters one status at a time (no comma list), so Trips merges several queries.
5. Booking payload has no `cancellationPolicy`, so the detail screen shows the general refund note instead of the listing policy.

### 2026-12-05 | Store submission documentation

`STORE_LISTING.md` (repo root) holds the paste-ready App Store / Google Play copy, screenshot plan, Apple review notes, privacy/Data safety answers, age rating and declarations, account-deletion plan, release checklists and the known-gaps/review-risk list. Documentation only; no code or native config changed. Owner TODOs are marked `TODO(owner)` in that file.

### 2026-12-05 | Visual QA + polish agent (every screen looked at on the iPhone 17 Pro Max)

**Method.** A temporary JS driver (removed; verified by grep and `git status`) polled a local script, signed in with the demo accounts, navigated to any route/params, scrolled the active ScrollView, set a forced window size (320x568 and 820x1100, scaled into the Pro Max) and ran API/handler calls. Screens were looked at in light, dark, extra-extra-large text, small-phone width and tablet width as listed below. Single simulator `dayfuna-test` only; no other device, runtime or large file was created.

**Defects fixed**
1. **Top gap on every pushed screen with a native header (iOS 26).** `Screen` now drops the `top` edge by default when a navigation header is showing (`HeaderShownContext` from `@react-navigation/elements`, added to package.json; it was already installed transitively). Explicit `edges` still win. Fixes DateGuests, AvailabilityCalendar, BookingReview, BookingDetail, Trips detail screens, Notifications, Settings, About, EditProfile, Reviews, etc. Tested in `components/ui/__tests__/layout.test.tsx`.
2. **ServiceImage layout bug.** The photo used `height: 100%` inside a stretched parent, so on tablets (2-column Trips) the photo's intrinsic size made cards ~2x too tall. The photo is now absolutely filled.
3. **Gradient scrims were inset by their padding** (Home destination tiles and promo banners showed a lighter box inside the photo, and tile captions looked clipped). Gradient is now a full-bleed layer with the text in a sibling layer (`DestinationTile`, `PromoBanner`).
4. **Status bar vs content.** ServiceDetail and Home scrolled content underneath the clock/Dynamic Island with unreadable text. Both now show a solid scrim and switch the status-bar style once the hero has scrolled away (light over hero, themed afterwards). Thread had no `StatusBar` at all (white clock on cream after a modal): added.
5. **Small phones.** `DatePair` dropped the weekday below 400pt wide and may wrap to 2 lines (it truncated "Sat, 10 Ap..." at 320-375pt); the BookingReview footer caption can wrap instead of cutting "Total, paid to t...".
6. Welcome was top-heavy over an empty lower half on tall phones: content now leads down by a clamped amount of the window height.
7. Documents intro text sat 4pt under the header (padding 8 -> 16).
8. **Modals had no visible close button** (Filters, Write a review): both now have a 44pt "Close" icon button in the header (swipe-down and Android back still work).
9. Android: `navigationBarTranslucent` on the BottomSheet and ConfirmDialog Modals (edge-to-edge is on; otherwise the dim layer stops above the nav bar).

**What was checked, per screen (L = light, D = dark, XXL = extra-extra-large text, S = 320-375pt phone, T = 820pt tablet, states)**
- Welcome L (fixed), Login L (with reason banner), Register L, Forgot L, Reset L (signed-out Trips/Messages/Account empty states L).
- Home L/D/XXL/S/T (scrolled through all rails, banners, destinations), Search L/S/T + empty ("No places found") + applied-filter chips and count badge, Filters L/XXL (+ close button), ServiceDetail L/D/XXL/S/T (full scroll), Gallery L, DateGuests L/D/S, AvailabilityCalendar L, BookingReview L/D/XXL/S, BookingSuccess L/XXL/S, AgencyProfile L/T, BlogList L, BlogDetail L (scrolled).
- Trips L/D/XXL/S/T, BookingDetail L/D (full scroll), Documents L (empty), Review L, Inbox L, Thread L/D/XXL, Notifications L, Account L/D/XXL/T (guest + signed-out), EditProfile L, Favourites L (empty) and D (with a saved stay), Settings L, LegalPage L (WebView of the live site), DeleteAccount L, About L.
- Host (farhana): Today L/D/XXL (scrolled, chart), Listings L/D/XXL, Bookings L/D/XXL (empty Pending), HostBookingDetail L/D/XXL, Availability L, ListingEditor L (all sections), Reviews L, Messages L, Account L (tab bar with 5 tabs and badge).
- Shared: toast (error with action), confirm dialog (destructive) L/D, bottom sheet L/D, tab bars (guest, host, badge).

**End-to-end behaviour driven against the live backend (all passed)**
- Login round trip; token refresh: a corrupted access token was replaced transparently (`/auth/me` succeeded).
- Session persisted across an app restart (token in Keychain); favourites persisted across restart; appearance override (dark) persisted across restart and returned to System afterwards.
- Stay booking submit (guest, listing 23, 3 nights: total 29150 returned), duplicate/overlap submit -> 409 with the friendly dates message, then cancel -> CANCELLED. Test bookings created and cancelled: 960 (guest), 961 and 962 (listing 1, host confirm -> cancel, and host decline with reason).
- Document upload (multipart field `document`, PNG) then list then delete on booking 928.
- Chat: `getOrCreateChat`, send, list, mark read on booking 928 (left one message "QA test message" in that demo thread).
- Delete account on a freshly registered throwaway guest: wrong password -> 422 with a `password` field error, correct password -> success, sign-in afterwards -> 401.

**Not verified / remaining gaps**
- Taps are impossible, so UI-driven interactions were not exercised (the login-gate resume flow, form submits via the buttons, confirm/sheet button presses, pinch-zoom, photo/camera pickers, reply sheet); the underlying handlers/APIs were called programmatically as above and the gate flow was reviewed in code only.
- Offline banner and the full-screen network-error state were not triggered (needs a real connectivity change); the 404 error state (blog) and the empty states were seen. ADMIN "use the web dashboard" screen not rendered (needs an admin session; trivial screen).
- iPhone SE and iPad were emulated by forcing window width/height inside the Pro Max (breakpoints, columns, wrapping), so real device insets, tab-bar styling on iPad and rotation were not seen. Modal pages (Filters, Review) show the clock dark-on-dark when presented over the teal Home hero; left as is (iOS sheet behaviour).
- LegalPage loads the full web page including the site's own header and "Draft" notice; hiding the web chrome needs DOM knowledge of the site and was not attempted. HostBookingDetail's stacked sticky actions take about a quarter of the screen at XXL text. AgencyProfile's header area is not width-constrained on tablets.
- A one-off black status-bar clock in dark mode was seen once during a hot-reload session and could not be reproduced on cold starts or live appearance switches.
- **Android was never run** (no SDK/JDK). Reviewed: hardware back is handled on BottomSheet/ConfirmDialog (`onRequestClose`), BookingSuccess (`BackHandler`) and the native stack; edge-to-edge is on (`edgeToEdgeEnabled=true`), keyboard avoidance relies on `Screen`'s `KeyboardAvoidingView padding` and the Thread/BottomSheet equivalents, adaptive + monochrome icon and night colours exist. Still needs a real Android run: keyboard padding under gesture/3-button navigation, status/navigation bar icon colours in light/dark, ripple, Modal overlays under the nav bar (`navigationBarTranslucent` added blind), font scaling at 200%, and the BackHandler on BookingSuccess.

**Gates.** `npx tsc --noEmit` clean; `npm run lint` clean; `npm test` 25 suites / 223 tests pass; iOS and Android `react-native bundle` (release) succeed. The Debug app at `ios/build/dd` did not need a rebuild (JS-only changes).

### 2026-12-05 | Finish pass: backend adaptation, UGC safety (Apple 1.2), store readiness

**Changed**
- A. Backend adaptation: `getMyServices` uses `/services/mine?status=`; Host Listings has All/Live/Paused, working resume (`PATCH /services/:id/active`), "Paused by Dayfuna. Contact support." when `deactivatedByAdmin` (and the 403 message). ListingEditor sends `thumbnail` and `gallery` (max 30), prefills, clears with null/[] on edit. Register `agencyName` honoured. EditProfile avatar upload (`AvatarPicker`, https URL, 5MB), "not available" note removed. Host Dashboard uses server `monthlyRevenue`/`currentMonth` with on-device fallback (`withServerStats`). Chat inboxes and tab badge use `user` and `unreadCount`. BookingDetail refund note uses `service.cancellationPolicy`; no guest-side commission. Transitions match the API: guest cancels only PENDING (CONFIRMED: "Message host to cancel"), no host Complete before check-in, decline = CANCELLED + reason, REJECTED removed, IN_PROGRESS -> CANCELLED allowed. Home destinations and Filters city chips use `/services/cities` with the hardcoded list as offline fallback.
- B. UGC: `report.api.ts`, block APIs, `ReportSheet`, `ActionMenu`, `useBlockUser`, `moderation.ts`. Entry points: message long-press, chat header menu (report/block), review reports (service detail, agency profile), listing report (detail overflow), host/guest report-block (agency header, HostBookingDetail). Thread composer disables with a banner on the chat 403s. Settings > Safety > Blocked users screen (list, unblock confirm, empty state, deep link `settings/blocked`). Register shows consent copy with Terms/Privacy links and community rules; rules also in Settings, About, LegalPage bar.
- C. Store: `PrivacyInfo.xcprivacy` declares 8 collected types, none tracking; required-reason entries checked against RN, async-storage and image-picker manifests. `package.json`/lock 1.0.0 (name unchanged), `version.test` checks agreement. LegalPage hides web header/footer/Draft notice via injected CSS/JS (`legalWeb.ts`), skeleton, 20s timeout, error/offline fallback. QA: HostBookingDetail compact sticky bar when `PixelRatio.getFontScale() > 1.2`; AgencyProfile width constrained on tablets; modals are now `fullScreenModal` (fixes status-bar contrast; note: no swipe-down dismiss, the Close button and Android back remain). STORE_LISTING.md sections 6 and 10 updated.

**Verified live against the dev backend:** listing create/update/clear with photos and public detail; pause/resume and admin-pause 403; `agencyName`; avatar (https ok, http rejected); reports (409 on duplicate) and blocks; chat 403 messages.
**Verified on the iPhone 17 Pro Max (Debug, driver, no taps):** Thread header menu, LegalPage Terms (web chrome gone), guest BookingDetail, host Listings segmented control and badges, host inbox names/unread, Dashboard server numbers, HostBookingDetail at accessibility XXL, BlockedUsers list, Filters full-screen with API cities.
**Not verified:** any tap interaction (ReportSheet, long-press, block confirm, avatar picker, Register look, cancellation card below the fold); Android (never run, reviewed by reading only); tablets and small phones for the new screens.

**Dev DB test rows:** listing 223 "ZZ QA temp listing" (soft-deleted); report row id 1 (tariq -> user 377); throwaway AGENCY user 377 ("Zed QA", agency "ZZ QA Stays"), deleted via the account-deletion API; uploaded placeholder images; blocks created and removed.

**Web Terms wording needed:** a "Content and conduct" section: no objectionable content (spam, harassment, scams, sexual, violent or illegal content); users can report content and block users in the app; Dayfuna may remove content and suspend accounts; a contact for reports. Web pages still show "Draft: pending legal review" (app hides it).

**Cleanup:** temporary driver and App.tsx edits removed, Metro 8086 and command server stopped, sim lock released, simulator shut down, screenshots deleted.

### 2026-12-12 | Publishing kit (store scripts, assets, metadata, screenshots, web drafts, wizard)

**Added** (no app code changed; nothing committed): `scripts/release/` (`preflight.sh`, `bump-version.sh`, `ios-archive.sh`, `android-bundle.sh`, `android-keystore.sh`, `validate-metadata.sh`, `capture-screenshots.sh` + `shot-session.js`/`shot-post.js`/`shot-driver.template.txt`, `publish-wizard.sh`, `lib.sh`), `ios/ExportOptions.plist` (team id placeholder), `store/{assets,metadata,screenshots,web}` + `store/README.md`, `scripts/brand/{trace-mark,generate-store-assets}.js`, `assets/brand/df-mark.svg`, `PUBLISHING.md`, Jest `src/config/__tests__/storeKit.test.ts`, `.gitignore` entries.
**Fixed along the way:** the 1024 App Store icon (and the Xcode copy and Android legacy icons) had an alpha channel, which App Store Connect rejects; `generate-assets.js` now removes it. App icons were regenerated from the traced vector mark (crisper; flat silhouette only, original two-tone shading is not reproducible from 329px).
**Verified:** `bash -n` on all scripts (shellcheck not installed); preflight run (owner/Android items FAIL as expected); unsigned iOS Release build for iphoneos succeeded and embedded `main.jsbundle` + `PrivacyInfo.xcprivacy` (derived data deleted); iOS and Android release JS bundles build; `bump-version.sh` tested on a temp copy (idempotent, round trip byte-identical); `android-keystore.sh` tested with a stub keytool (passwords 600 files, gradle block idempotent, refuses overwrite); screenshots captured from the dayfuna-test simulator (10 frames, 1320x2868) with a temporary driver that was removed (grep clean).
**Not verified:** Android build (no JDK/SDK), real keytool, iOS signing/archive/upload (no Apple team), iPad and tablet screenshots, web drafts compiled in the web repo, association files served. Screenshots use local demo data.
**Decision pending (owner):** iPad support stays on (`TARGETED_DEVICE_FAMILY 1,2`), which makes App Store Connect require iPad 13" screenshots; see `PUBLISHING.md`.

### 2026-12-31: iPhone-only, App Store kit in `publish/`, signing team, review-risk pass

- **iPhone only for v1**: `TARGETED_DEVICE_FAMILY = 1` (Debug and Release), iPad orientations removed from `Info.plist`; tablet layout code kept for Android. `storeKit.test.ts` guards it. Debug simulator build succeeds.
- **Signing**: `DEVELOPMENT_TEAM = 27B3RZQ3N3` (client's paid Individual account "Abu Nabi"), automatic signing, in `project.pbxproj`; same team in `ios/ExportOptions.plist`, `ios-archive.sh` default, `store/web/apple-app-site-association`. A Release `-sdk iphoneos -allowProvisioningUpdates` build succeeded and was signed with "Apple Development: Abu Nabi" + wildcard team profile. Not done: App Store distribution signing/upload (first run of `scripts/release/ios-archive.sh`).
- **`publish/`** is now the canonical iOS kit (guides 01-08, `text/`, `assets/` icon, screenshots 1320x2868, banners, logos, `CHECKLIST.md`, `PRODUCTION-BLOCKERS.md`, `WEB-CHANGES.md`). `store/metadata/ios` and `store/screenshots/ios` were moved into it; `validate-metadata.sh`, preflight, wizard and tests point at `publish/`. Brand pipeline extended (`generate-store-assets.js` writes banners/logos; new `generate-screenshots.js`).
- **Production backend check**: live `dayfuna.com` returns 500 on `/services*` (column `deactivatedByAdmin` missing: migrations not applied) and lacks `/reports`, `/services/cities`, `/services/mine`. Blocker, see `publish/PRODUCTION-BLOCKERS.md`.
- **Web** (`../DayfunaFrontend`, uncommitted): `/delete-account`, Terms "Content and conduct", Privacy additions, footer link; `tsc` and build pass. The "Draft" notice is still there on purpose.
- **Screenshots** recaptured from the local demo DB after replacing seeded photos with CC0 Wikimedia photos (`publish/assets/CREDITS.md`) and anonymising names, contacts and emails in the local DB only. Still local demo data: recapture on production data before submitting.
- App scan: no placeholder text, no console logs, no dev hosts outside `__DEV__`, no tracking SDKs; privacy manifest re-checked against current `node_modules` manifests. `NSAllowsLocalNetworking` kept (documented).
