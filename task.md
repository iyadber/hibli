Here is the complete project roadmap, technical stack, database schema, and code examples combined into a single, actionable Markdown file.

You can copy the content below and save it as `tawsil_oran_project.md`.

---

# Project Roadmap: "Tawsil Oran" Delivery Service

## 1. Project Overview

**Concept:** A motorcycle delivery service ("Livraison par Moto") for Oran, Algeria.
**Core Services:** Groceries (المصروف), Package Delivery (توصيل طرد), Custom Orders (طلب خاص).
**Platform:** Web-first (PWA) converted to Native Mobile App using **Capacitor**.
**Target Audience:** Oran residents (Arabic interface, RTL layout).

---

## 2. Technology Stack

| Component | Technology | Reason |
| --- | --- | --- |
| **Frontend** | **React.js** + **Ionic Framework** | Native mobile UI components, familiar to web devs. |
| **Styling** | **Tailwind CSS** | Excellent support for RTL (Right-to-Left) layouts. |
| **Mobile Wrapper** | **Capacitor.js** | Converts the React website into an Android APK. |
| **Backend** | **Node.js (Express)** | Fast, scalable, handles real-time requests well. |
| **Database** | **PostgreSQL** + **PostGIS** | Best for handling geolocation data (lat/lng). |
| **Maps** | **Leaflet** (Free) or **Google Maps** | For picking locations in Oran. |

---

## 3. Phase 1: Database Design (SQL Schema)

Use this SQL script to set up your PostgreSQL database. It handles Users, Drivers, and Orders.

```sql
-- 1. Enable UUIDs for secure IDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Define Enums for status consistency
CREATE TYPE user_role AS ENUM ('customer', 'driver', 'admin');
CREATE TYPE order_status AS ENUM ('pending', 'accepted', 'picked_up', 'delivered', 'cancelled');
CREATE TYPE order_type AS ENUM ('groceries', 'package', 'custom');

-- 3. Users Table (Auth & Roles)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name VARCHAR(100) NOT NULL,
  phone VARCHAR(15) UNIQUE NOT NULL, -- Format: +213xxxxxxxxx
  role user_role DEFAULT 'customer',
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  -- Driver Specifics
  is_online BOOLEAN DEFAULT FALSE, 
  current_lat DECIMAL(10, 8),
  current_lng DECIMAL(11, 8)
);

-- 4. Orders Table (The Core)
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID REFERENCES users(id) NOT NULL,
  driver_id UUID REFERENCES users(id), -- Null until accepted
  
  service_type order_type NOT NULL,
  description TEXT, 
  
  -- Locations (Decimal is best for coords)
  pickup_lat DECIMAL(10, 8) NOT NULL,
  pickup_lng DECIMAL(11, 8) NOT NULL,
  pickup_address TEXT,
  
  dropoff_lat DECIMAL(10, 8),
  dropoff_lng DECIMAL(11, 8),
  dropoff_address TEXT,

  price_dzd INTEGER NOT NULL DEFAULT 0, 
  status order_status DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

```

---

## 4. Phase 2: Backend Development (API)

**Task:** Create a Node.js Express server to handle order creation.

* [ ] Initialize Node project: `npm init -y`
* [ ] Install dependencies: `npm install express pg cors dotenv`
* [ ] Create endpoint `POST /api/orders`

**Example Code (order.controller.js):**

```javascript
const db = require('../db'); // Your database connection

exports.createOrder = async (req, res) => {
  const { customer_id, service_type, description, pickup, dropoff } = req.body;

  // 1. Basic Price Calculation (Example: Oran Base Fare)
  // Real apps calculate distance between pickup/dropoff here
  const basePrice = 150; 
  const distancePrice = 50; // Placeholder logic
  const totalPrice = basePrice + distancePrice;

  try {
    const newOrder = await db.query(
      `INSERT INTO orders 
      (customer_id, service_type, description, pickup_lat, pickup_lng, dropoff_lat, dropoff_lng, price_dzd) 
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
      RETURNING *`,
      [customer_id, service_type, description, pickup.lat, pickup.lng, dropoff.lat, dropoff.lng, totalPrice]
    );

    res.status(201).json(newOrder.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

```

---

## 5. Phase 3: Frontend Development (The Web App)

**Task:** Build the UI using React and ensure it looks like a mobile app.

### Step 1: Setup & Arabic Configuration

* [ ] Create project: `npm create vite@latest tawsil-oran -- --template react`
* [ ] Configure RTL in `index.html`:
```html
<html lang="ar" dir="rtl">

```


* [ ] Install Ionic: `npm install @ionic/react @ionic/react-router`

### Step 2: Essential UI Screens

* [ ] **Login Screen:** Input for Phone Number (+213).
* [ ] **Home Dashboard:** 3 large cards for "Groceries", "Package", "Custom".
* [ ] **Map Component:**
* Use `react-leaflet` or Google Maps.
* **Crucial:** Limit map bounds to Oran coordinates so users can't order from Algiers.


```javascript
const ORAN_BOUNDS = {
  north: 35.75, south: 35.65, west: -0.70, east: -0.55
};

```



---

## 6. Phase 4: Capacitor Integration (Convert to App)

**Task:** Wrap the web code into a native container.

### Step 1: Install Capacitor

```bash
npm install @capacitor/core @capacitor/cli
npx cap init

```

*App Name:* Tawsil Oran
*Package ID:* `com.tawsil.oran`

### Step 2: Add Android Platform

```bash
npm install @capacitor/android
npx cap add android

```

### Step 3: Build & Sync

Every time you update your React code, run:

```bash
npm run build
npx cap sync

```

### Step 4: Add Native Permissions

Open `android/app/src/main/AndroidManifest.xml` and add:

```xml
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<uses-permission android:name="android.permission.INTERNET" />

```


example of the app:

name: Build Android APK

on:
  push:
    branches:
      - main
  workflow_dispatch:

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: 22

      - name: Install Dependencies
        run: npm install

      - name: Build React App
        run: npm run build

      - name: Initialize Capacitor
        run: npx cap init jibly2 com.jibly2.app --web-dir dist

      - name: Add Android Platform
        run: npx cap add android

      - name: Sync Capacitor
        run: npx cap sync android

      - name: Setup Java
        uses: actions/setup-java@v3
        with:
          distribution: 'zulu'
          java-version: '21'

      - name: Setup Android SDK
        uses: android-actions/setup-android@v3

      - name: Build APK
        run: |
          cd android
          ./gradlew assembleDebug

      - name: Upload APK
        uses: actions/upload-artifact@v4
        with:
          name: app-debug
          path: android/app/build/outputs/apk/debug/app-debug.apk


---

## 7. Phase 5: Algeria Specific Considerations

* [ ] **Maps:** Oran addresses are often unstructured (e.g., "Near the old mosque"). **Action:** Rely heavily on "Pin on Map" rather than typing addresses.
* [ ] **Network:** 4G can be unstable. **Action:** Use "Optimistic UI" (show the order as 'sent' immediately, then sync when internet returns).
* [ ] **Payment:** 90% of orders will be **Cash on Delivery (COD)**. Make this the default option.

---

## 8. Final Checklist for Launch

* [ ] **Testing:** Test on a real low-end Android device (common in the market).
* [ ] **Icons:** Generate app icons using `capacitor-assets`.
* [ ] **APK:** Build the signed APK using Android Studio.
* [ ] **Marketing:** Focus on Facebook/Instagram ads targeting "Oran" geolocation.