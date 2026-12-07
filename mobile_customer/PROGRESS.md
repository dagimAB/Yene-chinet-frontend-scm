# Mobile Customer — Progress Tracker

> **Last updated:** 2026-07-18  
> **Project:** `mobile_customer`  
> **Tech:** Flutter · Riverpod · GebetaMap · ImgBB  

---

## Overview

Flutter-based customer app for the Yene Chinet logistics platform. Allows users to request cargo shipments, track active trips, confirm delivery, and rate drivers. Backend at `https://yene-chinet-backend.onrender.com/api/v1`.

| Metric | Count |
|--------|-------|
| Dart files (lib/) | 66 |
| Screens | 31 |
| Models | 5 |
| Repositories | 5 |
| Providers | 8 |
| Translation files | 4 (EN, AM, OM, TI) |
| Translation keys | 637 per locale (identical, parity-checked) |

---

## Feature Status

### ✅ Completed & Operational

| Feature | Notes |
|---------|-------|
| **Onboarding** | 3-page carousel, skip/finish, persisted state |
| **Authentication** | Full cycle: Login, Signup, OTP, Forgot/Reset Password, Logout, JWT refresh |
| **Cargo Request Form** | Truck type, pickup/destination (map picker), cargo details, photos (camera + ImgBB), urgency, fragile/liftgate, pickup schedule (ship now / schedule later + Ethiopian calendar) |
| **Price Estimation** | Summary before submission with pricing breakdown |
| **Driver Matching** | Available drivers list, distance, ETA, manual selection |
| **Booking Summary** | Route, cargo, driver, payment breakdown |
| **Payment Flow** | Mobile money / cash / bank selection, escrow confirmation, success screen |
| **Active Trip Tracking** | 4 tabs (Details, Status, Track, Proof), map with route polyline, pickup/destination/driver markers, timeline, call driver (uses real driverPhone from API), escrow badges, 10s polling for status changes, phase indicators |
| **Rating System** | 3 metrics (overall, punctuality, cargo safety) + free text feedback. Now calls submitRating() API with 3 metrics + feedback |
| **Shipment History** | Tabbed list (All, Pending, Active, Completed, Cancelled) |
| **User Profile** | View/edit name, phone, email, photo (ImgBB), addresses |
| **Settings** | Dark mode, language (EN/AM/OM/TI), terms, help, contact, dispute |
| **Support & Disputes** | FAQ screen, contact form, dispute form |
| **Notifications** | Notification list view |
| **Dark Mode** | Full light + dark theme, persisted toggle |
| **Localization** | 4 languages, JSON-based loader, locale persistence, fallback delegates for OM/TI |
| **Map Integration** | OpenStreetMap via `flutter_map`, location picker with search, GPS |
| **Step Indicator Widget** | `ShipmentStepper` — horizontal step indicator with dashed connectors |
| **Rating submission** | Rating screen calls submitRating() API with 3 metrics + feedback. Stays on screen on failure for retry |
| **Active Shipments API** | getActiveShipments() still delegates to MockShipmentRepository — only getShipmentDetail() hits real API. Active trip screen polls getShipmentDetail() every 10s |
| **Delivery confirmation** | Customer receipt confirmation calls customerConfirmReceipt() API with defensive fallback if PUT response is partial |
| **Driver pickup confirmation** | Backend ShipmentView now includes driver info, pickup/delivery photos, timestamps — customer sees full delivery timeline |
| **Driver delivery confirmation** | Backend ShipmentView now includes driver info, pickup/delivery photos, timestamps — customer sees full delivery timeline |
| **Customer receipt confirmation** | Explicit 'Confirm Receipt' button on ActiveTripScreen calls customerConfirmReceipt() API, then navigates to rating screen |
| **Push notifications** | Firebase Cloud Messaging fully integrated: permission, FCM token registration on login/refresh, foreground in-app banner, background deep-link navigation, notification list screen |
| **Payment gateway integration** | Chapa WebView checkout: initPayment/verifyPayment flow, escrow badges, receipt confirmation triggers release, payment success screen with Auto-Assign Driver |
| **Secure token storage** | Auth tokens stored in flutter_secure_storage (Android EncryptedSharedPreferences / iOS Keychain), replaces SharedPreferences for JWT |
| **`.env`/environment config** | flutter_dotenv integrated, .env.development/.env.staging/.env.production files created, config.dart reads BASE_URL from dotenv |
| **Pull-to-refresh** | Shipment History screen has RefreshIndicator; Notifications screen already had it |
| **Real-time tracking** | Socket.IO client: connects on login, subscribes to trip rooms, receives driver:location + tripStatusUpdate events, socket room auto-rejoin on reconnect, 30s HTTP polling fallback |

