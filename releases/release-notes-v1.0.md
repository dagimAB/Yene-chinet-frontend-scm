# Release Notes v1.0

- Release: v1.0
- Date: *to be recorded at release*
- Baseline: BL2 (same commit as the v1.0 tag)
- Status: Draft

## Summary

v1.0 is the first working system: the backend API, the customer and driver apps and the
admin dashboard, built on baseline BL1.

## Features

- Authentication with JWT access/refresh tokens and OTP verification.
- Customer shipment creation, price quote and Chapa payment (test mode).
- Driver matching with offers, trip lifecycle and photo proof of delivery.
- Admin KYC review, live fleet, finance, disputes and pricing management.
- Notifications through Firebase Cloud Messaging and SMS.

## Change requests included

None. CR-001 to CR-003 are implemented in v1.1.

## Known issues

*To be recorded at release.*

## Configuration item versions

The CI versions are listed in `docs/scm/YeneChinet_CIRegister_v1.0.md`.

## Database migrations

44 migrations under `Yene-chinet-backend-scm/prisma/migrations/`, applied in order.

## Builds

Debug/test mobile builds and the admin web build are attached where available. Release
signing keystores are held by the PM outside the repository.
