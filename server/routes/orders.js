/**
 * Order Routes
 * Handles order creation, listing, and status updates
 */

import { Router } from 'express';
import {
    createOrder,
    getOrderById,
    getOrdersByCustomerId,
    getOrdersByDriverId,
    getPendingOrders,
    acceptOrder,
    updateOrderStatus,
    getOrderStats
} from '../../database/db.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = Router();

// Oran city boundaries (for location validation)
const ORAN_BOUNDS = {
    north: 35.78,
    south: 35.60,
    west: -0.75,
    east: -0.50
};

/**
 * Calculate price based on distance and service type
 */
function calculatePrice(serviceType, pickupLat, pickupLng, dropoffLat, dropoffLng) {
    // Base prices in DZD (Algerian Dinar)
    const basePrices = {
        groceries: 150,  // المصروف
        package: 100,    // توصيل طرد
        custom: 200      // طلب خاص
    };

    // Calculate distance (simplified - Haversine formula)
    const R = 6371; // Earth's radius in km
    const dLat = (dropoffLat - pickupLat) * Math.PI / 180;
    const dLng = (dropoffLng - pickupLng) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(pickupLat * Math.PI / 180) * Math.cos(dropoffLat * Math.PI / 180) *
        Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c; // Distance in km

    // Price calculation: base + (distance * rate per km)
    const ratePerKm = 30; // 30 DZD per km
    const distancePrice = Math.ceil(distance * ratePerKm);

    const totalPrice = basePrices[serviceType] + distancePrice;

    // Minimum price
    return Math.max(totalPrice, 150);
}

/**
 * Validate location is within Oran
 */
function isInOran(lat, lng) {
    return lat >= ORAN_BOUNDS.south &&
        lat <= ORAN_BOUNDS.north &&
        lng >= ORAN_BOUNDS.west &&
        lng <= ORAN_BOUNDS.east;
}

/**
 * POST /api/orders
 * Create a new order
 */
router.post('/', authenticateToken, (req, res) => {
    try {
        const {
            serviceType,
            description,
            pickup,
            dropoff
        } = req.body;

        // Validation
        if (!serviceType || !pickup?.lat || !pickup?.lng) {
            return res.status(400).json({
                error: 'نوع الخدمة وموقع الاستلام مطلوبان',
                required: ['serviceType', 'pickup.lat', 'pickup.lng']
            });
        }

        // Validate service type
        const validTypes = ['groceries', 'package', 'custom'];
        if (!validTypes.includes(serviceType)) {
            return res.status(400).json({
                error: 'نوع الخدمة غير صالح',
                validTypes: ['groceries (المصروف)', 'package (توصيل طرد)', 'custom (طلب خاص)']
            });
        }

        // Validate pickup location is in Oran
        if (!isInOran(pickup.lat, pickup.lng)) {
            return res.status(400).json({
                error: 'موقع الاستلام خارج نطاق وهران',
                bounds: ORAN_BOUNDS
            });
        }

        // Validate dropoff location if provided
        if (dropoff?.lat && dropoff?.lng && !isInOran(dropoff.lat, dropoff.lng)) {
            return res.status(400).json({
                error: 'موقع التوصيل خارج نطاق وهران',
                bounds: ORAN_BOUNDS
            });
        }

        // Calculate price
        const priceDzd = dropoff?.lat && dropoff?.lng
            ? calculatePrice(serviceType, pickup.lat, pickup.lng, dropoff.lat, dropoff.lng)
            : 150; // Default price if no dropoff specified

        // Create order
        const order = createOrder({
            customerId: req.user.id,
            serviceType,
            description: description || '',
            pickupLat: pickup.lat,
            pickupLng: pickup.lng,
            pickupAddress: pickup.address || '',
            dropoffLat: dropoff?.lat || null,
            dropoffLng: dropoff?.lng || null,
            dropoffAddress: dropoff?.address || '',
            priceDzd
        });

        res.status(201).json({
            message: 'تم إنشاء الطلب بنجاح',
            order: {
                id: order.id,
                serviceType: order.service_type,
                status: order.status,
                price: order.price_dzd,
                createdAt: order.created_at
            }
        });

    } catch (error) {
        console.error('Create order error:', error);
        res.status(500).json({ error: 'خطأ في إنشاء الطلب' });
    }
});

/**
 * GET /api/orders
 * Get orders for current user (customer or driver)
 */
router.get('/', authenticateToken, (req, res) => {
    try {
        let orders;

        if (req.user.role === 'driver') {
            orders = getOrdersByDriverId(req.user.id);
        } else {
            orders = getOrdersByCustomerId(req.user.id);
        }

        res.json({
            count: orders.length,
            orders: orders.map(o => ({
                id: o.id,
                serviceType: o.service_type,
                description: o.description,
                status: o.status,
                price: o.price_dzd,
                pickup: {
                    lat: o.pickup_lat,
                    lng: o.pickup_lng,
                    address: o.pickup_address
                },
                dropoff: o.dropoff_lat ? {
                    lat: o.dropoff_lat,
                    lng: o.dropoff_lng,
                    address: o.dropoff_address
                } : null,
                createdAt: o.created_at
            }))
        });

    } catch (error) {
        console.error('Get orders error:', error);
        res.status(500).json({ error: 'خطأ في جلب الطلبات' });
    }
});

