const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db.js');

// Sets up secret key used to sign and verify JSON web tokens (jwt) for authentication
const secret = process.env.JWT_SECRET;
if (!secret) {
    throw new Error("FATAL ERROR : JWT_SECRET environment key is missing");
}
const JWT_SECRET = secret;


/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - password
 *             properties:
 *               username:
 *                 type: string
 *                 example: footyfan99
 *               password:
 *                 type: string
 *                 example: secret123
 *     responses:
 *       201:
 *         description: User registered successfully
 *       400:
 *         description: Validation error or user already exists
 *       500:
 *         description: Internal Server Error
 */
router.post('/register', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ error: "Username and password are both required" });
        }

        // See if user already exists before registering
        const check = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
        if (check.rows.length > 0) {
            return res.status(400).json({ error: `User with username ${username} already exists` });
        }

        // Hash password with bcrypt of 10 salt rounds
        const saltRound = 10;
        const hash = await bcrypt.hash(password, saltRound);

        // Insert new user into database (check if your DB column is password_hash or passwordhash)
        const userNew = await pool.query(
            'INSERT INTO users (username, password_hash) VALUES ($1, $2) RETURNING id, username, role, created_at',
            [username, hash]
        );

        return res.status(201).json(userNew.rows[0]);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});


/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Log in a user and return a JWT token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - password
 *             properties:
 *               username:
 *                 type: string
 *                 example: footyfan99
 *               password:
 *                 type: string
 *                 example: secret123
 *     responses:
 *       200:
 *         description: Successful login with JWT token
 *       400:
 *         description: Missing credentials or incorrect password
 *       401:
 *         description: Invalid credentials or user does not exist
 *       500:
 *         description: Internal Server Error
 */
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ error: "Enter complete credentials" });
        }

        // Check user on PostgreSQL
        const check = await pool.query("SELECT * FROM users WHERE username = $1", [username]);
        if (check.rows.length == 0) {
            return res.status(401).json({ error: "Invalid credentials or user does not exist" });
        }

        // Store the user
        const user = check.rows[0];

        const checkPassword = await bcrypt.compare(password, user.password_hash);
        if (!checkPassword) {
            return res.status(400).json({ error: "Password is incorrect" });
        }

        const token = jwt.sign(
            {
                id: user.id,
                username: user.username,
                role: user.role
            },
            JWT_SECRET,
            {
                expiresIn: '24h'
            }
        );

        return res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                username: user.username,
                role: user.role
            }
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: "Internal Server Error" });
    }
});

module.exports = router;