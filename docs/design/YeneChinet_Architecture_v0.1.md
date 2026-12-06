# Yene-Chinet Architecture and Component Diagram

Document ID: YC-DES-001
Version: 0.1
Status: Draft
Owner: Backend Developer (Bayisa Daba)
Date: 06 December 2026

## 1. Overview

Yene-Chinet is a freight marketplace built as three client applications that share one
backend API. The backend owns all business rules, data and integrations; the clients are
thin interfaces over `/api/v1`.

## 2. Components

| Component | Technology | Responsibility |
|---|---|---|
| Backend API (BE) | Node.js, Express, TypeScript, Prisma, PostgreSQL, Redis | Auth, shipments, pricing, matching, trips, payments, wallets, disputes, admin operations |
| Customer app (FE) | Flutter, Riverpod, Dio, flutter_map | Create shipments, get quotes, pay, track trips, rate, open disputes |
| Driver app (FE) | Flutter, Riverpod, geolocator, flutter_map | Register, upload documents, accept offers, run trips with photo proof, earnings, withdrawals |
| Admin dashboard (FE) | React, Vite, TypeScript, Tailwind, TanStack Query | KYC review, live fleet, finance, disputes, pricing, security |
| PostgreSQL | Database | Persistent relational data managed through Prisma migrations |
| Redis | Cache / queues | Matching queues, background jobs, real-time adapters |
| External services | Chapa, Firebase FCM, SMS provider, object storage | Payments, push notifications, OTP SMS, image storage |

## 3. Component diagram

```mermaid
flowchart LR
  C[Customer app<br/>Flutter] -->|HTTPS /api/v1| API[Backend API<br/>Express + TypeScript]
  D[Driver app<br/>Flutter] -->|HTTPS /api/v1| API
  A[Admin dashboard<br/>React + Vite] -->|HTTPS /api/v1| API
  API --> PG[(PostgreSQL<br/>Prisma)]
  API --> RD[(Redis)]
  API --> S3[(Object storage<br/>Supabase / imgbb)]
  API --> CH[Chapa payments]
  API --> FCM[Firebase Cloud Messaging]
  API --> SMS[SMS provider]
```

## 4. Data flow

1. A customer creates a freight request; the pricing module computes a quote.
2. The matching engine scores eligible drivers and creates offers; Redis handles the queue
   and offer expiry.
3. An accepted offer creates a trip. Trip state changes (pickup, in-transit, delivered) are
   persisted in PostgreSQL and pushed to clients.
4. Payment is processed through Chapa and recorded against the trip, wallet and transaction
   tables.
5. Notifications are delivered through FCM and SMS.
6. Administrators read and act on the same data through protected admin routes.

## 5. Repository mapping

| Code | Repository | Path |
|---|---|---|
| Backend API | `Yene-chinet-backend-scm` | `src/` |
| Customer app | `Yene-chinet-frontend-scm` | `mobile_customer/` |
| Driver app | `Yene-chinet-frontend-scm` | `mobile_driver/` |
| Admin dashboard | `Yene-chinet-frontend-scm` | `web_admin/` |

## 6. Deployment

- Local: Docker Compose runs the backend with PostgreSQL and Redis.
- Mobile: debug/test builds; release keystores are held by the PM outside Git.
- Admin: static web build; deploy target is out of scope for the student project.
- Migrations apply with `prisma migrate deploy`; a merged migration is never edited.

## 7. Security architecture

- JWT access and refresh tokens; role-based access control on admin routes.
- Secrets from environment variables; only `.env.example` is committed.
- Input validation, rate limiting, CORS allow-list and audit logging on admin actions.
- No real personal or financial data in the repositories or tests.
