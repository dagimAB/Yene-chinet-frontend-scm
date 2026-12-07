# Release Notes v1.1

- Release: v1.1
- Date: *to be recorded at release*
- Baseline: BL3 (same commit as the v1.1 tag)
- Status: Draft

## Summary

v1.1 adds the three implemented change requests on top of v1.0.

## Change requests included

| CR | Title | CIs affected |
|---|---|---|
| CR-001 | Reject drivers with stale GPS positions in matching | YC-SRC-002, YC-TST-002 |
| CR-002 | Show a clear message and a retry button when payment fails in the customer app | YC-SRC-004, YC-TST-003 |
| CR-003 | Add a status filter to the dispute list in the admin dashboard | YC-SRC-006, YC-TST-004, YC-DES-004 |

## Fixes

- Matching ignores drivers whose last GPS position is older than the configured limit.
- The customer app shows a retry action after a failed payment.
- The admin dispute list can be filtered by status.

## Known issues

*To be recorded after the PCA and FCA.*

## Configuration item versions

The CI versions are listed in `docs/scm/YeneChinet_CIRegister_v1.0.md` and recorded in the
BL3 baseline record.

## Database migrations

*To be recorded at release. Any new migration from the CRs is listed here.*
