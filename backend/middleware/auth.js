/**
 * Authentication Middleware
 * Boundless Moments Photography Portfolio
 */

const { query } = require('../config/database');

// Check if user is authenticated
const isAuthenticated = (req, res, next) => {
    if (req.session && req.session.adminId) {
        next();
    } else {
        res.status(401).json({
            success: false,
            message: 'Authentication required. Please login.'
        });
    }
};

// Check if user has specific role
const hasRole = (...roles) => {
    return async (req, res, next) => {
        if (!req.session || !req.session.adminId) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }

        try {
            const result = await query(
                'SELECT role FROM admin_users WHERE id = $1',
                [req.session.adminId]
            );

            if (result.rows.length === 0) {
                return res.status(401).json({
                    success: false,
                    message: 'User not found'
                });
            }

            const userRole = result.rows[0].role;
            if (roles.includes(userRole)) {
                next();
            } else {
                res.status(403).json({
                    success: false,
                    message: 'Insufficient permissions'
                });
            }
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Authorization error'
            });
        }
    };
};

// Log admin actions
const logAction = async (adminId, action, details, req) => {
    try {
        await query(
            `INSERT INTO session_logs (admin_id, action, ip_address, user_agent, details)
             VALUES ($1, $2, $3, $4, $5)`,
            [
                adminId,
                action,
                req.ip || req.connection.remoteAddress,
                req.headers['user-agent'],
                JSON.stringify(details)
            ]
        );
    } catch (error) {
        console.error('Error logging action:', error);
    }
};

module.exports = {
    isAuthenticated,
    hasRole,
    logAction
};
