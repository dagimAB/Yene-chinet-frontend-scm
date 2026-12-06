# Yene-Chinet UI Mockups

Document ID: YC-DES-002
Version: 0.1
Status: Draft
Owner: Mobile and Web Developer (Abraham Shimels)
Date: 06 December 2026

The implemented screens are the reference for this document. Each app follows a shared
theme (colors, typography, spacing) and the mobile apps support English, Amharic, Oromo and
Tigrinya.

## 1. Customer mobile app (`mobile_customer`)

| Screen | Purpose | Main elements |
|---|---|---|
| Splash / onboarding | Introduce the service | Logo, value statement, get started |
| Sign in | Authenticate | Phone/email, password, sign in, register link, Google |
| Register | Create an account | Name, phone/email, password, role |
| OTP verification | Verify the phone/email | Code input, resend timer |
| Home / service list | Main entry after sign-in | New shipment, active trips, history, profile |
| Cargo request | Describe the shipment | Pickup, drop-off, cargo type, weight, photos |
| Price quote | Confirm the cost | Quote breakdown, confirm, cancel |
| Payment | Pay for the trip | Chapa, status, retry on failure (CR-002) |
| Live tracking | Follow the trip | Map, driver card, status timeline |
| Trips | List past and active trips | Status chips, trip detail |
| Disputes | Open and follow a dispute | Reason, description, status |
| Profile / settings | Manage account | Personal data, language, sign out |

## 2. Driver mobile app (`mobile_driver`)

| Screen | Purpose | Main elements |
|---|---|---|
| Sign in / register | Authenticate and onboard | Credentials, vehicle details |
| Documents / KYC | Upload verification documents | Licence, vehicle papers, photos, status |
| Home / offers | See nearby job offers | Offer cards, distance, price, accept/decline |
| Job detail | Inspect a job before accepting | Pickup, drop-off, cargo, customer note |
| Active trip | Run the trip | Map, status steps, confirm pickup |
| Photo proof | Capture pickup and delivery proof | Camera or gallery, upload |
| Earnings | Track income | Balance, transactions, totals |
| Withdrawals | Request a payout | Amount, method, request status |
| Disputes | Open and follow a dispute | Reason, status |
| Profile / settings | Manage account | Vehicle, language, sign out |

## 3. Admin dashboard (`web_admin`)

| Screen | Purpose | Main elements |
|---|---|---|
| Sign in | Admin authentication | Credentials, 2FA where enabled |
| Overview | Operational snapshot | KPIs, charts, recent activity |
| Live fleet | Monitor drivers and trips | Map, driver list, trip state |
| Shipments | Manage freight requests | Table, filters, detail drawer |
| Drivers | Manage driver accounts | Table, status, actions |
| Verification | Review KYC documents | Document preview, approve/reject |
| Finance | Review payments and withdrawals | Totals, transaction table, actions |
| Disputes | Resolve disputes | List with status filter (CR-003), detail, resolution |
| Pricing | Manage pricing versions and catalog | Version editor, categories, units |
| Users | Manage platform users | Table, roles, status |
| Security | Audit logs and settings | Audit table, 2FA, backup health |

## 4. Design rules

- Consistent color tokens and spacing from the shared theme.
- Accessible contrast and touch targets on mobile.
- Every destructive action asks for confirmation.
- Status is always shown with text and color, not color alone.
- Mockups live with the code they describe; a UI change follows the normal CR process.