### 🟡 Partially Complete / Mock Data

None at this time.

### 🔴 Missing / Not Started

| Feature | Notes |
|---------|-------|
| **HTTP interceptor** | No centralized `http` wrapper — error handling is per-file |
| **Shared widget library** | No `lib/core/widgets/` — UI is heavily duplicated inline |
| **Test coverage** | Only default Flutter smoke test; no widget/unit/integration tests |
| **Offline/caching** | No local database or caching layer |
| **Onboarding persistence** | `OnboardingController` has a TODO for SharedPreferences — state is in-memory only |

---

## Recent Git History (Customer-relevant)

<!-- Updated 2026-07-17 — Sprint 4a complete, Sprint 4b active -->

```
42b02d1 feat: implement payment service and cargo request screens for booking flow
58b2527 feat: implement initial mobile customer application structure and localization support
eaa9b67 some updates..
4f4c092 feat: implement booking flow screens, models, and progress stepper for shipment management
0071360 feat: implement authentication login and signup screens for driver and customer
35fa672 feat: implement cargo request screen with multi-step form and calendar integration
4556d88 feat: scaffold authentication and core home feature screens for customer and driver apps
```

---

## Key Decisions

| Decision | Rationale |
|----------|-----------|
| Riverpod over BLoC | Lighter weight, no boilerplate, good for mid-size app |
| JSON-based l10n over `intl` | Simpler, no codegen, supports 4 languages with custom loader |
| OpenStreetMap over Google Maps | No API key required, works offline with tile caching |
| ImgBB for image hosting | Free, simple REST API, already working for cargo photos + profile pictures |
| Named routes over go_router | Simple app structure, no need for deep linking or nested navigation |
| `OutlinedButton.icon` with `Size(0, 48)` | No `mainAxisSize` param on `OutlinedButton.icon` — `Size(0, 48)` gives fit-to-content width |
| Socket.IO over HTTP polling for GPS | Sub-second latency vs 10s polling; backend socket infra already built |
| OpenStreetMap → GebetaMap planned for Sprint 4b | OSM used for initial socket verification; GebetaMap for production launch (better Ethiopian coverage) |

---

## Completed Sprints

**Sprint: 4a — Socket.IO + Pull-to-Refresh (Complete)**

- [x] T1 — Payment Gateway (Chapa): Full WebView checkout, escrow badges, receipt confirmation
- [x] T1 — Push Notifications (FCM): Permission, token registration, foreground/background handlers, notification list
- [x] T2 — Secure Token Storage: flutter_secure_storage replaces SharedPreferences for JWT
- [x] T2 — Environment Config: flutter_dotenv, .env.development/staging/production, config.dart
- [x] T3 — Socket.IO client: connect/disconnect hooked into auth provider, trip room subscription, driver:location listener
- [x] T3 — App lifecycle: WidgetsBindingObserver for pause/resume socket handling
- [x] T3 — Pull-to-Refresh: Shipment History screen
- [x] T3 — tripStatusUpdate socket listener: real-time status changes reduce 30s polling lag
- [x] T3 — Socket room auto-rejoin: tracked rooms re-join on reconnect (no silent update loss)
- [x] T3 — Payment verify IDOR fix: ownership check + admin role bypass on GET /verify
- [x] T3 — Chapa callback URL env-configurable: CHAPA_CALLBACK_BASE_URL replaces hardcoded override

## Current Sprint

**Sprint: 4b — GebetaMap Migration (Current)**

- [x] T1 — GebetaMap tile URL swap: TileLayer updated to `gebetamapTileUrl` across 3 screens
- [x] T1 — Geocoding service: Nominatim replaced with GebetaMap geocoding (forward + reverse)
- [x] T1 — Direction API route display: `Shipment` model now stores `pickupLat/Lng` + `destinationLat/Lng`, polyline fetched via backend proxy `GET /trips/:tripId/route`
- [ ] T2 — Test coverage
- [ ] T2 — Offline/caching

## Security Sweep (Sprint 4a follow-up)

- [x] #2 — Chapa WebView intercept: tightened URL matching to `uri.path.endsWith`, added `tx_ref` validation against `widget.txRef`
- [x] #6 — Payment pop race: `addPostFrameCallback` + try-catch guard on `Navigator.pop`
- [x] #7 — ImgBB key exposure: documented backend proxy pattern in config + `.env.example`, added security warnings
