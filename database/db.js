/**
 * Database Connection Module - Tawsil Oran
 * Using better-sqlite3 for SQLite database
 */

import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFileSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Database file path
const DB_PATH = join(__dirname, 'tawsil_oran.db');

// Create database connection
const db = new Database(DB_PATH);

// Enable foreign keys
db.pragma('foreign_keys = ON');

/**
 * Initialize database with schema
 */
export function initializeDatabase() {
  const schemaPath = join(__dirname, 'schema.sql');
  const schema = readFileSync(schemaPath, 'utf-8');
  
  // Execute schema (split by semicolons for multiple statements)
  db.exec(schema);
  
  console.log('✅ Database initialized successfully!');
}

/**
 * Generate UUID v4
 */
export function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// =========================================
// User Operations
// =========================================

/**
 * Create a new user
 */
export function createUser({ fullName, phone, role = 'customer', passwordHash }) {
  const id = generateUUID();
  const stmt = db.prepare(`
    INSERT INTO users (id, full_name, phone, role, password_hash)
    VALUES (?, ?, ?, ?, ?)
  `);
  
  stmt.run(id, fullName, phone, role, passwordHash);
  return getUserById(id);
}

/**
 * Get user by ID
 */
export function getUserById(id) {
  const stmt = db.prepare('SELECT * FROM users WHERE id = ?');
  return stmt.get(id);
}

/**
 * Get user by phone
 */
export function getUserByPhone(phone) {
  const stmt = db.prepare('SELECT * FROM users WHERE phone = ?');
  return stmt.get(phone);
}

/**
 * Get all online drivers
 */
export function getOnlineDrivers() {
  const stmt = db.prepare(`
    SELECT * FROM users 
    WHERE role = 'driver' AND is_online = 1
  `);
  return stmt.all();
}

/**
 * Update driver location
 */
export function updateDriverLocation(driverId, lat, lng) {
  const stmt = db.prepare(`
    UPDATE users 
    SET current_lat = ?, current_lng = ?, is_online = 1
    WHERE id = ? AND role = 'driver'
  `);
  return stmt.run(lat, lng, driverId);
}

/**
 * Set driver online status
 */
export function setDriverOnlineStatus(driverId, isOnline) {
  const stmt = db.prepare(`
    UPDATE users 
    SET is_online = ?
    WHERE id = ? AND role = 'driver'
  `);
  return stmt.run(isOnline ? 1 : 0, driverId);
}

// =========================================
// Order Operations
// =========================================

/**
 * Create a new order
 */
export function createOrder({
  customerId,
  serviceType,
  description,
  pickupLat,
  pickupLng,
  pickupAddress,
  dropoffLat,
  dropoffLng,
  dropoffAddress,
  priceDzd
}) {
  const id = generateUUID();
  const stmt = db.prepare(`
    INSERT INTO orders (
      id, customer_id, service_type, description,
      pickup_lat, pickup_lng, pickup_address,
      dropoff_lat, dropoff_lng, dropoff_address,
      price_dzd
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  stmt.run(
    id, customerId, serviceType, description,
    pickupLat, pickupLng, pickupAddress,
    dropoffLat, dropoffLng, dropoffAddress,
    priceDzd
  );
  
  return getOrderById(id);
}

/**
 * Get order by ID
 */
export function getOrderById(id) {
  const stmt = db.prepare('SELECT * FROM orders WHERE id = ?');
  return stmt.get(id);
}

/**
 * Get orders by customer ID
 */
export function getOrdersByCustomerId(customerId) {
  const stmt = db.prepare(`
    SELECT * FROM orders 
    WHERE customer_id = ?
    ORDER BY created_at DESC
  `);
  return stmt.all(customerId);
}

/**
 * Get orders by driver ID
 */
export function getOrdersByDriverId(driverId) {
  const stmt = db.prepare(`
    SELECT * FROM orders 
    WHERE driver_id = ?
    ORDER BY created_at DESC
  `);
  return stmt.all(driverId);
}

/**
 * Get pending orders (for drivers to accept)
 */
export function getPendingOrders() {
  const stmt = db.prepare(`
    SELECT * FROM orders 
    WHERE status = 'pending'
    ORDER BY created_at ASC
  `);
  return stmt.all();
}

/**
 * Accept order (assign driver)
 */
export function acceptOrder(orderId, driverId) {
  const stmt = db.prepare(`
    UPDATE orders 
    SET driver_id = ?, status = 'accepted', accepted_at = datetime('now')
    WHERE id = ? AND status = 'pending'
  `);
  return stmt.run(driverId, orderId);
}

/**
 * Update order status
 */
export function updateOrderStatus(orderId, status) {
  const timestampField = {
    'picked_up': 'picked_up_at',
    'delivered': 'delivered_at',
    'cancelled': 'cancelled_at'
  }[status];
  
  let query = `UPDATE orders SET status = ?`;
  if (timestampField) {
    query += `, ${timestampField} = datetime('now')`;
  }
  query += ` WHERE id = ?`;
  
  const stmt = db.prepare(query);
  return stmt.run(status, orderId);
}

/**
 * Get order statistics
 */
export function getOrderStats() {
  const stmt = db.prepare(`
    SELECT 
      status,
      COUNT(*) as count,
      SUM(price_dzd) as total_revenue
    FROM orders 
    GROUP BY status
  `);
  return stmt.all();
}

// =========================================
// Utility Functions
// =========================================

/**
 * Close database connection
 */
export function closeDatabase() {
  db.close();
}

/**
 * Get database instance (for advanced queries)
 */
export function getDb() {
  return db;
}

export default db;
