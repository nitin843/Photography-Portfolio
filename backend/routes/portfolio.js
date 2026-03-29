/**
 * Portfolio Routes
 * Boundless Moments Photography Portfolio
 */

const express = require('express');
const router = express.Router();
const { query } = require('../config/database');
const { isAuthenticated, logAction } = require('../middleware/auth');
const pool = require('../config/database');
// const { Client } = require('pg');
const {PortfolioController} = require('../controllers/portfolio.controller')
// const con = new Client({
//     host: 'localhost',
//     user: 'postgres',
//     port: 5432,
//     password: 'Nitin0817',
//     database: 'Photographyportfolio'
// })

// con.connect(()=>console.log("connected to postgresql successfully "))


/**
 * GET /api/portfolio
 * Get all portfolio items (public)
 */
router.get('/', PortfolioController.getPortfolio);

/**
 * GET /api/portfolio/:id
 * Get single portfolio item
 */
router.get('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const result = "SELECT * FROM portfolio_items WHERE id=$1";
        let data;
        pool.query(result, [id], (err, result) => {
            if (err) {
                res.send("error while fetchin single data ")
            } else {
                data = result.rows;
                res.send(result.rows);
            }
        })

        // if (result.rows.length === 0) {
        //     return res.status(404).json({
        //         success: false,
        //         message: 'Portfolio item not found'
        //     });
        // }

        res.json({
            success: true,
            data: data
        });

    } catch (error) {
        console.error('Error fetching portfolio item:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch portfolio item'
        });
    }
});

/**
 * POST /api/portfolio
 * Create new portfolio item (admin only)
 */
router.post('/', async (req, res) => {
    console.log("req body portfolio ", req.body)
    try {
        const {
            title, description, date, category, image_url,
            thumbnail_url
        } = req.body;

        console.log("title, description, date, category, image_url, thumbnail_url: ", title,)

        if (!title || !category || !image_url) {
            return res.status(400).json({
                success: false,
                message: 'Title, category, and image URL are required'
            });
        }
        // {
        //   "title": "Nitin",
        //   "category": "Graphics",
        //   "date":"2026/01/20",
        //   "description": "this is graphics",
        //   "image_url": "https://th.bing.com/th/id/OIP.USau_fUAKBO5LJJdRlSWjQHaE7?w=229&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3",
        //   "thumbnail_url": "https://th.bing.com/th/id/OIP.USau_fUAKBO5LJJdRlSWjQHaE7?w=229&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3"
        // }

        const result = `INSERT INTO portfolio_items(title, category, date, description, image_url, thumbnail_url)VALUES($1, $2, $3, $4, $5, $6)`;
        console.log("result rows ", result)
        // [title, description, category, image_url, thumbnail_url, client_name, project_date, location, is_featured || false, display_order || 0]
        // )

        // await logAction(req.session.adminId, 'CREATE_PORTFOLIO', { id: result.rows[0].id, title }, req);

        pool.query(result, [title, category, date, description, image_url, thumbnail_url], (err, result) => {
            if (err) {
                res.send("Error while creating portfolio ");
            } else {
                res.send("Portfolio created successfully ")
            }
        });

        res.status(201).json({
            success: true,
            message: 'Portfolio item created successfully',
            // data: result.rows
        });

    } catch (error) {
        console.error('Error creating portfolio item:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create portfolio item'
        });
    }
});

/**
 * PUT /api/portfolio/:id
 * Update portfolio item (admin only)
 */

router.put('/:id', PortfolioController.updatePortfolio);

/**
 * DELETE /api/portfolio/:id
 * Delete portfolio item (admin only)
 */
router.delete('/:id', PortfolioController.deletePortfolio);

/**
 * GET /api/portfolio/categories/list
 * Get all unique categories
 */
router.get('/categories/list', async (req, res) => {
    try {
        const result = await query(
            'SELECT DISTINCT category FROM portfolio_items WHERE is_active = TRUE ORDER BY category'
        );

        res.json({
            success: true,
            data: result.rows.map(r => r.category)
        });

    } catch (error) {
        console.error('Error fetching categories:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch categories'
        });
    }
});

module.exports = router;