/**
 * GET /api/orders/pending
 * Get all pending orders (for drivers)
 */
router.get('/pending', authenticateToken, requireRole('driver', 'admin'), (req, res) => {
    try {
        const orders = getPendingOrders();

        res.json({
            count: orders.length,
            orders: orders.map(o => ({
                id: o.id,
                serviceType: o.service_type,
                description: o.description,
                price: o.price_dzd,
                pickup: {
                    lat: o.pickup_lat,
                    lng: o.pickup_lng,
                    address: o.pickup_address
                },
                dropoff: o.dropoff_lat ? {
                    lat: o.dropoff_lat,
                    lng: o.dropoff_lng,
                    address: o.dropoff_address
                } : null,
                createdAt: o.created_at
            }))
        });

    } catch (error) {
        console.error('Get pending orders error:', error);
        res.status(500).json({ error: 'خطأ في جلب الطلبات المعلقة' });
    }
});

/**
 * GET /api/orders/:id
 * Get order by ID
 */
router.get('/:id', authenticateToken, (req, res) => {
    try {
        const order = getOrderById(req.params.id);

        if (!order) {
            return res.status(404).json({ error: 'الطلب غير موجود' });
        }

        // Check if user has access to this order
        if (req.user.role !== 'admin' &&
            order.customer_id !== req.user.id &&
            order.driver_id !== req.user.id) {
            return res.status(403).json({ error: 'غير مصرح بالوصول لهذا الطلب' });
        }

        res.json({
            id: order.id,
            serviceType: order.service_type,
            description: order.description,
            status: order.status,
            price: order.price_dzd,
            pickup: {
                lat: order.pickup_lat,
                lng: order.pickup_lng,
                address: order.pickup_address
            },
            dropoff: order.dropoff_lat ? {
                lat: order.dropoff_lat,
                lng: order.dropoff_lng,
                address: order.dropoff_address
            } : null,
            customerId: order.customer_id,
            driverId: order.driver_id,
            createdAt: order.created_at,
            acceptedAt: order.accepted_at,
            pickedUpAt: order.picked_up_at,
            deliveredAt: order.delivered_at
        });

    } catch (error) {
        console.error('Get order error:', error);
        res.status(500).json({ error: 'خطأ في جلب الطلب' });
    }
});

/**
 * POST /api/orders/:id/accept
 * Accept an order (driver only)
 */
router.post('/:id/accept', authenticateToken, requireRole('driver'), (req, res) => {
    try {
        const order = getOrderById(req.params.id);

        if (!order) {
            return res.status(404).json({ error: 'الطلب غير موجود' });
        }

        if (order.status !== 'pending') {
            return res.status(400).json({ error: 'هذا الطلب تم قبوله مسبقاً' });
        }

        acceptOrder(req.params.id, req.user.id);

        res.json({
            message: 'تم قبول الطلب بنجاح',
            orderId: req.params.id
        });

    } catch (error) {
        console.error('Accept order error:', error);
        res.status(500).json({ error: 'خطأ في قبول الطلب' });
    }
});

/**
 * PATCH /api/orders/:id/status
 * Update order status
 */
router.patch('/:id/status', authenticateToken, (req, res) => {
    try {
        const { status } = req.body;
        const validStatuses = ['picked_up', 'delivered', 'cancelled'];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                error: 'حالة الطلب غير صالحة',
                validStatuses
            });
        }

        const order = getOrderById(req.params.id);

        if (!order) {
            return res.status(404).json({ error: 'الطلب غير موجود' });
        }

        // Check permissions
        if (req.user.role !== 'admin') {
            if (status === 'cancelled' && order.customer_id !== req.user.id) {
                return res.status(403).json({ error: 'فقط صاحب الطلب يمكنه إلغاءه' });
            }
            if (['picked_up', 'delivered'].includes(status) && order.driver_id !== req.user.id) {
                return res.status(403).json({ error: 'فقط السائق يمكنه تحديث حالة الطلب' });
            }
        }

        updateOrderStatus(req.params.id, status);

        const statusMessages = {
            picked_up: 'تم استلام الطلب',
            delivered: 'تم توصيل الطلب',
            cancelled: 'تم إلغاء الطلب'
        };

        res.json({
            message: statusMessages[status],
            orderId: req.params.id,
            status
        });

    } catch (error) {
        console.error('Update status error:', error);
        res.status(500).json({ error: 'خطأ في تحديث حالة الطلب' });
    }
});

/**
 * GET /api/orders/stats/overview
 * Get order statistics (admin only)
 */
router.get('/stats/overview', authenticateToken, requireRole('admin'), (req, res) => {
    try {
        const stats = getOrderStats();

        res.json({
            stats: stats.map(s => ({
                status: s.status,
                count: s.count,
                totalRevenue: s.total_revenue || 0
            }))
        });

    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({ error: 'خطأ في جلب الإحصائيات' });
    }
});

export default router;
