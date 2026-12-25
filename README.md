# Smart Shelf System

**Sensor-driven inventory tracking and assisted checkout**

A computer engineering hackathon project combining a CATIA hardware concept, simulated sensor data, and a full-stack retail management dashboard.

[Software demo](#software-demo) · [Hardware design](#hardware-design) · [System architecture](#system-architecture) · [Getting started](#getting-started) · [Tests](#tests)

![Smart Shelf CAD model — shelf interior, sensor positions, status lights and cart display](docs/images/smart-shelf-cad-front.webp)

*CATIA concept — front isometric view.*

> **Project status:** CAD concept and working software prototype. Physical Raspberry Pi GPIO integration and real payment processing are planned, not implemented.

## Project overview

Smart Shelf explores a faster, more accurate way to track products in automated retail environments. The proposed Raspberry Pi controller combines sensor readings with barcode scans to distinguish normal purchases, returns, restocking, and inventory discrepancies. A web dashboard keeps the shelf inventory, customer cart, and event history in sync.

### What the software prototype demonstrates

| Feature | Function |
| --- | --- |
| **Smart inventory** | Tracks simulated product removals, returns and restocking in real time. |
| **Barcode matching** | Associates a scanned product with the correct shelf and customer cart. |
| **Discrepancy alerts** | Flags unmatched removals for review instead of assuming theft. |
| **Assisted checkout** | Calculates cart totals and supports simulated checkout and returns. |
| **Inventory insights** | Identifies low-stock and empty shelves, with a persistent SQL event log and CSV export. |

## Software demo

Screenshots from a local run of the working website, using sample products and sensor events in a fresh demo database. No live store or customer data is shown.

### Dashboard and simulated checkout

![Smart Shelf dashboard showing sensor readings, the customer cart, stock metrics and an unmatched removal alert](docs/images/smart-shelf-overview.jpg)

*Dashboard with two confirmed cart items and a simulated discrepancy that requires review.*

### Inventory management

![Smart Shelf inventory view with product barcodes, shelf locations, quantities, prices and stock status](docs/images/smart-shelf-inventory.jpg)

*Searchable shelf inventory with in-stock, low-stock and out-of-stock indicators.*

### Sensor event history

![Smart Shelf event log showing barcode verification, confirmed product removals, weight changes and an unmatched removal](docs/images/smart-shelf-event-log.jpg)

*Persistent event log demonstrating barcode correlation, sensor readings and review alerts.*

## Hardware design

The original CAD concept illustrates the proposed shelf enclosure, product sensing positions, overhead ultrasonic sensor, status LEDs, cart display and side electronics assembly.

![Smart Shelf CAD model — side view of enclosure and electronics assembly](docs/images/smart-shelf-cad-side.webp)

*CATIA concept — side isometric view showing the electronics mounting and front control panel.*

### Proposed components

| Component | Purpose |
| --- | --- |
| Raspberry Pi 4 Model B | Central controller and sensor-data processing |
| Load cell + HX711 amplifier | Measures changes in shelf weight |
| Touch sensor | Confirms physical interactions with items |
| HC-SR04 ultrasonic sensor | Checks product presence and empty slots |
| USB or serial barcode scanner | Associates products with the virtual cart |
| LCD / touchscreen | Displays cart items, totals and warnings |
| Green, yellow and red LEDs | Communicates normal operation, pending action and discrepancies |

### Expected shelf behavior

- **Green:** A valid barcode scan matches a product removal; update the inventory and cart.
- **Yellow:** A scan or sensor reading is pending confirmation, or a shelf needs restocking.
- **Red:** An unmatched removal requires review; do not automatically charge the customer.
- **Return or restock:** Increasing weight updates the corresponding inventory and cart state.

## System architecture

```mermaid
flowchart LR
    S["Weight · Touch · Ultrasonic · Barcode"] --> P["Raspberry Pi 4 concept"]
    P --> A["TypeScript API"]
    A <--> D[("SQL database")]
    A --> U["React dashboard"]
    A --> C["Cart display · LED status"]
```

The current software simulates the Raspberry Pi and sensor layer. The API stores product records and event history in a SQL database, derives inventory and cart state, and sends updates to the dashboard. Currency is represented in integer cents and sensor weights in grams.

| Layer | Technology |
| --- | --- |
| Frontend | React · TypeScript · CSS |
| Backend | TypeScript · Vinext · Cloudflare Workers |
| Database | D1 (SQLite-compatible) · Drizzle ORM |
| Hardware concept | CATIA · Raspberry Pi 4 · GPIO sensors |
| Quality checks | Node.js tests · TypeScript · GitHub Actions |

## Getting started

**Prerequisites:** Git and Node.js 24 LTS.

```bash
git clone https://github.com/dragoclandestine-code/smart-shelf.git
cd smart-shelf
npm run install:ci
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_tearful_doctor_octopus.sql
npm start
```

Open the localhost address printed by Wrangler. The database migration only needs to be applied once for a new local database.

### Try the demo

1. Select a shelf and scan the product barcode.
2. Simulate removing the product; verify the inventory and cart update.
3. Return the product to reverse the charge, or complete a simulated checkout.
4. Remove an item without scanning to trigger a review alert.
5. Restock the shelf and export the event history.

## Project structure

```text
app/
  page.tsx              Dashboard
  globals.css           Interface styling
  api/state/route.ts    Database/API operations
lib/
  shelf.ts              Product catalog and event logic
db/
  schema.ts             SQL schema
drizzle/                Database migration
docs/
  images/               CAD concept and software demo screenshots
worker/                 Cloudflare Worker entry point
tests/                  Business logic tests
.github/workflows/      Continuous integration
```

## Tests

```bash
node --test tests/shelf.test.mjs
npx tsc --noEmit
```

GitHub Actions is configured to install dependencies, run these checks, and build the project.

## Roadmap

- [ ] Connect and calibrate physical GPIO sensors on a Raspberry Pi.
- [ ] Add an authenticated hardware-to-API gateway.
- [ ] Introduce multi-customer sessions and sensor failure handling.
- [ ] Set up an independently managed production deployment.

---

**Scope:** Independent educational prototype using sample data. The CAD concept represents the proposed hardware, not a validated physical build. The software does not process real payments or monitor a real retail store. Sensor discrepancies do not establish intent. This project is not affiliated with any retailer.
