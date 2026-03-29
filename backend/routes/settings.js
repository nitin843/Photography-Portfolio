/**
 * Settings Routes
 * Boundless Moments Photography Portfolio
 */

const express = require('express');
const router = express.Router();
const { query } = require('../config/database');
const { isAuthenticated, logAction } = require('../middleware/auth');

/**
 * GET /api/settings
 * Get all site settings (public - for frontend)
 */
router.get('/', async (req, res) => {
    try {
        const result = await query('SELECT setting_key, setting_value, setting_type FROM site_settings');

        // Convert to object for easier use
        const settings = {};
        result.rows.forEach(row => {
            settings[row.setting_key] = row.setting_value;
        });

        res.json({
            success: true,
            data: settings
        });

    } catch (error) {
        console.error('Error fetching settings:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch settings'
        });
    }
});

/**
 * GET /api/settings/all
 * Get all settings with metadata (admin only)
 */
router.get('/all', isAuthenticated, async (req, res) => {
    try {
        const result = await query('SELECT * FROM site_settings ORDER BY id');

        res.json({
            success: true,
            data: result.rows
        });

    } catch (error) {
        console.error('Error fetching settings:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch settings'
        });
    }
});

/**
 * GET /api/settings/:key
 * Get single setting
 */
router.get('/:key', async (req, res) => {
    try {
        const result = await query(
            'SELECT setting_value FROM site_settings WHERE setting_key = $1',
            [req.params.key]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Setting not found'
            });
        }

        res.json({
            success: true,
            data: result.rows[0].setting_value
        });

    } catch (error) {
        console.error('Error fetching setting:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch setting'
        });
    }
});

/**
 * PUT /api/settings/:key
 * Update single setting (admin only)
 */
router.put('/:key', isAuthenticated, async (req, res) => {
    try {
        const { value } = req.body;

        const result = await query(
            `UPDATE site_settings 
             SET setting_value = $1, updated_at = CURRENT_TIMESTAMP 
             WHERE setting_key = $2 
             RETURNING *`,
            [value, req.params.key]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Setting not found'
            });
        }

        await logAction(req.session.adminId, 'UPDATE_SETTING', { key: req.params.key }, req);

        res.json({
            success: true,
            message: 'Setting updated successfully',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Error updating setting:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update setting'
        });
    }
});

/**
 * PUT /api/settings
 * Update multiple settings (admin only)
 */
router.put('/', isAuthenticated, async (req, res) => {
    try {
        const settings = req.body;

        if (!settings || typeof settings !== 'object') {
            return res.status(400).json({
                success: false,
                message: 'Invalid settings data'
            });
        }

        const updates = [];
        for (const [key, value] of Object.entries(settings)) {
            const result = await query(
                `UPDATE site_settings 
                 SET setting_value = $1, updated_at = CURRENT_TIMESTAMP 
                 WHERE setting_key = $2 
                 RETURNING setting_key`,
                [value, key]
            );
            if (result.rows.length > 0) {
                updates.push(key);
            }
        }

        await logAction(req.session.adminId, 'UPDATE_SETTINGS_BULK', { keys: updates }, req);

        res.json({
            success: true,
            message: `${updates.length} settings updated successfully`,
            updated: updates
        });

    } catch (error) {
        console.error('Error updating settings:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update settings'
        });
    }
});

/**
 * POST /api/settings
 * Create new setting (admin only)
 */
router.post('/', isAuthenticated, async (req, res) => {
    try {
        const { setting_key, setting_value, setting_type, description } = req.body;

        if (!setting_key) {
            return res.status(400).json({
                success: false,
                message: 'Setting key is required'
            });
        }

        const result = await query(
            `INSERT INTO site_settings (setting_key, setting_value, setting_type, description)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (setting_key) DO UPDATE SET
             setting_value = EXCLUDED.setting_value,
             updated_at = CURRENT_TIMESTAMP
             RETURNING *`,
            [setting_key, setting_value, setting_type || 'text', description]
        );

        await logAction(req.session.adminId, 'CREATE_SETTING', { key: setting_key }, req);

        res.status(201).json({
            success: true,
            message: 'Setting created/updated successfully',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Error creating setting:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create setting'
        });
    }
});

module.exports = router;
