# Mobile Driver — Progress Tracker

> **Last updated:** 2026-08-07  
> **Project:** `mobile_driver`  
> **Tech:** Flutter · Riverpod · GebetaMap · ImgBB  

---

## Overview

Flutter-based driver app for the Yene Chinet logistics platform. Allows drivers to manage jobs, track routes, confirm pickup/delivery with photo proof, and manage earnings. Backend at `https://yene-chinet-backend.onrender.com/api/v1`.

| Metric | Count |
|--------|-------|
| Dart files (lib/) | 79 |
| Screens | 28 |
| Models | 5 |
| Repositories | 5 |
| Providers | 14 |
| Translation files | 4 (EN, AM, OM, TI) |
| Translation keys | 578 per locale (identical, parity-checked) |

---

## Feature Status

### ✅ Completed & Operational

| Feature | Notes |
|---------|-------|
| **Onboarding** | 3-page carousel, skip/finish, persisted state |
| **Authentication** | Full cycle: Login, Signup, OTP, Forgot/Reset Password, Logout, session persistence |
| **Home Dashboard** | Summary cards (earnings, trips), auto-sliding carousel, stat cards, Browse Jobs button |
| **Map & Location** | GPS permission handling, `flutter_map` with OpenStreetMap, current position marker, center button |
| **Live Tracking** | Map with polyline, pickup/destination markers, redesigned with phase indicator, trip context, status-aware button labels, ETA labels. Uses updateTripStatus API for arrived_at_dropoff. Route polyline fetched via backend proxy (no client-side API key exposure) |
| **Pickup Confirmation** | Camera captures cargo photo, uploads to ImgBB, calls confirmPickup() API — fully operational |
| **Drop-off Confirmation** | Single delivery photo captured, uploaded to ImgBB, calls confirmDelivery() API — fully operational |
| **Delivery Confirmation Status** | Polls tripDetailProvider every 10s for customerConfirmed. Backend-driven confirmed/denied states |
| **Earnings Screen** | Wallet balance, daily/weekly toggle, mock transaction list |
| **Driver Profile** | Real data from `/drivers/me`, photo upload (ImgBB), vehicle list, document status, logout |
| **Settings** | Dark/light toggle (persisted), notification toggle (wired to FCM register/unregister + preferences), language selector (full i18n: EN/AM/OM/TI wired) |
| **Verification / Registration** | National ID FAN entry, ID OTP, driver registration with 4x document upload (ImgBB → `POST /drivers/register`) |
| **Vehicle Registration** | Truck type grid, brand/model/plate/year/VIN/capacity, insurance + ownership file upload (ImgBB) |
| **Dark Mode** | Full light + dark theme, semantic color tokens, persisted toggle |
| **Error Handling** | `NetworkErrorMapper` used across all screens — transport errors (timeout, socket, DNS/TLS) map to localized friendly keys; server business messages surfaced as-is; never leaks raw exceptions. Legacy `AppErrorMessages` retired |
| **Real-time tracking** | Socket.IO client: connects on login, driver GPS broadcasting every 10s via gps:update event, driver:status online/offline toggle, trip room subscription, tripStatusUpdate listener with socket room auto-rejoin on reconnect |
| **Pull-to-refresh** | Pull-to-Refresh on Earnings and Profile screens |
| **Secure token storage** | flutter_secure_storage for JWT tokens (Android EncryptedSharedPreferences / iOS Keychain) |
| **Offline resilience (Q-4)** | `connectivity_plus` provider; global offline banner (flat `common_offline` key); `isOnlineSync`/`isOnlineNow` pre-flight guards on pickup/dropoff confirm; retry snackbar on transport failures; delivery-pending polling pauses offline and re-syncs on reconnect; tracking trip/status/GPS re-sync on reconnect; socket `_onReconnected` invalidates offers/earnings/active trips |
| **Pinned headers (Q-3)** | Brand dark-blue `0xFF1F3A5F` AppBar in BOTH light and dark modes; former in-body scroll-away headers converted to real pinned `AppBar`s on 9 screens |
| **Driver availability online/offline toggle** | Socket `driver:status` emit + API `PATCH /drivers/me/status`; reverts state + re-emits on failure, rethrows server error for localized surface | `online_status_provider.dart` |

### 🟡 Partially Complete / Mock Data

| Feature | Issue | File |
|---------|-------|------|
| **Jobs List** | 4 job cards now fully API-driven — Available offers, Accepted offers, and Scheduled trips tabs with 30s auto-refresh | `jobs_screen.dart` |
| **Job Details** | Earnings, route, client info from real offer/trip API data | `job_request_screen.dart` |
| **Earnings Data** | Wallet balance + all transaction items are hardcoded | `earnings_screen.dart` |
| **Notifications** | 3 hardcoded mock notifications | `notifications_screen.dart` |
| **Vehicle Registration API** | `POST /vehicles` call is **commented out** — save is simulated | `vehicle_info_screen.dart` |
| **Home Dashboard Stats** | Earnings (2,500), trips (4), active trips — all hardcoded constants | `home_screen.dart` |
| **Tracking Polyline** | Route points now fetched from backend `GET /trips/:tripId/route` proxy (no client-side API key) | `tracking_screen.dart` |
| **Trip listing API** | Reading from GET /trips/my via TripListResponse, lists active trips | `trip_repository.dart` |
| **Notifications API** | Notification list screen uses provider pattern; API integration pending | `notifications_screen.dart` |

