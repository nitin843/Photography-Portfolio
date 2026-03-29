/**
 * Testimonials Routes
 * Boundless Moments Photography Portfolio
 */

const express = require('express');
const router = express.Router();
const { query } = require('../config/database');
const { isAuthenticated, logAction } = require('../middleware/auth');

/**
 * GET /api/testimonials
 * Get all testimonials (public)
 */
router.get('/', async (req, res) => {
    try {
        const { featured, limit } = req.query;
        
        let sql = 'SELECT * FROM testimonials WHERE is_active = TRUE';
        const params = [];
        let paramCount = 0;

        if (featured === 'true') {
            sql += ' AND is_featured = TRUE';
        }

        sql += ' ORDER BY display_order ASC, created_at DESC';

        if (limit) {
            paramCount++;
            sql += ` LIMIT $${paramCount}`;
            params.push(parseInt(limit));
        }

        const result = await query(sql, params);

        res.json({
            success: true,
            data: result.rows
        });

    } catch (error) {
        console.error('Error fetching testimonials:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch testimonials'
        });
    }
});

/**
 * GET /api/testimonials/:id
 * Get single testimonial
 */
router.get('/:id', async (req, res) => {
    try {
        const result = await query(
            'SELECT * FROM testimonials WHERE id = $1',
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Testimonial not found'
            });
        }

        res.json({
            success: true,
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Error fetching testimonial:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch testimonial'
        });
    }
});

/**
 * POST /api/testimonials
 * Create new testimonial (admin only)
 */
router.post('/', isAuthenticated, async (req, res) => {
    try {
        const {
            client_name, client_title, client_image,
            testimonial_text, rating, service_type,
            is_featured, display_order
        } = req.body;

        if (!client_name || !testimonial_text) {
            return res.status(400).json({
                success: false,
                message: 'Client name and testimonial text are required'
            });
        }

        const result = await query(
            `INSERT INTO testimonials 
             (client_name, client_title, client_image, testimonial_text, rating, service_type, is_featured, display_order)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             RETURNING *`,
            [client_name, client_title, client_image, testimonial_text, rating || 5, service_type, is_featured || false, display_order || 0]
        );

        await logAction(req.session.adminId, 'CREATE_TESTIMONIAL', { id: result.rows[0].id, client_name }, req);

        res.status(201).json({
            success: true,
            message: 'Testimonial created successfully',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Error creating testimonial:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create testimonial'
        });
    }
});

/**
 * PUT /api/testimonials/:id
 * Update testimonial (admin only)
 */
router.put('/:id', isAuthenticated, async (req, res) => {
    try {
        const {
            client_name, client_title, client_image,
            testimonial_text, rating, service_type,
            is_featured, is_active, display_order
        } = req.body;

        const result = await query(
            `UPDATE testimonials SET
             client_name = COALESCE($1, client_name),
             client_title = COALESCE($2, client_title),
             client_image = COALESCE($3, client_image),
             testimonial_text = COALESCE($4, testimonial_text),
             rating = COALESCE($5, rating),
             service_type = COALESCE($6, service_type),
             is_featured = COALESCE($7, is_featured),
             is_active = COALESCE($8, is_active),
             display_order = COALESCE($9, display_order)
             WHERE id = $10
             RETURNING *`,
            [client_name, client_title, client_image, testimonial_text, rating, service_type, is_featured, is_active, display_order, req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Testimonial not found'
            });
        }

        await logAction(req.session.adminId, 'UPDATE_TESTIMONIAL', { id: req.params.id }, req);

        res.json({
            success: true,
            message: 'Testimonial updated successfully',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Error updating testimonial:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update testimonial'
        });
    }
});

/**
 * DELETE /api/testimonials/:id
 * Delete testimonial (admin only)
 */
router.delete('/:id', isAuthenticated, async (req, res) => {
    try {
        const result = await query(
            'DELETE FROM testimonials WHERE id = $1 RETURNING id, client_name',
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Testimonial not found'
            });
        }

        await logAction(req.session.adminId, 'DELETE_TESTIMONIAL', result.rows[0], req);

        res.json({
            success: true,
            message: 'Testimonial deleted successfully'
        });

    } catch (error) {
        console.error('Error deleting testimonial:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete testimonial'
        });
    }
});

module.exports = router;
