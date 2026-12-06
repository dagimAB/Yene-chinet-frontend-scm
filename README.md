# Yene-chinet-frontend-scm

Customer app, driver app and admin dashboard for the **Yene-Chinet** logistics and freight
platform, together with the project documents, maintained as part of the Software
Configuration Management (SCM) mini-project.

- Repository: `Yene-chinet-frontend-scm` (referred to as **FE**; called **HUB** in the submitted SCMP/CID)
- Backend repository: `Yene-chinet-backend-scm` (**BE**)
- Stack: Flutter (customer, driver), React + Vite (admin)

## Repository layout

```
mobile_customer/   Flutter customer application
mobile_driver/     Flutter driver application
web_admin/         React admin dashboard
docs/
  requirements/    SRS, user stories, proposal
  design/          architecture, ERD, UI mockups, API contract
  scm/             SCMP, CID + CI register, CR log, change log, baseline records
  user/            user guide
  reports/         test plan, test report, audit report, final report
releases/          release notes for v1.0 and v1.1
.github/           PR/issue templates and CI workflows
```

The application source is added on `feature/mobile-apps` and `feature/web-admin` by the
Mobile + Web Developer. This `main` branch holds the SCM scaffolding that baseline **BL1**
is built on.

## Configuration items in this repository

| CI ID | Item | Location |
|---|---|---|
| YC-REQ-001 | Project proposal and SRS | `docs/requirements/` |
| YC-REQ-002 | User stories and use cases | `docs/requirements/` |
| YC-DES-001 | Architecture and component diagram | `docs/design/` |
| YC-DES-002 | UI mockups (customer, driver, admin) | `docs/design/` |
| YC-DES-003 | Database design (ERD) | `docs/design/` |
| YC-SRC-004 | Customer mobile app | `mobile_customer/` |
| YC-SRC-005 | Driver mobile app | `mobile_driver/` |
| YC-SRC-006 | Admin web dashboard | `web_admin/` |
| YC-TST-001 | Test plan | `docs/reports/` |
| YC-TST-003 | Mobile tests (Flutter) | `mobile_*/test/` |
| YC-TST-004 | Web tests (Vitest, Playwright) | `web_admin/tests/` |
| YC-TST-005 | Test report | `docs/reports/` |
| YC-CFG-005 | Client build settings and templates | `mobile_*/`, `web_admin/` |
| YC-CFG-006 | PR and issue templates, `.gitignore` | repository root, `.github/` |
| YC-DOC-001 | SCM Plan (SCMP) | `docs/scm/` |
| YC-DOC-002 | Configuration Identification + CI register | `docs/scm/` |
| YC-DOC-003 | CR log and change log | `docs/scm/` |
| YC-DOC-004 | Baseline records (BL1, BL2, BL3) | `docs/scm/` |
| YC-DOC-005 | README and setup guides | repository root |
| YC-DOC-006 | Release notes | `releases/` |
| YC-DOC-007 | User guide | `docs/user/` |
| YC-DOC-008 | Audit report (PCA and FCA) | `docs/reports/` |
| YC-DOC-009 | Final report | `docs/reports/` |

## Setup

### Customer and driver apps

```bash
cd mobile_customer        # or mobile_driver
flutter pub get
cp .env.example .env      # fill in the API base URL; never commit .env
flutter run
```

### Admin dashboard

```bash
cd web_admin
npm install
npm run dev
```

## SCM references

- SCMP and CI register: `docs/scm/`
- Baseline and release tags: `BL1`, `BL2`, `BL3`, `v1.0`, `v1.1`
- Branch model: `main` only is long-lived; work happens on `feature/*` and `cr/*` branches.

## Security

No secrets are stored in this repository. Real `.env` files, `google-services.json`,
Firebase service-account files and signing keystores are excluded through `.gitignore`;
only templates such as `.env.example` are configuration items.
