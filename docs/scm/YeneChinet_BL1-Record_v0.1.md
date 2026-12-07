# Baseline Record BL1

| Field | Entry |
|---|---|
| Baseline ID and name | BL1: Planning baseline |
| Git tag | `BL1` (same annotated tag in BE and FE) |
| Commit hash (BE) | `5033589` |
| Commit hash (FE) | `bc1a8e4` (annotated tag `BL1`) |
| Date established | 07 December 2026 |
| Established by | Dagim Abraham (Configuration Manager) |
| Approved by | Dagim Abraham (Project Manager) |
| Test evidence by | Bayisa Daba (Backend), Abraham Shimels (Mobile and Web) |
| CIs included | The 13 BL1 CIs listed below |
| Document format | PDF (Markdown sources retained for editing) |
| CRs included | None |
| Related release | None (the first release is v1.0) |
| Known issues | Application code is not part of BL1; it is added before v1.0. The secret-ignore hardening commit `9d1d672` follows the tag but changes no controlled document. |
| Audit status | Not audited (BL1 is the planning baseline) |
| Next baseline | BL2: MVP baseline (at release v1.0) |

## CIs included in BL1

| CI ID | Item | Version |
|---|---|---|
| - | Both repositories with folder structure, README, .gitignore and templates | n/a |
| YC-REQ-001 | Project proposal and SRS (initial) | 0.1 |
| YC-REQ-002 | User stories and use cases (initial) | 0.1 |
| YC-DES-001 | Architecture and component diagram | 0.1 |
| YC-DES-002 | UI mockups (customer, driver, admin) | 0.1 |
| YC-DES-003 | Database design (ERD) | 0.1 |
| YC-CFG-001 | Backend environment template (.env.example) | 0.1 |
| YC-CFG-005 | Client build templates | 0.1 |
| YC-CFG-006 | PR and issue templates, .gitignore | 0.1 |
| YC-DOC-001 | SCM Plan | 1.0 |
| YC-DOC-002 | Configuration Identification and CI register | 1.1 |
| YC-DOC-003 | CR log and change log (templates) | 0.1 |
| YC-DOC-004 | Baseline record for BL1 | 0.1 |
| YC-DOC-005 | README and setup guides | 0.1 |

## PDF publication

The controlled documents were published as PDF without changing the baseline content. The
`BL1` tag remains at FE `bc1a8e4` and BE `5033589`; later implementation merges belong to
v1.0 development and are not part of BL1.
