# Yene-Chinet Test Plan

Document ID: YC-TST-001
Version: 0.1
Status: Draft
Owner: QA/Auditor (Dagim Abraham)
Date: 06 December 2026

## 1. Scope

This plan covers the backend API, the customer and driver Flutter apps and the React admin
dashboard. It verifies the functional requirements in the SRS and the three change requests
before baseline BL3 and release v1.1.

## 2. Test levels

| Level | What | Tool |
|---|---|---|
| Unit | Services, pricing, matching logic | Jest (backend), Flutter test, Vitest |
| Integration | API routes with a test database | Jest + Supertest |
| End-to-end | Admin and client flows | Playwright (web), Flutter integration test |
| Static | Type checking and lint | `tsc`, `flutter analyze`, ESLint |
| SCM audit | Documents, versions, tags, secrets | Manual checklist (PCA/FCA) |

## 3. Commands

```bash
# Backend
cd Yene-chinet-backend-scm
npm ci
npm run build
npm test

# Customer / driver apps
cd Yene-chinet-frontend-scm/mobile_customer   # or mobile_driver
flutter pub get
flutter analyze
flutter test

# Admin dashboard
cd Yene-chinet-frontend-scm/web_admin
npm ci
npm run build
npx vitest run
npx playwright test
```

## 4. Environments

- Backend integration tests use a dedicated test database (`DATABASE_URL` from the CI
  environment, never a real one).
- Mobile tests run on the Flutter test runner; no device is required for unit/widget tests.
- Web tests run headless through Playwright.

## 5. Entry and exit criteria

- **Entry:** the feature or CR branch is pushed and a PR is open; the code builds.
- **Exit:** the tests for the changed area pass and the test report is updated.

## 6. Traceability

| Requirement area | Test focus |
|---|---|
| Authentication | Register, sign in, OTP, token refresh |
| Shipment and pricing | Create request, quote, confirm |
| Matching | Eligibility, stale GPS rejection (CR-001), offer expiry |
| Trip | Pickup, in-transit, delivery, photo proof |
| Payment | Chapa success, failure and retry (CR-002) |
| Admin | KYC, finance, disputes filter (CR-003) |

## 7. Roles

Test runners: Bayisa Daba (backend) and Abraham Shimels (mobile and web). The QA/Auditor
compiles the results into the test report and the audit report.
