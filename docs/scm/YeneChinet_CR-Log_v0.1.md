# Yene-Chinet Change Request Log

Document ID: YC-DOC-003
Version: 0.1
Status: Approved
Maintained by: Dagim Abraham (Configuration Manager)
Date: 07 December 2026

The CCB has three members: the PM (chair), the CM and one developer. Decisions are by
majority and are recorded here. States: Submitted -> Under evaluation -> Approved /
Rejected / Deferred -> Implemented -> Verified -> Closed.

## Planned change requests

| CR | Title | Type | Submitted by | Date | CIs affected | Priority | Status | Branch | PR | Decision |
|---|---|---|---|---|---|---|---|---|---|---|
| CR-001 | Reject drivers with stale GPS positions in matching | Improvement | Bayisa Daba | 06 Dec 2026 | YC-SRC-002, YC-TST-002 | High | Planned | `cr/CR-001-stale-gps` | - | - |
| CR-002 | Show a clear message and a retry button when payment fails in the customer app | New feature | Abraham Shimels | 06 Dec 2026 | YC-SRC-004, YC-TST-003 | Medium | Planned | `cr/CR-002-payment-retry` | - | - |
| CR-003 | Add a status filter to the dispute list in the admin dashboard | New feature | Abraham Shimels | 06 Dec 2026 | YC-SRC-006, YC-TST-004, YC-DES-004 | Medium | Planned | `cr/CR-003-dispute-status-filter` | - | - |

## Decision log

| Date | CR | Decision | Reason | Recorded by |
|---|---|---|---|---|
| - | - | - | - | - |

## Notes

- A CR is submitted as a GitHub issue from the `change-request` template, then numbered by
  the CM in this log.
- After merge, the CM moves the CR to Implemented, records the PR, and updates the change log
  and the CI register.
- QA verifies the change and the CR is closed.
- The BL1 PDF finalization and the initial implementation merges (PR #1, PR #6) were not
  change requests; they are recorded in the change log.
