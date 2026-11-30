const express = require('express');
const router = express.Router();
const pool = require('../db.js');

/**
 * @swagger
 * /api/favourites:
 *   get:
 *     summary: Retrieve all user favourites
 *     tags: [Favourites]
 *     responses:
 *       200:
 *         description: List of all user favourites ordered by newest first
 *       500:
 *         description: Internal Server Error
 */
router.get('/', async(req,res) =>
{
    try{

        const result = await pool.query('SELECT * FROM user_favs ORDER BY created_at DESC');
        return res.json(result.rows);

    }
    catch(err)
    {
        console.error(err);
        return res.status(500).json({error : 'Internal Server Error'});

    }
});

/**
 * @swagger
 * /api/favourites:
 *   post:
 *     summary: Add a new favourite item for a user
 *     tags: [Favourites]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - user_id
 *               - entity_type
 *               - entity_id
 *             properties:
 *               user_id:
 *                 type: string
 *                 example: "123e4567-e89b-12d3-a456-426614174000"
 *               entity_type:
 *                 type: string
 *                 example: "team"
 *               entity_id:
 *                 type: string
 *                 example: "c8663e97-c34c-4243-bd11-08bd59a3c830"
 *     responses:
 *       201:
 *         description: Favourite created successfully
 *       400:
 *         description: Missing request body or required fields (user_id, entity_id, entity_type)
 *       500:
 *         description: Internal Server Error
 */
router.post('/' ,async (req,res) => 
{
    try{
        console.log('Incoming Request Body:', req.body); // <-- ADD THIS LOG
        if (!req.body) 
        {
        return res.status(400).json({ error: 'Request body is missing' });
        }
        const {user_id,entity_type,entity_id} = req.body;
        if (!user_id || !entity_type || !entity_id)
        {
            return res.status(400).json({error : 'user_id,entity_id,entity_type all required'});
        }

        const result = await pool.query('INSERT INTO user_favs (user_id,entity_type,entity_id) VALUES ($1,$2,$3)', [user_id,entity_type,entity_id]);

        return res.status(201).json(result.rows[0]);
    }
    catch(err)
    {
        console.error(err);
        return res.status(500).json({error: 'Internal Server Error'});

    }
});

module.exports = router;