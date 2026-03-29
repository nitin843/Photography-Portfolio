/**
 * Gallery Routes
 * Boundless Moments Photography Portfolio
 */

const express = require('express');
const router = express.Router();
const { query } = require('../config/database');
const { isAuthenticated, logAction } = require('../middleware/auth');

/**
 * GET /api/gallery
 * Get all gallery images (public)
 */
router.get('/', async (req, res) => {
    try {
        const { category, sort, limit, offset } = req.query;

        let sql = 'SELECT * FROM gallery_images';
        const params = [];
        let paramCount = 0;

        if (category && category !== 'all') {
            paramCount++;
            sql += ` AND category = $${paramCount}`;
            params.push(category);
        }

        // Sorting
        // switch (sort) {
        //     case 'oldest':
        //         sql += ' ORDER BY uploaded_at ASC';
        //         break;
        //     case 'popular':
        //         sql += ' ORDER BY views_count DESC, likes_count DESC';
        //         break;
        //     default: // latest
        //         sql += ' ORDER BY uploaded_at DESC';
        // }

        // if (limit) {
        //     paramCount++;
        //     sql += ` LIMIT $${paramCount}`;
        //     params.push(parseInt(limit));
        // }

        // if (offset) {
        //     paramCount++;
        //     sql += ` OFFSET $${paramCount}`;
        //     params.push(parseInt(offset));
        // }

        const result = await query(sql, params);

        res.json({
            success: true,
            data: result.rows,
            count: result.rowCount
        });

    } catch (error) {
        console.error('Error fetching gallery:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch gallery images',
            error: error.message
        });
    }
});

/**
 * GET /api/gallery/:id
 * Get single gallery image
 */
router.get('/:id', async (req, res) => {
    try {
        // Increment view count
        const result = await query(
            `UPDATE gallery_images 
             SET views_count = views_count + 1 
             WHERE id = $1 
             RETURNING *`,
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Image not found'
            });
        }

        res.json({
            success: true,
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Error fetching gallery image:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch gallery image'
        });
    }
});

/**
 * POST /api/gallery
 * Add new gallery image (admin only)
 */
router.post('/', isAuthenticated, async (req, res) => {
    try {
        const {
            title, description, category, image_url,
            thumbnail_url, alt_text, tags, display_order
        } = req.body;

        if (!image_url) {
            return res.status(400).json({
                success: false,
                message: 'Image URL is required'
            });
        }

        const result = await query(
            `INSERT INTO gallery_images 
             (title, description, category, image_url, thumbnail_url, alt_text, tags, display_order)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             RETURNING *`,
            [title, description, category, image_url, thumbnail_url, alt_text, tags || [], display_order || 0]
        );

        await logAction(req.session.adminId, 'CREATE_GALLERY', { id: result.rows[0].id, title }, req);

        res.status(201).json({
            success: true,
            message: 'Gallery image added successfully',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Error adding gallery image:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to add gallery image'
        });
    }
});

/**
 * PUT /api/gallery/:id
 * Update gallery image (admin only)
 */
router.put('/:id', isAuthenticated, async (req, res) => {
    try {
        const { id } = req.params;
        const {
            title, description, category, image_url,
            thumbnail_url, alt_text, tags, is_active, display_order
        } = req.body;

        const result = await query(
            `UPDATE gallery_images SET
             title = COALESCE($1, title),
             description = COALESCE($2, description),
             category = COALESCE($3, category),
             image_url = COALESCE($4, image_url),
             thumbnail_url = COALESCE($5, thumbnail_url),
             alt_text = COALESCE($6, alt_text),
             tags = COALESCE($7, tags),
             is_active = COALESCE($8, is_active),
             display_order = COALESCE($9, display_order)
             WHERE id = $10
             RETURNING *`,
            [title, description, category, image_url, thumbnail_url, alt_text, tags, is_active, display_order, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Gallery image not found'
            });
        }

        await logAction(req.session.adminId, 'UPDATE_GALLERY', { id }, req);

        res.json({
            success: true,
            message: 'Gallery image updated successfully',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Error updating gallery image:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update gallery image'
        });
    }
});

/**
 * DELETE /api/gallery/:id
 * Delete gallery image (admin only)
 */
router.delete('/:id', isAuthenticated, async (req, res) => {
    try {
        const result = await query(
            'DELETE FROM gallery_images WHERE id = $1 RETURNING id, title',
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Gallery image not found'
            });
        }

        await logAction(req.session.adminId, 'DELETE_GALLERY', result.rows[0], req);

        res.json({
            success: true,
            message: 'Gallery image deleted successfully'
        });

    } catch (error) {
        console.error('Error deleting gallery image:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete gallery image'
        });
    }
});

/**
 * POST /api/gallery/:id/like
 * Like a gallery image
 */
router.post('/:id/like', async (req, res) => {
    try {
        const result = await query(
            `UPDATE gallery_images 
             SET likes_count = likes_count + 1 
             WHERE id = $1 
             RETURNING likes_count`,
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Image not found'
            });
        }

        res.json({
            success: true,
            likes: result.rows[0].likes_count
        });

    } catch (error) {
        console.error('Error liking image:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to like image'
        });
    }
});

module.exports = router;