### 🔴 Missing / Not Started

| Feature | Notes |
|---------|-------|
| **Job acceptance API** | Accept/Reject buttons don't call backend |
| **Earnings API** | No `GET /api/v1/earnings` integration |
| **Dispute submission** | Form UI only — no API call |
| **Shared widget library** | Heavy duplication (upload zones, stat cards, info rows) across screens |
| **Loading/error state pattern** | Each screen manages its own `_isLoading` / `_error` manually |
| **Offline / caching** | Offline banner + reconnect re-sync shipped (Q-4); no local DB / offline cache layer yet |
| **Test coverage** | Only default Flutter smoke test (expansion deferred to pre-production plan) |
| **Image compression** | Photos uploaded raw — no resizing/compression |

---

## Recent Git History (Driver-relevant)

```
58b2527 feat: implement initial mobile customer application structure and localization support
eaa9b67 some updates..
183ebf8 feat: implement login screen UI with phone and password validation
0071360 feat: implement authentication login and signup screens for driver and customer
0b58df0 feat: implement authentication login and signup screens with background assets
aa90e33 feat: implement login and signup screens with authentication logic and background assets
4556d88 feat: scaffold authentication and core home feature screens for customer and driver apps
55e594e feat: implement core authentication and onboarding screens for customer and driver applications
d78e5cc feat: implement driver features including authentication, home dashboard, job management, and onboarding assets
3106765 feat: initialize driver and customer mobile application structures with core screens and theming
406b8c2 feat: Enhance vehicle and verification document upload functionality
a50e0dc feat: Add support, terms and privacy, tracking, vehicle info, verification screens, and app preferences provider
f7e041f feat: Implement driver profile management and repository for fetching driver details
```

---

## Key Decisions

| Decision | Rationale |
|----------|-----------|
| Riverpod over BLoC | Consistent with customer app, lighter weight |
| OpenStreetMap over Google Maps | No API key required, consistent with customer app |
| ImgBB for image hosting | Free, simple REST API, consistent with customer app |
| Named routes over go_router | Simple app structure, consistent with customer app |
| Camera for signature capture | Simpler than integrating a signature pad package; captures physical signature as image |
| `file_picker` over `image_picker` for docs | Supports non-image files (PDF, JPG, PNG) for insurance/ownership docs |
| Socket.IO for GPS broadcast | Real-time sub-second location updates; backend already has matching.socket.ts with gps:update/driver:location events |

---

## Completed Sprints

**Sprint: 4a — Socket.IO + Pull-to-Refresh (Complete)**

- [x] T1 — Payment Gateway (Chapa): Earnings screen, wallet balance, transaction list, withdrawal form
- [x] T1 — Push Notifications (FCM): Permission, token registration, new-offer/trip-status pushes
- [x] T2 — Secure Token Storage: flutter_secure_storage for JWT tokens
- [x] T2 — Environment Config: flutter_dotenv, .env files, config.dart
- [x] T3 — Socket.IO client: connect/disconnect on auth, driver GPS broadcasting (gps:update every 10s), driver:status toggle
- [x] T3 — App lifecycle: WidgetsBindingObserver for pause/resume
- [x] T3 — Pull-to-Refresh: Earnings screen, Profile screen
- [x] T3 — tripStatusUpdate socket listener: real-time trip status changes in tracking screen
- [x] T3 — Socket room auto-rejoin: tracked rooms re-join on reconnect
- [x] T3 — Driver wallet credit: backend processDeliveryPayment() runs on delivery confirm
- [x] T3 — GPS broadcast idempotency: throttle refactor, _starting latch, deferred start

## Current Sprint

**Sprint: 4b — GebetaMap Migration (Current)**

- [x] T1 — GebetaMap tile URL swap: TileLayer updated to `gebetamapTileUrl` in tracking screen
- [x] T1 — Direction API integration: real road route polyline from driver→dropoff via backend-proxied API (no client-side key exposure)
- [x] T2 — Friendly localized errors (Q-6): `NetworkErrorMapper` across all screens; `AppErrorMessages` retired
- [x] T2 — Offline + reconnect (Q-4): connectivity provider, global banner, pre-flight + retry on confirms, polling/tracking/socket re-sync
- [x] T2 — Pinned dark-blue headers (Q-3): brand `0xFF1F3A5F` in light + dark
- [ ] T2 — Test coverage
- [ ] T2 — Offline cache layer (banner + re-sync done; local cache pending)

## Security Sweep (Sprint 4a follow-up)

- [x] #2 — Chapa WebView intercept: tightened URL matching to `uri.path.endsWith`, added `tx_ref` validation against `widget.txRef`
- [x] #6 — Payment pop race: `addPostFrameCallback` + try-catch guard on `Navigator.pop`
- [x] #7 — ImgBB key exposure: documented backend proxy pattern in config + `.env.example`, added security warnings

## Backlog (Sprint 5+)

- [ ] Earnings API integration
- [ ] Jobs API integration
- [ ] Notifications API integration
