# Yene-Chinet API Contract

Document ID: YC-DES-004
Version: 0.1
Status: Draft
Owner: Backend Developer (Bayisa Daba)
Date: 06 December 2026
Source of truth: `Yene-chinet-backend-scm/src/docs/openapi.json`

## 1. Conventions

- Base path: `/api/v1`
- Authentication: `Authorization: Bearer <access token>`
- Content type: `application/json` (multipart for uploads)
- Errors: `{ "success": false, "message": "...", "errors": [...] }`
- Success: `{ "success": true, "data": ... }`
- Interactive documentation: Scalar UI is mounted by the backend at `/docs`.

## 2. Route groups

| Group | Route file | Purpose |
|---|---|---|
| Auth | `auth.route.ts` | Register, sign in, refresh, OTP, password reset, Google OAuth |
| User | `user.route.ts` | Profile and account data |
| Driver | `driver.route.ts` | Driver profile, availability, offers, earnings |
| Vehicle | `vehicle.route.ts` | Vehicle registration and documents |
| Shipment | `shipment.route.ts` | Freight requests, quotes, matching, trips |
| Trip | `trip.route.ts` | Trip lifecycle and proof of delivery |
| Payment | `payment.route.ts` | Chapa payment, wallets, withdrawals |
| Review | `review.route.ts` | Ratings and reviews |
| Notification | `notification.route.ts` | In-app and push notifications |
| Upload | `upload.route.ts` | Images and documents |
| Admin | `admin.route.ts` | KYC, users, fleet, finance, pricing, disputes |
| Security | `security.route.ts` | Audit logs, 2FA and security settings |

## 3. Change rule

An API change goes through a change request. The OpenAPI document is updated in the same PR
as the code, and clients are updated or a linked CR is opened. The `/api/v1` prefix changes
only with a MAJOR release.
