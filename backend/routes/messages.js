/**
 * Messages Routes
 * Boundless Moments Photography Portfolio
 */

const express = require('express');
const router = express.Router();
const { query } = require('../config/database');
const { isAuthenticated, logAction } = require('../middleware/auth');

/**
 * GET /api/messages
 * Get all messages (admin only)
 */
router.get('/', isAuthenticated, async (req, res) => {
    try {
        const { status, starred, limit, offset } = req.query;
        
        let sql = 'SELECT * FROM messages WHERE 1=1';
        const params = [];
        let paramCount = 0;

        if (status) {
            paramCount++;
            sql += ` AND status = $${paramCount}`;
            params.push(status);
        }

        if (starred === 'true') {
            sql += ' AND is_starred = TRUE';
        }

        sql += ' ORDER BY created_at DESC';

        if (limit) {
            paramCount++;
            sql += ` LIMIT $${paramCount}`;
            params.push(parseInt(limit));
        }

        if (offset) {
            paramCount++;
            sql += ` OFFSET $${paramCount}`;
            params.push(parseInt(offset));
        }

        const result = await query(sql, params);

        // Get counts
        const countsResult = await query(`
            SELECT 
                COUNT(*) as total,
                COUNT(*) FILTER (WHERE status = 'unread') as unread,
                COUNT(*) FILTER (WHERE status = 'read') as read,
                COUNT(*) FILTER (WHERE is_starred = TRUE) as starred
            FROM messages
        `);

        res.json({
            success: true,
            data: result.rows,
            counts: countsResult.rows[0]
        });

    } catch (error) {
        console.error('Error fetching messages:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch messages'
        });
    }
});

/**
 * GET /api/messages/:id
 * Get single message (admin only)
 */
router.get('/:id', isAuthenticated, async (req, res) => {
    try {
        // Mark as read when viewing
        const result = await query(
            `UPDATE messages 
             SET status = 'read' 
             WHERE id = $1 
             RETURNING *`,
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Message not found'
            });
        }

        res.json({
            success: true,
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Error fetching message:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch message'
        });
    }
});

/**
 * POST /api/messages
 * Submit new contact message (public)
 */
router.post('/', async (req, res) => {
    try {
        const {
            sender_name, sender_email, sender_phone,
            service_type, preferred_date, subject, message
        } = req.body;

        // Validation
        if (!sender_name || !sender_email || !message) {
            return res.status(400).json({
                success: false,
                message: 'Name, email, and message are required'
            });
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(sender_email)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid email address'
            });
        }

        const result = await query(
            `INSERT INTO messages 
             (sender_name, sender_email, sender_phone, service_type, preferred_date, subject, message)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING id`,
            [sender_name, sender_email, sender_phone, service_type, preferred_date, subject, message]
        );

        res.status(201).json({
            success: true,
            message: 'Thank you for your message! We will get back to you soon.',
            id: result.rows[0].id
        });

    } catch (error) {
        console.error('Error submitting message:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to submit message. Please try again.'
        });
    }
});

/**
 * PATCH /api/messages/:id/status
 * Update message status (admin only)
 */
router.patch('/:id/status', isAuthenticated, async (req, res) => {
    try {
        const { status } = req.body;
        const validStatuses = ['unread', 'read', 'replied', 'archived'];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status'
            });
        }

        const updateData = { status };
        if (status === 'replied') {
            updateData.replied_at = 'CURRENT_TIMESTAMP';
        }

        const result = await query(
            `UPDATE messages 
             SET status = $1, replied_at = ${status === 'replied' ? 'CURRENT_TIMESTAMP' : 'replied_at'}
             WHERE id = $2 
             RETURNING *`,
            [status, req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Message not found'
            });
        }

        await logAction(req.session.adminId, 'UPDATE_MESSAGE_STATUS', { id: req.params.id, status }, req);

        res.json({
            success: true,
            message: 'Message status updated',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Error updating message status:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update message status'
        });
    }
});

/**
 * PATCH /api/messages/:id/star
 * Toggle star status (admin only)
 */
router.patch('/:id/star', isAuthenticated, async (req, res) => {
    try {
        const result = await query(
            `UPDATE messages 
             SET is_starred = NOT is_starred 
             WHERE id = $1 
             RETURNING id, is_starred`,
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Message not found'
            });
        }

        res.json({
            success: true,
            message: result.rows[0].is_starred ? 'Message starred' : 'Message unstarred',
            is_starred: result.rows[0].is_starred
        });

    } catch (error) {
        console.error('Error toggling star:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update message'
        });
    }
});

/**
 * PUT /api/messages/:id/notes
 * Update admin notes (admin only)
 */
router.put('/:id/notes', isAuthenticated, async (req, res) => {
    try {
        const { admin_notes } = req.body;

        const result = await query(
            `UPDATE messages 
             SET admin_notes = $1 
             WHERE id = $2 
             RETURNING *`,
            [admin_notes, req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Message not found'
            });
        }

        res.json({
            success: true,
            message: 'Notes updated',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Error updating notes:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update notes'
        });
    }
});

/**
 * DELETE /api/messages/:id
 * Delete message (admin only)
 */
router.delete('/:id', isAuthenticated, async (req, res) => {
    try {
        const result = await query(
            'DELETE FROM messages WHERE id = $1 RETURNING id, sender_name, subject',
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Message not found'
            });
        }

        await logAction(req.session.adminId, 'DELETE_MESSAGE', result.rows[0], req);

        res.json({
            success: true,
            message: 'Message deleted successfully'
        });

    } catch (error) {
        console.error('Error deleting message:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete message'
        });
    }
});

module.exports = router;
