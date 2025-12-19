/**
 * Driver Routes
 * Handles driver-specific operations
 */

import { Router } from 'express';
import {
    getOnlineDrivers,
    updateDriverLocation,
    setDriverOnlineStatus,
    getUserById
} from '../../database/db.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = Router();

/**
 * GET /api/drivers/online
 * Get all online drivers (for admin/dispatch)
 */
router.get('/online', authenticateToken, requireRole('admin'), (req, res) => {
    try {
        const drivers = getOnlineDrivers();

        res.json({
            count: drivers.length,
            drivers: drivers.map(d => ({
                id: d.id,
                fullName: d.full_name,
                phone: d.phone,
                location: {
                    lat: d.current_lat,
                    lng: d.current_lng
                }
            }))
        });

    } catch (error) {
        console.error('Get online drivers error:', error);
        res.status(500).json({ error: 'خطأ في جلب السائقين' });
    }
});

/**
 * POST /api/drivers/location
 * Update driver's current location
 */
router.post('/location', authenticateToken, requireRole('driver'), (req, res) => {
    try {
        const { lat, lng } = req.body;

        if (!lat || !lng) {
            return res.status(400).json({
                error: 'الموقع مطلوب',
                required: ['lat', 'lng']
            });
        }

        // Validate coordinates
        if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
            return res.status(400).json({ error: 'إحداثيات غير صالحة' });
        }

        updateDriverLocation(req.user.id, lat, lng);

        res.json({
            message: 'تم تحديث الموقع',
            location: { lat, lng }
        });

    } catch (error) {
        console.error('Update location error:', error);
        res.status(500).json({ error: 'خطأ في تحديث الموقع' });
    }
});

/**
 * POST /api/drivers/status
 * Set driver online/offline status
 */
router.post('/status', authenticateToken, requireRole('driver'), (req, res) => {
    try {
        const { isOnline } = req.body;

        if (typeof isOnline !== 'boolean') {
            return res.status(400).json({
                error: 'يجب تحديد الحالة',
                required: ['isOnline (boolean)']
            });
        }

        setDriverOnlineStatus(req.user.id, isOnline);

        res.json({
            message: isOnline ? 'أنت متصل الآن' : 'أنت غير متصل الآن',
            isOnline
        });

    } catch (error) {
        console.error('Update status error:', error);
        res.status(500).json({ error: 'خطأ في تحديث الحالة' });
    }
});

/**
 * GET /api/drivers/me
 * Get current driver's profile and status
 */
router.get('/me', authenticateToken, requireRole('driver'), (req, res) => {
    try {
        const driver = getUserById(req.user.id);

        if (!driver) {
            return res.status(404).json({ error: 'السائق غير موجود' });
        }

        res.json({
            id: driver.id,
            fullName: driver.full_name,
            phone: driver.phone,
            isOnline: Boolean(driver.is_online),
            location: driver.current_lat ? {
                lat: driver.current_lat,
                lng: driver.current_lng
            } : null,
            isVerified: Boolean(driver.is_verified),
            createdAt: driver.created_at
        });

    } catch (error) {
        console.error('Get driver profile error:', error);
        res.status(500).json({ error: 'خطأ في جلب البيانات' });
    }
});

export default router;
