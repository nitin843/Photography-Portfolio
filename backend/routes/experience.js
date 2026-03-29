const express = require('express')
const { query, pool } = require('../config/database');
const router = express.Router();

router.route('/').post(async (req, res) => {
    try {
        const {
            title, description, time_range
        } = req.body;

        // console.log("title, description image : ", title, description, image)

        console.log("req body ", req.body)

        if (!title || !description || !time_range) {
            return res.status(400).json({
                success: false,
                message: 'Title, description, and time range are required'
            });
        }

        const result = `INSERT INTO experience(title, description, time_range)VALUES($1, $2, $3)`;
        console.log("result rows ", result)
        // [title, description, category, image_url, thumbnail_url, client_name, project_date, location, is_featured || false, display_order || 0]
        // )

        // await logAction(req.session.adminId, 'CREATE_PORTFOLIO', { id: result.rows[0].id, title }, req);

        // pool.query(result, [title, description, image], (err, result) => {
        //     if (err) {
        //         res.send("Error while creating portfolio ");
        //     } else {
        //         res.send("Portfolio created successfully ")
        //     }
        // });

        // const result = await query(result, [title, description, image]);
        await query(result, [title, description, time_range]);

        res.status(200).json({
            success: true,
            "message": "Experience added successfully",
        })
    } catch (error) {
        console.log("error occured while adding experience ", error.message)
        res.status(500).json({
            success: false,
            message: "Failed to add experience",
            error: error.message
        });
    }
})

router.route('/').get(async (req, res) => {
    try {
        // const { category, sort, limit, offset } = req.query;

        let sql = 'SELECT * FROM experience';
        const params = [];
        let paramCount = 0;

        // if (category && category !== 'all') {
        //     paramCount++;
        //     sql += ` AND category = $${paramCount}`;
        //     params.push(category);
        // }

        const result = await query(sql, params);

        console.log("result experience ", result.rows)

        res.json({
            success: true,
            data: result.rows,
            count: result.rowCount
        });
    } catch (error) {
        console.error('Error fetching experience:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch experience',
            error: error.message
        });
    }
});

module.exports = router;