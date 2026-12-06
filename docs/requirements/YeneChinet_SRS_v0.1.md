# Yene-Chinet Software Requirements Specification (SRS)

Document ID: YC-REQ-001
Version: 0.1
Status: Draft
Owner: Project Manager (Dagim Abraham)
Date: 06 December 2026
Related documents: SCMP (YC-DOC-001), Configuration Identification (YC-DOC-002)

## 1. Introduction

### 1.1 Purpose

This SRS defines the functional and non-functional requirements for the Yene-Chinet freight
platform: a backend API, a customer mobile app, a driver mobile app and an admin web
dashboard.

### 1.2 Scope

The system lets customers request cargo transport, get a price, pay, track the trip and open
disputes; lets drivers register, submit KYC documents, receive offers, run trips with photo
proof and request withdrawals; and lets administrators verify drivers, manage pricing,
monitor the fleet, resolve disputes and inspect finances.

The auxiliary `web_fleet` prototype is outside the first releases and is added only through
a change request.

### 1.3 Definitions

| Term | Meaning |
|---|---|
| Freight request | A customer's request to move cargo from pickup to drop-off |
| Matching | Selecting eligible drivers and sending them an offer |
| Offer | A job sent to a driver for a freight request |
| Trip | An accepted and running shipment |
| KYC | Know-your-customer document verification |
| POD | Proof of delivery, captured with photos |
| CR | Change request |

## 2. Overall description

### 2.1 Actors

- **Customer** - requests and pays for transport, tracks the trip, rates the driver, opens disputes.
- **Driver** - offers capacity, accepts jobs, runs trips, uploads proof, withdraws earnings.
- **Administrator** - verifies documents, manages users, pricing, finance and disputes.
- **System** - matching engine, pricing engine, notifications and scheduled jobs.

### 2.2 Environment

- Backend: Node.js + Express + TypeScript, Prisma, PostgreSQL, Redis, Docker.
- Customer and driver apps: Flutter (Android, iOS and desktop targets).
- Admin dashboard: React + Vite + TypeScript.
- External services: Chapa (payments, test mode), Firebase Cloud Messaging, SMS provider,
  Supabase S3 / imgbb (image storage).

### 2.3 Constraints

- Only synthetic data is stored in the repositories; no real personal or financial data.
- Secrets are never configuration items; only `.env.example` templates are controlled.
- Payments use Chapa in test mode; automated payouts are out of scope.
- Production hosting, backups and monitoring are out of scope for this project.

## 3. Functional requirements

### 3.1 Authentication and users

| ID | Requirement |
|---|---|
| FR-AUTH-01 | A user can register and sign in with a phone/email and password. |
| FR-AUTH-02 | The system issues JWT access and refresh tokens and supports OTP verification. |
| FR-AUTH-03 | A user can reset a forgotten password. |
| FR-AUTH-04 | A user can sign in with Google OAuth where configured. |
| FR-AUTH-05 | Users have roles: customer, driver, company, admin. |

### 3.2 Shipment requests

| ID | Requirement |
|---|---|
| FR-SHIP-01 | A customer can create a freight request with pickup, drop-off, cargo details and photos. |
| FR-SHIP-02 | The system calculates and shows a price quote before the customer confirms. |
| FR-SHIP-03 | A customer can cancel a request before it is matched. |
| FR-SHIP-04 | A customer can list and track their requests and trips. |

### 3.3 Driver matching and offers

| ID | Requirement |
|---|---|
| FR-MATCH-01 | The matching engine selects eligible drivers by vehicle type, capacity and location. |
| FR-MATCH-02 | Drivers with stale GPS positions are not matched (CR-001). |
| FR-MATCH-03 | Eligible drivers receive an offer with an expiry time and can accept or decline. |
| FR-MATCH-04 | The first accepted offer assigns the driver and starts the trip. |

### 3.4 Trips and proof

| ID | Requirement |
|---|---|
| FR-TRIP-01 | A driver confirms pickup and the trip moves to in-transit. |
| FR-TRIP-02 | Both parties can see the live position of the vehicle. |
| FR-TRIP-03 | The driver captures photo proof at pickup and delivery. |
| FR-TRIP-04 | The customer can confirm delivery. |

### 3.5 Payments, wallets and withdrawals

| ID | Requirement |
|---|---|
| FR-PAY-01 | A customer can pay for a trip through Chapa (test mode). |
| FR-PAY-02 | The system records transactions on a wallet account. |
| FR-PAY-03 | The customer app shows a clear message and a retry action when payment fails (CR-002). |
| FR-PAY-04 | A driver can request a withdrawal, reviewed by an administrator. |

### 3.6 Reviews and disputes

| ID | Requirement |
|---|---|
| FR-REV-01 | A customer can rate and review a completed trip. |
| FR-DISP-01 | A customer or driver can open a dispute on a trip. |
| FR-DISP-02 | An administrator can resolve a dispute and record the outcome. |
| FR-DISP-03 | The admin dispute list can be filtered by status (CR-003). |

### 3.7 Administration

| ID | Requirement |
|---|---|
| FR-ADM-01 | An administrator reviews driver and vehicle KYC documents. |
| FR-ADM-02 | An administrator manages users, drivers and the live fleet. |
| FR-ADM-03 | An administrator manages pricing versions, vehicle categories and units. |
| FR-ADM-04 | An administrator inspects finances, withdrawals and audit logs. |

## 4. Non-functional requirements

| ID | Requirement |
|---|---|
| NFR-SEC-01 | Passwords are hashed; JWT secrets and API keys come from the environment, never from Git. |
| NFR-SEC-02 | Role-based access control protects admin routes. |
| NFR-PERF-01 | Common API calls respond within two seconds under normal student-project load. |
| NFR-USE-01 | Customer and driver apps support English, Amharic, Oromo and Tigrinya. |
| NFR-MAINT-01 | The code is typed (TypeScript/Dart) and linted, with tests for core modules. |
| NFR-DATA-01 | Migrations apply cleanly to an empty database and are never edited after merge. |

## 5. Acceptance criteria

- A customer can register, sign in, create a shipment, receive a price and pay.
- The matching engine offers the job to eligible drivers and rejects stale GPS positions.
- A driver can accept a job, run the trip and upload photo proof.
- An administrator can verify documents, filter disputes and inspect finances.
- All three change requests (CR-001, CR-002, CR-003) are implemented and verified.

## 6. Traceability

| Feature | Main CIs |
|---|---|
| Registration and sign-in | YC-REQ-002, YC-SRC-001, YC-SRC-004, YC-SRC-005, YC-DBS-001, YC-TST-002 |
| Shipment request and price quote | YC-REQ-002, YC-DES-002, YC-DES-004, YC-SRC-003, YC-SRC-004, YC-TST-002, YC-TST-003 |
| Driver onboarding and KYC review | YC-SRC-005, YC-SRC-006, YC-SRC-001, YC-DBS-001, YC-TST-004 |
| Driver matching and offers | YC-DES-001, YC-SRC-002, YC-SRC-005, YC-DBS-001, YC-TST-002 |
| Trip with photo proof and tracking | YC-SRC-001, YC-SRC-004, YC-SRC-005, YC-DBS-001, YC-TST-003 |
| Payment, earnings and withdrawals | YC-SRC-001, YC-SRC-004, YC-SRC-005, YC-CFG-001, YC-DBS-001, YC-TST-002 |
| Disputes | YC-SRC-001, YC-SRC-004, YC-SRC-006, YC-TST-003, YC-TST-004 |
| Admin operations and pricing | YC-SRC-003, YC-SRC-006, YC-DES-002, YC-DBS-003, YC-TST-004 |
