# Yene-Chinet: Project Proposal

Document ID: YC-REQ-001
Version: 0.1
Status: Draft
Owner: Project Manager (Dagim Abraham)
Date: 06 December 2026

## Project description

Freight in Ethiopia is still moved largely through phone calls and word of mouth. A
customer with a load to move calls around until someone with a truck agrees, and from that
point on they have very little idea where the vehicle is or whether it arrived safely.
Drivers lose time on empty return trips and often wait days before they are paid.

Yene-Chinet brings both sides into one system. A customer submits a shipment with pickup
and drop-off locations, cargo details and photos, and the platform matches that load with
nearby available drivers. Once a driver takes the job, the shipment moves through a tracked
lifecycle: pickup confirmation, live in-transit tracking, and delivery confirmation, with
both parties confirming each handover from their own phone.

The system is built as three applications sharing one backend API:

- **Customer app** - post shipments, track the driver on a map, confirm pickup and delivery,
  and raise a dispute if something goes wrong.
- **Driver app** - receive nearby job offers, navigate to pickup and drop-off, confirm each
  handover with photos, and track earnings and payout requests.
- **Admin dashboard** - a live dispatch map showing every active driver's GPS position along
  actual road routes, together with screens for shipments, driver management, financial
  payouts, KYC document verification, and dispute resolution.

The backend is Node.js and Express with PostgreSQL and Prisma, using Redis and Socket.IO for
real-time events and background job queues. Both mobile apps are built in Flutter, and the
dashboard is React with TypeScript. Push notifications are handled through Firebase Cloud
Messaging, online payments through Chapa, and the driver and customer interfaces are
available in English, Amharic, Oromo and Tigrinya.

The goal of the project is to make local freight movement more predictable for everyone
involved: less waiting and phone-calling for customers, more reliable loads and faster
payment for drivers, and better visibility for the people dispatching the work.
