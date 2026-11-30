const express = require('express');
const router = express.Router();
const pool = require('../db.js');
const redisClient = require('../config/redis');


/**
 * @swagger
 * /api/teams:
 *   get:
 *     summary: Retrieve all Premier League teams
 *     tags: [Teams]
 *     responses:
 *       200:
 *         description: List of all teams sorted alphabetically (served from Redis cache when available)
 *       500:
 *         description: Internal server error
 */
router.get('/',async (req,res) =>{
    try{
        const cacheKey = 'teams:all';
        const cachedTeams = await redisClient.get(cacheKey);

        //check RAM for teams 
        if(cachedTeams)
        {
            console.log('Cache Hit for all teams');
            return res.status(200).json(JSON.parse(cachedTeams));
        }

        //Cache failed so manually query POSTGRESQL
        console.log('Cache is missed therefore querying POSTGRESQL');

        const result = await pool.query('SELECT * FROM teams ORDER BY name ASC');

        //save entire teams array to Redis for 1 hour
        const teams = result.rows;
        await redisClient.setEx(cacheKey , 3600, JSON.stringify(teams));

        return res.status(200).json((teams));
    }
    catch(err)
    {
        console.error('Error fetching all teams:' , err.message);
        return res.status(500).json({error: 'Internal server error'});
    }
});


/**
 * @swagger
 * /api/teams/{id}:
 *   get:
 *     summary: Retrieve a single Premier League team by ID
 *     tags: [Teams]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         example: c8663e97-c34c-4243-bd11-08bd59a3c830
 *         description: UUID of the team
 *     responses:
 *       200:
 *         description: Team details (served from Redis cache when available)
 *       404:
 *         description: Team not found
 *       500:
 *         description: Internal server error
 */
router.get('/:id',async (req,res) => 
{
    try{
        //destructures id out of the URL into its own id variable
        const {id} = req.params;
        const cacheKey = `team:${id}`;
        const cachedTeam = await redisClient.get(cacheKey);

        if (cachedTeam) //checks REDIS /RAM first
        {
            console.log('Cache is hit');
            return res.status(200).json(JSON.parse(cachedTeam));
        }

        console.log('Cache is missed therefore querying POSTGRESQL');

        const result = await pool.query('SELECT * FROM teams WHERE id = $1', [id]);

        if (result.rows.length == 0)
        {
            return res.status(404).json({error : 'Team is not found'});

        }

        const team = result.rows[0];
        //storing into Redis with one hour TTL

        await redisClient.setEx(cacheKey,3600,JSON.stringify(team));
        return res.status(200).json(team);
    }
    catch(err)
    {
        console.error(err);
        return res.status(500).json({error: 'Internal Server ERROR'});
    }
});

module.exports = router;