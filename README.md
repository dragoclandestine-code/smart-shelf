# Smart Shelf System

An independent computer engineering prototype for automated retail inventory, sensor-driven product tracking, and assisted checkout.

## Overview

Smart Shelf models a Raspberry Pi 4-based retail shelf using weight, touch, ultrasonic, and barcode inputs. The interactive web dashboard correlates product scans and shelf changes, tracks inventory, and maintains a virtual customer cart. Unmatched removals generate review alerts rather than automatically billing a customer.

**Project status:** Working software prototype with simulated hardware. Physical GPIO integration and real payments are not implemented.

## Features

- Interactive shelf and sensor simulator
- Barcode-to-product matching and stock updates
- Customer cart, returns, and simulated checkout
- Low-stock and empty-shelf indicators
- Discrepancy alerts and review workflow
- Persistent SQL event history and CSV export

## System architecture

```mermaid
flowchart TD
    S["Sensor inputs (simulated)"] --> P["Shelf logic / Raspberry Pi concept"]
    P --> A["TypeScript API"]
    A <--> D["D1 SQLite-compatible database"]
    A --> U["React inventory dashboard"]
    A --> C["Cart display and LED indicators"]
```

| Layer | Technology |
| --- | --- |
| Dashboard | React, TypeScript, CSS |
| API | TypeScript, Vinext / Cloudflare Workers |
| Data | SQL, D1, Drizzle schema |
| Target hardware | Raspberry Pi 4, load cell + HX711, touch sensor, HC-SR04, barcode scanner |

Currency uses integer cents; sensor weights use grams. Product records and append-only sensor events are stored in SQL, and inventory and cart state are derived from the recorded events.

## Run locally

Install Node.js 24 LTS and Git. Open a terminal inside the project folder.

```bash
npm run install:ci
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_tearful_doctor_octopus.sql
npm start
```

Open the localhost address printed by Wrangler. The database migration only needs to be applied once for a new local database.

### Try the demo

1. Choose a shelf and scan its product barcode.
2. Remove the product to update the inventory and cart.
3. Return the product to reverse the cart charge, or complete a simulated checkout.
4. Try an unscanned removal to see a review alert. Return the item or mark the discrepancy reviewed.
5. Restock products and export the event log.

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
worker/                 Cloudflare Worker entry point
tests/                  Business logic tests
.github/workflows/      CI checks
```

## Tests

```bash
node --test tests/shelf.test.mjs
npx tsc --noEmit
```

GitHub Actions is configured to install dependencies, run these checks and build the project.

## Roadmap

- Connect and calibrate physical sensors with Raspberry Pi
- Add an authenticated hardware gateway
- Add multi-customer sessions and sensor failure handling
- Add deployment configuration for an independently owned Cloudflare account

## Important limitations

This is a demonstration using sample data. It does not process payments, monitor a real retail store, or infer intent from sensor readings. The exported source contains no credentials or live database records. This repository is not affiliated with any retailer. Physical sensor integration is a planned extension, not a completed feature.
