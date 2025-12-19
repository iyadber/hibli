/**
 * Database Test Script
 * Verifies that the database is set up correctly
 */

import db, {
    createUser,
    getUserByPhone,
    createOrder,
    getPendingOrders,
    getOrderStats
} from './db.js';

console.log('🧪 Testing Tawsil Oran Database...\n');

try {
    // Test 1: Check tables exist
    console.log('1️⃣ Checking tables...');
    const tables = db.prepare(`
    SELECT name FROM sqlite_master 
    WHERE type='table' 
    ORDER BY name
  `).all();
    console.log('   Tables:', tables.map(t => t.name).join(', '));

    // Test 2: Create a test user
    console.log('\n2️⃣ Creating test user...');
    const testUser = createUser({
        fullName: 'أحمد تجريبي',
        phone: '+213555999999',
        role: 'customer',
        passwordHash: '$2b$10$test_hash_only_for_testing'
    });
    console.log('   ✅ User created:', testUser.full_name, `(${testUser.phone})`);

    // Test 3: Fetch user by phone
    console.log('\n3️⃣ Fetching user by phone...');
    const fetchedUser = getUserByPhone('+213555999999');
    console.log('   ✅ User found:', fetchedUser.id);

    // Test 4: Create a test order
    console.log('\n4️⃣ Creating test order...');
    const testOrder = createOrder({
        customerId: testUser.id,
        serviceType: 'groceries',
        description: 'Test order - خضر وفواكه',
        pickupLat: 35.6971,
        pickupLng: -0.6308,
        pickupAddress: 'سوق المدينة الجديدة، وهران',
        dropoffLat: 35.7000,
        dropoffLng: -0.6200,
        dropoffAddress: 'حي عمر بن عمر، وهران',
        priceDzd: 200
    });
    console.log('   ✅ Order created:', testOrder.id);
    console.log('   Service:', testOrder.service_type);
    console.log('   Price:', testOrder.price_dzd, 'DZD');
    console.log('   Status:', testOrder.status);

    // Test 5: Get pending orders
    console.log('\n5️⃣ Fetching pending orders...');
    const pendingOrders = getPendingOrders();
    console.log('   ✅ Pending orders:', pendingOrders.length);

    // Test 6: Get order stats
    console.log('\n6️⃣ Order statistics...');
    const stats = getOrderStats();
    stats.forEach(s => {
        console.log(`   ${s.status}: ${s.count} orders, ${s.total_revenue || 0} DZD`);
    });

    console.log('\n✅ All tests passed! Database is working correctly.\n');
    console.log('📁 Database file: database/tawsil_oran.db');

} catch (error) {
    console.error('\n❌ Test failed:', error.message);
    process.exit(1);
}
