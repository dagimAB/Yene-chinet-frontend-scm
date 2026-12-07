# Yene-Chinet Database Design (ERD)

Document ID: YC-DES-003
Version: 0.1
Status: Draft
Owner: Backend Developer (Bayisa Daba)
Date: 06 December 2026
Source of truth: `Yene-chinet-backend-scm/prisma/schema.prisma`

## 1. Core entities

| Area | Models |
|---|---|
| Identity | `User`, `AuthToken`, `CustomerProfile`, `DriverProfile`, `CompanyProfile`, `Organization`, `OrganizationMember` |
| Fleet | `Vehicle`, `VehicleDocument`, `Location` |
| Shipments | `FreightRequest`, `MatchLog`, `MatchingRun`, `DriverOffer`, `ContractPdf` |
| Trips | `Trip`, `TripPhoto`, `ShipmentPhoto`, `RouteHistory` |
| Payments | `Payment`, `WalletAccount`, `Transaction`, `WithdrawalRequest` |
| Trust | `Review`, `Dispute`, `UserDocument` |
| Platform | `Notification`, `FcmToken`, `AdminAuditLog`, `SystemConfig` |
| Pricing | `VehicleCategory`, `Unit`, `MaterialCategory`, `PreferredDriver` |

## 2. Key relationships

```mermaid
erDiagram
  User ||--o| CustomerProfile : has
  User ||--o| DriverProfile : has
  User ||--o| CompanyProfile : has
  User ||--o{ UserDocument : uploads
  User ||--o| WalletAccount : owns
  User ||--o{ Notification : receives
  User ||--o{ FcmToken : registers

  DriverProfile ||--o{ Vehicle : drives
  Vehicle ||--o{ VehicleDocument : has

  CustomerProfile ||--o{ FreightRequest : creates
  FreightRequest ||--o{ MatchingRun : triggers
  MatchingRun ||--o{ DriverOffer : sends
  DriverProfile ||--o{ DriverOffer : receives
  FreightRequest ||--o| Trip : becomes

  Trip ||--o{ TripPhoto : has
  Trip ||--o| Payment : paid_by
  Trip ||--o{ Review : receives
  Trip ||--o{ Dispute : may_open

  WalletAccount ||--o{ Transaction : records
  WalletAccount ||--o{ WithdrawalRequest : requests
```

## 3. Main enumerations

- `UserRole`: customer, driver, company, admin.
- `VerificationStatus`, `DocumentStatus`, `DocumentType`, `DocumentSide`.
- `VehicleStatus`, `VehicleType`.
- `FreightRequestStatus`, `OfferStatus`, `MatchingRunStatus`, `TripStatus`.
- `PaymentMethod`, `PaymentStatus`, `TransactionType`, `TransactionCategory`, `WithdrawalStatus`.
- `DisputeStatus`, `NotificationStatus`, `GpsSource`, `ScheduleType`.
- `PricingVersionStatus`, `CatalogAuditAction`, `RateSource`, `MinimumVolumeEnforcement`.

## 4. Notes

- The Prisma schema is the authoritative definition; this document is a summary.
- Migrations live in `prisma/migrations/` and are applied in order. A merged migration is
  never edited; a correction is a new migration.
- The schema version is identified by the name of the latest migration.
