/**
 * Authentication Middleware
 * JWT token verification and role-based access control
 */

import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'tawsil_oran_secret_key_change_me';

/**
 * Verify JWT token from Authorization header
 */
export function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        return res.status(401).json({
            error: 'غير مصرح - يرجى تسجيل الدخول',
            code: 'NO_TOKEN'
        });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                error: 'انتهت صلاحية الجلسة - يرجى تسجيل الدخول مجدداً',
                code: 'TOKEN_EXPIRED'
            });
        }
        return res.status(403).json({
            error: 'رمز التحقق غير صالح',
            code: 'INVALID_TOKEN'
        });
    }
}

/**
 * Check if user has required role(s)
 * @param  {...string} roles - Allowed roles
 */
export function requireRole(...roles) {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                error: 'غير مصرح',
                code: 'NO_USER'
            });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                error: 'ليس لديك صلاحية لهذا الإجراء',
                code: 'INSUFFICIENT_ROLE',
                required: roles,
                current: req.user.role
            });
        }

        next();
    };
}

/**
 * Optional authentication - sets req.user if token provided, but doesn't require it
 */
export function optionalAuth(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
        try {
            const decoded = jwt.verify(token, JWT_SECRET);
            req.user = decoded;
        } catch (error) {
            // Token invalid, but that's okay for optional auth
            req.user = null;
        }
    }

    next();
}
