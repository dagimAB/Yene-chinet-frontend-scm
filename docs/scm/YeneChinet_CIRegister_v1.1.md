# Yene-Chinet CI Register

Project: Yene-Chinet Logistics and Freight Platform
Document ID: YC-DOC-002 (controlled PDF; this Markdown file is the editable source)
Version: 1.1
Status: Approved
Prepared by: Dagim Abraham (Configuration Manager)
Date: 07 December 2026

Repository abbreviations: **BE** = `Yene-chinet-backend-scm`, **FE** = `Yene-chinet-frontend-scm`.
Version 0.1 is the starting version of every CI except the SCMP (1.0) and this register (1.1).
Status moves Draft -> Reviewed -> Approved -> Baselined.
Baseline status: BL1 CIs are Baselined; v1.0 CIs are Draft after the implementation merge; v1.1 and Final CIs remain Planned.

| ID | CI name | Category | Path | Owner | Ver. | Introduced in | Status |
|---|---|---|---|---|---|---|---|
| YC-REQ-001 | Project proposal and SRS | Requirements | FE: docs/requirements/ | PM | 0.1 | BL1 | Baselined |
| YC-REQ-002 | User stories and use cases | Requirements | FE: docs/requirements/ | PM | 0.1 | BL1 | Baselined |
| YC-DES-001 | Architecture and component diagram | Design | FE: docs/design/ | Backend | 0.1 | BL1 | Baselined |
| YC-DES-002 | UI mockups (customer, driver, admin) | Design | FE: docs/design/ | Mobile | 0.1 | BL1 | Baselined |
| YC-DES-003 | Database design (ERD) | Design | FE: docs/design/ | Backend | 0.1 | BL1 | Baselined |
| YC-DES-004 | API contract (OpenAPI document) | Design | BE: src/docs/openapi.json | Backend | 0.1 | v1.0 | Draft |
| YC-SRC-001 | Backend API (routes, controllers, services, auth) | Source code | BE: src/ | Backend | 0.1 | v1.0 | Draft |
| YC-SRC-002 | Driver matching module | Source code | BE: src/modules/ | Backend | 0.1 | v1.0 | Draft |
| YC-SRC-003 | Pricing module | Source code | BE: src/modules/ | Backend | 0.1 | v1.0 | Draft |
| YC-SRC-004 | Customer mobile app | Source code | FE: mobile_customer/ | Mobile | 0.1 | v1.0 | Draft |
| YC-SRC-005 | Driver mobile app | Source code | FE: mobile_driver/ | Mobile | 0.1 | v1.0 | Draft |
| YC-SRC-006 | Admin web dashboard | Source code | FE: web_admin/ | Web | 0.1 | v1.0 | Draft |
| YC-DBS-001 | Prisma schema | Database | BE: prisma/schema.prisma | Backend | 0.1 | v1.0 | Draft |
| YC-DBS-002 | Prisma migrations | Database | BE: prisma/migrations/ | Backend | 0.1 | v1.0 | Draft |
| YC-DBS-003 | Seed script and pricing seed data | Database | BE: prisma/seed.ts | Backend | 0.1 | v1.0 | Draft |
| YC-TST-001 | Test plan | Tests | FE: docs/reports/ | QA | 0.1 | v1.0 | Draft |
| YC-TST-002 | Backend tests (Jest) | Tests | BE: tests/ | Backend / QA | 0.1 | v1.0 | Draft |
| YC-TST-003 | Mobile tests (Flutter) | Tests | FE: mobile_*/test/ | Mobile / QA | 0.1 | v1.0 | Draft |
| YC-TST-004 | Web tests (Vitest, Playwright) | Tests | FE: web_admin/tests/ | Web / QA | 0.1 | v1.0 | Draft |
| YC-TST-005 | Test report | Tests | FE: docs/reports/ | QA | 0.1 | v1.0 | Draft |
| YC-CFG-001 | Backend environment template and validation | Configuration | BE: .env.example, src/validations/ | Backend | 0.1 | BL1 | Baselined |
| YC-CFG-002 | Docker files (Dockerfile, Compose, entrypoint) | Configuration | BE: repository root | Backend | 0.1 | v1.0 | Draft |
| YC-CFG-003 | Lock files (package-lock.json, pubspec.lock) | Configuration | BE and FE | CM | 0.1 | v1.0 | Draft |
| YC-CFG-004 | GitHub Actions workflows | Configuration | BE and FE: .github/workflows/ | CM | 0.1 | v1.0 | Draft |
| YC-CFG-005 | Client build settings and templates | Configuration | FE: mobile_*/, web_admin/ | Mobile / Web | 0.1 | BL1 | Baselined |
| YC-CFG-006 | PR and issue templates, .gitignore | Configuration | BE and FE | CM | 0.1 | BL1 | Baselined |
| YC-DOC-001 | SCM Plan (SCMP) | Documentation | FE: docs/scm/ | CM | 1.0 | BL1 | Baselined |
| YC-DOC-002 | Configuration Identification and CI register | Documentation | FE: docs/scm/ | CM | 1.1 | BL1 | Baselined |
| YC-DOC-003 | CR log and change log | Documentation | FE: docs/scm/ | CM | 0.1 | BL1 | Baselined |
| YC-DOC-004 | Baseline records (BL1, BL2, BL3) | Documentation | FE: docs/scm/ | CM | 0.1 | BL1 | Baselined |
| YC-DOC-005 | README and setup guides | Documentation | BE and FE | CM | 0.1 | BL1 | Baselined |
| YC-DOC-006 | Release notes (v1.0, v1.1) | Documentation | FE: releases/ | CM | 0.1 | v1.1 | Planned |
| YC-DOC-007 | User guide (customer, driver, admin) | Documentation | FE: docs/user/ | CM | 0.1 | Final | Planned |
| YC-DOC-008 | Audit report (PCA and FCA) | Documentation | FE: docs/reports/ | QA | 0.1 | Final | Planned |
| YC-DOC-009 | Final report | Documentation | FE: docs/reports/ | PM | 0.1 | Final | Planned |

## Summary

| Category | CIs |
|---|---|
| Requirements (REQ) | 2 |
| Design (DES) | 4 |
| Source code (SRC) | 6 |
| Database (DBS) | 3 |
| Tests (TST) | 5 |
| Configuration (CFG) | 6 |
| Documentation (DOC) | 9 |
| **Total** | **35** |

| Introduced in | CIs |
|---|---|
| BL1 | 13 |
| Release v1.0 | 18 |
| Release v1.1 | 1 |
| Final | 3 |
| **Total** | **35** |

Baseline BL2 contains all CIs as they stand at v1.0 (31 of 35). Baseline BL3 contains all
CIs at v1.1 (32 of 35). The final report (YC-DOC-009) is written after BL3.
