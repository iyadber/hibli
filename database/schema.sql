-- =========================================
-- Tawsil Oran - Database Schema (SQLite)
-- Delivery Service for Oran, Algeria
-- =========================================

-- Enable foreign keys
PRAGMA foreign_keys = ON;

-- =========================================
-- Users Table (Auth & Roles)
-- =========================================
-- Stores all users: customers, drivers, and admins
-- role: 'customer', 'driver', 'admin'

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(4))) || '-' || lower(hex(randomblob(2))) || '-4' || substr(lower(hex(randomblob(2))),2) || '-' || substr('89ab',abs(random()) % 4 + 1, 1) || substr(lower(hex(randomblob(2))),2) || '-' || lower(hex(randomblob(6)))),
  full_name TEXT NOT NULL,
  phone TEXT UNIQUE NOT NULL, -- Format: +213xxxxxxxxx (Algeria)
  role TEXT DEFAULT 'customer' CHECK (role IN ('customer', 'driver', 'admin')),
  password_hash TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  
  -- Driver Specifics (only applicable when role = 'driver')
  is_online INTEGER DEFAULT 0, -- 0 = false, 1 = true
  current_lat REAL,  -- Latitude
  current_lng REAL,  -- Longitude
  
  -- Profile info
  profile_image_url TEXT,
  is_verified INTEGER DEFAULT 0 -- 0 = false, 1 = true
);

-- =========================================
-- Orders Table (The Core)
-- =========================================
-- Stores all delivery orders
-- service_type: 'groceries', 'package', 'custom'
-- status: 'pending', 'accepted', 'picked_up', 'delivered', 'cancelled'

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(4))) || '-' || lower(hex(randomblob(2))) || '-4' || substr(lower(hex(randomblob(2))),2) || '-' || substr('89ab',abs(random()) % 4 + 1, 1) || substr(lower(hex(randomblob(2))),2) || '-' || lower(hex(randomblob(6)))),
  customer_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  driver_id TEXT REFERENCES users(id) ON DELETE SET NULL, -- Null until accepted
  
  service_type TEXT NOT NULL CHECK (service_type IN ('groceries', 'package', 'custom')),
  description TEXT, -- Additional notes or item descriptions
  
  -- Pickup Location
  pickup_lat REAL NOT NULL,
  pickup_lng REAL NOT NULL,
  pickup_address TEXT,
  
  -- Dropoff Location
  dropoff_lat REAL,
  dropoff_lng REAL,
  dropoff_address TEXT,

  -- Pricing (in DZD - Algerian Dinar)
  price_dzd INTEGER NOT NULL DEFAULT 0, 
  
  -- Order Status
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'picked_up', 'delivered', 'cancelled')),
  
  -- Timestamps
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now')),
  accepted_at TEXT,
  picked_up_at TEXT,
  delivered_at TEXT,
  cancelled_at TEXT
);

-- =========================================
-- Indexes for Performance
-- =========================================

-- Index on phone for fast login lookups
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);

-- Index on role for fetching drivers
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- Index on customer_id for fetching user orders
CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON orders(customer_id);

-- Index on driver_id for fetching driver assignments
CREATE INDEX IF NOT EXISTS idx_orders_driver_id ON orders(driver_id);

-- Index on status for filtering orders
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);

-- =========================================
-- Triggers for updated_at
-- =========================================

-- Trigger to update users.updated_at on UPDATE
CREATE TRIGGER IF NOT EXISTS update_users_updated_at
  AFTER UPDATE ON users
  FOR EACH ROW
BEGIN
  UPDATE users SET updated_at = datetime('now') WHERE id = NEW.id;
END;

-- Trigger to update orders.updated_at on UPDATE
CREATE TRIGGER IF NOT EXISTS update_orders_updated_at
  AFTER UPDATE ON orders
  FOR EACH ROW
BEGIN
  UPDATE orders SET updated_at = datetime('now') WHERE id = NEW.id;
END;

-- =========================================
-- Seed Data for Testing (Optional)
-- =========================================

-- Uncomment to insert test data:

-- Test Admin (password: admin123 - hash this in production!)
-- INSERT INTO users (id, full_name, phone, role, password_hash) 
-- VALUES ('admin-uuid-001', 'المدير', '+213555000000', 'admin', '$2b$10$example_hash');

-- Test Customer
-- INSERT INTO users (id, full_name, phone, role, password_hash) 
-- VALUES ('customer-uuid-001', 'أحمد زبون', '+213555111111', 'customer', '$2b$10$example_hash');

-- Test Driver
-- INSERT INTO users (id, full_name, phone, role, password_hash, is_online, current_lat, current_lng) 
-- VALUES ('driver-uuid-001', 'كريم سائق', '+213555222222', 'driver', '$2b$10$example_hash', 1, 35.6971, -0.6308);
