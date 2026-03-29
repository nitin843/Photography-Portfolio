/**
 * Services Routes
 * Boundless Moments Photography Portfolio
 */

const express = require('express');
const router = express.Router();
const { query } = require('../config/database');
const { isAuthenticated, logAction } = require('../middleware/auth');

/**
 * GET /api/services
 * Get all services (public)
 */
router.get('/', async (req, res) => {
    try {
        const result = await query(
            'SELECT * FROM services WHERE is_active = TRUE ORDER BY display_order ASC'
        );

        res.json({
            success: true,
            data: result.rows
        });

    } catch (error) {
        console.error('Error fetching services:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch services'
        });
    }
});

/**
 * GET /api/services/:id
 * Get single service
 */
router.get('/:id', async (req, res) => {
    try {
        const result = await query(
            'SELECT * FROM services WHERE id = $1',
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Service not found'
            });
        }

        res.json({
            success: true,
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Error fetching service:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch service'
        });
    }
});

/**
 * POST /api/services
 * Create new service (admin only)
 */
router.post('/', isAuthenticated, async (req, res) => {
    try {
        const { name, description, icon, starting_price, features, display_order } = req.body;

        if (!name) {
            return res.status(400).json({
                success: false,
                message: 'Service name is required'
            });
        }

        const result = await query(
            `INSERT INTO services (name, description, icon, starting_price, features, display_order)
             VALUES ($1, $2, $3, $4, $5, $6)
             RETURNING *`,
            [name, description, icon, starting_price, features || [], display_order || 0]
        );

        await logAction(req.session.adminId, 'CREATE_SERVICE', { id: result.rows[0].id, name }, req);

        res.status(201).json({
            success: true,
            message: 'Service created successfully',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Error creating service:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create service'
        });
    }
});

/**
 * PUT /api/services/:id
 * Update service (admin only)
 */
router.put('/:id', isAuthenticated, async (req, res) => {
    try {
        const { name, description, icon, starting_price, features, is_active, display_order } = req.body;

        const result = await query(
            `UPDATE services SET
             name = COALESCE($1, name),
             description = COALESCE($2, description),
             icon = COALESCE($3, icon),
             starting_price = COALESCE($4, starting_price),
             features = COALESCE($5, features),
             is_active = COALESCE($6, is_active),
             display_order = COALESCE($7, display_order),
             updated_at = CURRENT_TIMESTAMP
             WHERE id = $8
             RETURNING *`,
            [name, description, icon, starting_price, features, is_active, display_order, req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Service not found'
            });
        }

        await logAction(req.session.adminId, 'UPDATE_SERVICE', { id: req.params.id }, req);

        res.json({
            success: true,
            message: 'Service updated successfully',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Error updating service:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update service'
        });
    }
});

/**
 * DELETE /api/services/:id
 * Delete service (admin only)
 */
router.delete('/:id', isAuthenticated, async (req, res) => {
    try {
        const result = await query(
            'DELETE FROM services WHERE id = $1 RETURNING id, name',
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Service not found'
            });
        }

        await logAction(req.session.adminId, 'DELETE_SERVICE', result.rows[0], req);

        res.json({
            success: true,
            message: 'Service deleted successfully'
        });

    } catch (error) {
        console.error('Error deleting service:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete service'
        });
    }
});

module.exports = router;
