/**
 * Authentication Routes
 * Handles user registration, login, and profile
 */

import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createUser, getUserByPhone, getUserById } from '../../database/db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

// JWT Secret (use env variable in production)
const JWT_SECRET = process.env.JWT_SECRET || 'tawsil_oran_secret_key_change_me';
const JWT_EXPIRES_IN = '7d';

/**
 * POST /api/auth/register
 * Register a new user
 */
router.post('/register', async (req, res) => {
    try {
        const { fullName, phone, password, role = 'customer' } = req.body;

        // Validation
        if (!fullName || !phone || !password) {
            return res.status(400).json({
                error: 'جميع الحقول مطلوبة',
                required: ['fullName', 'phone', 'password']
            });
        }

        // Validate phone format (Algeria: +213xxxxxxxxx)
        const phoneRegex = /^\+213[5-7]\d{8}$/;
        if (!phoneRegex.test(phone)) {
            return res.status(400).json({
                error: 'رقم الهاتف غير صالح. يجب أن يبدأ بـ +213',
                example: '+213551234567'
            });
        }

        // Check if user exists
        const existingUser = getUserByPhone(phone);
        if (existingUser) {
            return res.status(409).json({
                error: 'رقم الهاتف مسجل مسبقاً'
            });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Create user
        const user = createUser({
            fullName,
            phone,
            role,
            passwordHash
        });

        // Generate JWT
        const token = jwt.sign(
            { id: user.id, phone: user.phone, role: user.role },
            JWT_SECRET,
            { expiresIn: JWT_EXPIRES_IN }
        );

        res.status(201).json({
            message: 'تم إنشاء الحساب بنجاح',
            user: {
                id: user.id,
                fullName: user.full_name,
                phone: user.phone,
                role: user.role
            },
            token
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'خطأ في إنشاء الحساب' });
    }
});

/**
 * POST /api/auth/login
 * Login user
 */
router.post('/login', async (req, res) => {
    try {
        const { phone, password } = req.body;

        // Validation
        if (!phone || !password) {
            return res.status(400).json({
                error: 'رقم الهاتف وكلمة المرور مطلوبان'
            });
        }

        // Find user
        const user = getUserByPhone(phone);
        if (!user) {
            return res.status(401).json({
                error: 'رقم الهاتف أو كلمة المرور غير صحيحة'
            });
        }

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.password_hash);
        if (!isValidPassword) {
            return res.status(401).json({
                error: 'رقم الهاتف أو كلمة المرور غير صحيحة'
            });
        }

        // Generate JWT
        const token = jwt.sign(
            { id: user.id, phone: user.phone, role: user.role },
            JWT_SECRET,
            { expiresIn: JWT_EXPIRES_IN }
        );

        res.json({
            message: 'تم تسجيل الدخول بنجاح',
            user: {
                id: user.id,
                fullName: user.full_name,
                phone: user.phone,
                role: user.role
            },
            token
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'خطأ في تسجيل الدخول' });
    }
});

/**
 * GET /api/auth/me
 * Get current user profile
 */
router.get('/me', authenticateToken, (req, res) => {
    try {
        const user = getUserById(req.user.id);

        if (!user) {
            return res.status(404).json({ error: 'المستخدم غير موجود' });
        }

        res.json({
            id: user.id,
            fullName: user.full_name,
            phone: user.phone,
            role: user.role,
            isVerified: Boolean(user.is_verified),
            createdAt: user.created_at
        });

    } catch (error) {
        console.error('Profile error:', error);
        res.status(500).json({ error: 'خطأ في جلب البيانات' });
    }
});

export default router;
