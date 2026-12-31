# DayfunaMobileApp — Context

React Native mobile app for **Dayfuna**, an Airbnb-style marketplace for stays and travel in Bangladesh. Currently a **browse-and-sign-in** app: public discovery screens plus auth. It talks to the production `DayfunaBackend`.

Sibling repos (each has its own git):

| Folder | What | Remote |
|---|---|---|
| `DayfunaMobileApp` (this) | React Native app | — (history: "Initial commit" → "hero section complete") |
| `DayfunaBackend` | Express + Prisma + MySQL API | `saikat100/DayfunaAPI` |
| `DayfunaFrontend` | React + Vite web app | `saikat100/Dayfuna-new` |

## Business

**Dayfuna** is an **Airbnb-style marketplace for stays and travel**: clients (USER) book apartments, houses, hotels and travel packages from verified hosts/agencies (AGENCY); admins (ADMIN) run the platform. Domain: dayfuna.com.

Target service categories (seeded in `DayfunaBackend/prisma/seed.ts`):

1. Apartment Rental
2. House Rental
3. Hotel Booking
4. Travel Packages

Sister business: **GlobeAdmit** (study-abroad services: visa, university application, legal, translation, immigration, health insurance). It is a separate set of repos (`GlobeAdmit*`) with its own database.

> Status: the mobile app still uses the generic `price` / `priceType` service model. The stay-specific booking model (check-in/out dates, guests, nightly price + cleaning fee, amenities, house rules) exists in the backend and web app but is not built into the app, and the app has no booking flow yet.

## Naming quirk

The project started as the RN template `AwesomeApp` and was fully renamed to **Dayfuna**: iOS project/target/scheme `Dayfuna` (`ios/Dayfuna*`), bundle id and Android applicationId/namespace `com.dayfuna.app` (Kotlin package `com.dayfuna.app`), `app.json` name `Dayfuna`, `package.json` name `dayfuna`. The registered RN component name must stay equal to `app.json` `name` (AppDelegate.swift and MainActivity.kt use "Dayfuna").

## Stack

React Native 0.87, React 19.2, TypeScript 6, React Navigation 7 (native-stack + bottom-tabs), NativeWind 4 (Tailwind 3 classes in RN), `lucide-react-native` icons, React Hook Form + Zod, Axios, AsyncStorage v3 (tokens), `react-native-linear-gradient`, `react-native-svg`, `react-native-gesture-handler`, `react-native-safe-area-context`, `react-native-screens`, `react-native-image-picker` and `@react-native-documents/picker` (native, currently unused by JS). Node >= 22.11. iOS uses CocoaPods via Bundler (`vendor/bundle` holds locally installed gems; Ruby 2.6 path).

## Commands

| Command | Purpose |
|---|---|
| `npm start` | Metro bundler |
| `npm run ios` / `npm run android` | Build and run on simulator/emulator |
| `bundle install` then `bundle exec pod install` (in `ios/`) | Install iOS native deps (first clone / after native dep changes) |
| `npm run lint` | ESLint |
| `npm test` | Jest (only the template `__tests__/App.test.tsx`) |
| `npx tsc --noEmit` | Type check |

## Backend connection

`src/config/env.ts`: dev (`__DEV__`) uses a local backend (iOS simulator `http://localhost:8000/api/v1`, Android emulator `http://10.0.2.2:8000/api/v1`, set `DEV_API_HOST` for a physical device); release uses `https://dayfuna.com/api/v1`.

## Store publishing

