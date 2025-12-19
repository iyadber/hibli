/**
 * Database Initialization Script
 * Run: npm run db:init
 */

import { initializeDatabase } from './db.js';

console.log('🚀 Initializing Tawsil Oran Database...\n');

try {
    initializeDatabase();
    console.log('\n📦 Database file created: database/tawsil_oran.db');
    console.log('🎉 Phase 1 Complete! Database is ready.\n');
} catch (error) {
    console.error('❌ Error initializing database:', error.message);
    process.exit(1);
}
