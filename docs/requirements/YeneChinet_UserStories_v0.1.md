# Yene-Chinet User Stories and Use Cases

Document ID: YC-REQ-002
Version: 0.1
Status: Draft
Owner: Project Manager (Dagim Abraham)
Date: 06 December 2026

## Customer stories

| ID | Story | Priority | CIs |
|---|---|---|---|
| US-C-01 | As a customer, I want to register and sign in so that I can request transport. | High | YC-SRC-004, YC-SRC-001, YC-DBS-001 |
| US-C-02 | As a customer, I want to create a shipment with pickup, drop-off, cargo details and photos. | High | YC-SRC-004, YC-SRC-001 |
| US-C-03 | As a customer, I want to see a price quote before I confirm the shipment. | High | YC-SRC-003, YC-SRC-004 |
| US-C-04 | As a customer, I want to pay for the trip and see a clear message with a retry option if payment fails. | High | YC-SRC-004, YC-SRC-001 (CR-002) |
| US-C-05 | As a customer, I want to track the driver on a map while the cargo is in transit. | Medium | YC-SRC-004, YC-SRC-001 |
| US-C-06 | As a customer, I want to rate the driver and open a dispute if something goes wrong. | Medium | YC-SRC-004, YC-SRC-001 |

## Driver stories

| ID | Story | Priority | CIs |
|---|---|---|---|
| US-D-01 | As a driver, I want to register, upload my documents and wait for verification. | High | YC-SRC-005, YC-SRC-001, YC-DBS-001 |
| US-D-02 | As a driver, I want to receive nearby job offers and accept or decline them. | High | YC-SRC-005, YC-SRC-002 |
| US-D-03 | As a driver, I want to confirm pickup and delivery with photos. | High | YC-SRC-005, YC-SRC-001 |
| US-D-04 | As a driver, I want to see my earnings and request a withdrawal. | Medium | YC-SRC-005, YC-SRC-001 |

## Admin stories

| ID | Story | Priority | CIs |
|---|---|---|---|
| US-A-01 | As an admin, I want to review driver and vehicle KYC documents. | High | YC-SRC-006, YC-SRC-001 |
| US-A-02 | As an admin, I want to see the live fleet and active trips on a map. | Medium | YC-SRC-006, YC-SRC-001 |
| US-A-03 | As an admin, I want to manage pricing versions, categories and units. | Medium | YC-SRC-006, YC-SRC-003 |
| US-A-04 | As an admin, I want to review withdrawals and financial transactions. | Medium | YC-SRC-006, YC-SRC-001 |
| US-A-05 | As an admin, I want to filter disputes by status and resolve them. | Medium | YC-SRC-006 (CR-003) |

## Main use case: create and match a shipment

1. The customer signs in and creates a freight request with pickup, drop-off and cargo details.
2. The pricing engine returns a quote; the customer confirms.
3. The matching engine selects eligible drivers and sends offers.
4. A driver accepts the offer; the request becomes a trip.
5. The driver confirms pickup with a photo; the trip moves to in-transit.
6. The customer tracks the vehicle and pays through Chapa.
7. The driver confirms delivery with a photo; the customer confirms and rates the driver.