iOS App Store kit: `publish/` (start at `publish/README.md`). The iOS app is **iPhone-only** (`TARGETED_DEVICE_FAMILY = 1`); signing team `27B3RZQ3N3` (client's Individual account "Abu Nabi"). Android files: `store/`, copy in `STORE_LISTING.md`. Scripts: `scripts/release/`.

## Layout

```
index.js                 # entry; LogBox ignores via require() BEFORE gesture-handler (order matters)
App.tsx                  # SafeAreaProvider → AuthProvider → NavigationContainer; shows SplashScreen while auth loads
global.css, tailwind.config.js, nativewind-env.d.ts, babel/metro config   # NativeWind setup
src/
  api/                   # agency, auth, blog, booking (create/update status), category, service (+ client.ts)
  components/
    ui/                  # Avatar, Badge, BottomSheet, Button, Chip, EmptyState, Header, Input, RatingStars, Screen, SearchBar, Skeleton
    service/ agency/     # ServiceCard, CategoryCard, AgencyCard
  config/env.ts          # API base URL
  context/AuthContext.tsx
  hooks/                 # useApi, useBooking, useDebounce, usePaginatedList
  lib/                   # storage.ts (token storage), theme.ts (colors), utils.ts
  navigation/            # RootNavigator, TabNavigator, types.ts (typed params)
  screens/
    SplashScreen.tsx
    auth/                # Login, Register, ForgotPassword, ResetPassword
    public/              # Home, Services, Agencies, Blog, Account, ServiceDetail, AgencyProfile, BlogDetail
  types/index.ts
ios/  android/           # native projects
```

## Navigation

- `RootNavigator` (native stack, no headers): `Tabs`, `ServiceDetail {slug}`, `AgencyProfile {slug}`, `BlogDetail {slug}`, and a modal group: `Login`, `Register`, `ForgotPassword`, `ResetPassword {token?}`.
- `TabNavigator` (bottom tabs): `Home`, `Services {categoryId?, search?}`, `Agencies`, `Blog`, `Account`.
- Param types live in `src/navigation/types.ts` and are registered globally via `ReactNavigation.RootParamList`.

## Auth

- Tokens stored in AsyncStorage under `accessToken` / `refreshToken` (`lib/storage.ts`; keys must match `api/client.ts` and `AuthContext.tsx`).
- `api/client.ts`: Axios (15s timeout), adds Bearer token, on 401/403 (except login/register/refresh) refreshes via `POST /auth/refresh` with queued retries. On failure it clears tokens and emits a **session-expired event** (`onSessionExpired`) instead of redirecting, since RN has no router to reach from the client — `AuthContext` listens and resets state.
- Login/register are opened as modals from the Account tab or other gated actions.

## Current scope vs. backend

Implemented UI: browse services/agencies/blogs, detail pages, search/filter, auth flows, account tab. The API layer only contains what the screens call (plus create/cancel booking in `useBooking`); the "Request to book" button currently shows a coming-soon notice. Unused API modules (admin, chat, documents, notifications, payments, reviews, uploads, user) were removed and can be re-added from the backend routes when those screens are built. Role dashboards (AGENCY/ADMIN) exist only on the web frontend.

## Gotchas

- iOS `Info.plist` has no location string (no location feature exists); camera and photo strings are specific.
- Dev builds hit production data; be careful with register/login test accounts.
- `.gitignore` should keep `ios/Pods`, `ios/build`, `android/build` and `vendor/bundle` out of git — verify before committing.
- Git identity for commits/pushes is `saikat100` — no Claude attribution.

## Brand & copy guide

Dayfuna (dayfuna.com) is an Airbnb-style marketplace for stays and travel in Bangladesh. Guests book apartments, houses, hotel rooms and travel packages from verified hosts and agencies; admins run the platform.

- Tagline: "Stays and trips, booked with verified hosts."
- Hero heading: "Find your next stay or trip"
- Meta description: "Book apartments, houses, hotels and travel packages from verified hosts and agencies in Bangladesh."
- Tone: plain, warm, specific. Sentence case for UI text. Buttons name their action ("Request to book", "Search stays"). Errors name the problem and the recovery.

| Use this | Never use that (in guest/host-facing UI) |
|---|---|
| listing | service, offering |
| host (individual hosts register as an agency) | agency, vendor, provider |
| guest | client, customer |
| stay, trip | job, order |
| booking request | appointment |
| check-in / check-out, per night | schedule, session |
| Sign in / Sign out | Login / Log out |

Internal names (`Service`, `Agency`, route names `Services`, `Agencies`, `/services` API) stay as they are; only visible labels change (tabs read "Listings" and "Hosts").

Categories: Apartment Rental, House Rental, Hotel Booking, Travel Packages (come from the API; icons mapped in `components/service/CategoryCard.tsx`).

Roles: USER = Guest, AGENCY = Host/Agency ("Host dashboard"), ADMIN = Admin.

Exists (web/backend): date-range availability calendar, guest count, nightly price + cleaning fee, amenities, house rules, cancellation policy, host-blocked dates, host confirms the request.
Does not exist: instant book, online payment, map tiles, automated refunds, invented statistics, testimonials or awards. In the mobile app, booking, messages, notifications and dashboards are not built yet ("Coming soon").

Copy lives in: `src/screens/public/HomeScreen.tsx` (hero, how it works), `src/screens/auth/*` (auth text, role cards), `src/screens/public/*` (list, detail, account, empty states), `src/components/service/CategoryCard.tsx`, `src/navigation/TabNavigator.tsx` (tab labels), `src/lib/utils.ts` (currency; BDT by default), `app.json` and `android/.../strings.xml` (app name).

## Dead-code policy

Check with `npx tsc --noEmit --noUnusedLocals --noUnusedParameters` and `npx -y knip`; verify each finding with grep before deleting. Knip still lists native-only packages (`react-native-image-picker`, `@react-native-documents/picker`, `react-native-edge-to-edge`) and babel packages; they are kept on purpose because removing them changes the native build.


> Update (foundation rebuild): the Layout, Auth and Navigation sections above describe the OLD app. Current structure, shared components, API layer, tokens and navigation are documented in `MOBILE.md` ("Foundation API"). Tokens now live in Keychain/Keystore (`react-native-keychain`), not AsyncStorage.

## Store submission

Publishing kit (scripts, store assets, metadata, web drafts, wizard): see `PUBLISHING.md` and `store/README.md`.

See `STORE_LISTING.md` for store copy, screenshots, review notes, privacy answers, release checklist and known review risks (and `MOBILE.md` for the build log).
