# Yene-Chinet Configuration Audit Report (PCA and FCA)

Document ID: YC-DOC-008
Version: 0.1
Status: Draft
Owner: QA/Auditor (Dagim Abraham)
Date: 06 December 2026
Scope: release v1.1 candidate and baseline BL3

## 1. Purpose and method

This report records the Physical Configuration Audit (PCA) and the Functional Configuration
Audit (FCA) of the v1.1 candidate. The QA/Auditor checks the repositories against the CI
register, the SCMP, the SRS and the approved change requests, using the evidence recorded by
the test runners.

## 2. Physical Configuration Audit (PCA)

| # | Check | Result | Evidence |
|---|---|---|---|
| PCA-1 | Every CI in the register exists in BE or FE | | |
| PCA-2 | Files and folders follow the naming conventions | | |
| PCA-3 | Version numbers match across file names, headers, package/pubspec files, register, change log and tags | | |
| PCA-4 | Migrations apply in order to an empty database and match the Prisma schema | | |
| PCA-5 | OpenAPI document lists the routes used by the clients | | |
| PCA-6 | `.env.example` lists the variables the backend needs | | |
| PCA-7 | No secrets, real `.env` files or keystores in the working tree or history | | |
| PCA-8 | Tags BL1, BL2, BL3, v1.0 and v1.1 exist in both repositories | | |
| PCA-9 | GitHub Releases v1.0 and v1.1 are published with notes | | |

## 3. Functional Configuration Audit (FCA)

| # | Check | Result | Evidence |
|---|---|---|---|
| FCA-1 | CR-001 is implemented and verified | | |
| FCA-2 | CR-002 is implemented and verified | | |
| FCA-3 | CR-003 is implemented and verified | | |
| FCA-4 | Customer can book and pay | | |
| FCA-5 | Matching offers the job to eligible drivers and rejects stale GPS | | |
| FCA-6 | Driver completes the trip with photo proof | | |
| FCA-7 | Admin reviews documents and disputes | | |
| FCA-8 | Test report is complete | | |

## 4. Findings

| ID | Finding | Severity | Corrective action | Owner | Status |
|---|---|---|---|---|---|
| - | - | - | - | - | - |

## 5. Conclusion

*To be completed after the audit. The target is zero open findings at release v1.1.*
