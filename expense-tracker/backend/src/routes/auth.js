const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/database');
const logger = require('../logger');
const { ApiError } = require('../middleware/errorHandler');
const {
  generateAccessToken,
  generateRefreshToken,
  authenticateToken
} = require('../middleware/auth');

const router = express.Router();

/**
 * POST /api/auth/signup
 * Register a new user
 */
router.post('/signup', async (req, res, next) => {
  try {
    const { email, password, confirmPassword } = req.body;

    // Validation
    if (!email || !password) {
      return next(new ApiError(400, 'Email and password required', 'MISSING_FIELDS'));
    }

    if (password !== confirmPassword) {
      return next(new ApiError(400, 'Passwords do not match', 'PASSWORD_MISMATCH'));
    }

    if (password.length < 8) {
      return next(new ApiError(400, 'Password must be at least 8 characters', 'WEAK_PASSWORD'));
    }

    // Check if user exists
    const userExists = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (userExists.rows.length > 0) {
      return next(new ApiError(409, 'Email already registered', 'EMAIL_EXISTS'));
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const result = await pool.query(
      'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email, created_at',
      [email, hashedPassword]
    );

    const user = result.rows[0];
    logger.info('User registered', { userId: user.id, email });

    // Generate tokens
    const accessToken = generateAccessToken(user.id, user.email);
    const refreshToken = generateRefreshToken(user.id, user.email);

    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: user.id,
        email: user.email
      },
      tokens: {
        accessToken,
        refreshToken
      }
    });
  } catch (err) {
    logger.error('Signup error', { error: err.message, email: req.body.email });
    next(new ApiError(500, 'Signup failed', 'SIGNUP_ERROR'));
  }
});

/**
 * POST /api/auth/login
 * Authenticate user and return JWT
 */
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new ApiError(400, 'Email and password required', 'MISSING_FIELDS'));
    }

    // Find user
    const userResult = await pool.query('SELECT id, email, password_hash FROM users WHERE email = $1', [email]);

    if (userResult.rows.length === 0) {
      logger.warn('Login attempt with non-existent email', { email });
      return next(new ApiError(401, 'Invalid email or password', 'INVALID_CREDENTIALS'));
    }

    const user = userResult.rows[0];

    // Verify password
    const passwordValid = await bcrypt.compare(password, user.password_hash);

    if (!passwordValid) {
      logger.warn('Failed login attempt', { email, userId: user.id });
      return next(new ApiError(401, 'Invalid email or password', 'INVALID_CREDENTIALS'));
    }

    logger.info('User logged in', { userId: user.id, email });

    // Generate tokens
    const accessToken = generateAccessToken(user.id, user.email);
    const refreshToken = generateRefreshToken(user.id, user.email);

    res.json({
      message: 'Logged in successfully',
      user: {
        id: user.id,
        email: user.email
      },
      tokens: {
        accessToken,
        refreshToken
      }
    });
  } catch (err) {
    logger.error('Login error', { error: err.message, email: req.body.email });
    next(new ApiError(500, 'Login failed', 'LOGIN_ERROR'));
  }
});

/**
 * POST /api/auth/refresh
 * Refresh access token using refresh token
 */
router.post('/refresh', async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return next(new ApiError(400, 'Refresh token required', 'MISSING_TOKEN'));
    }

    // Verify refresh token
    const jwt = require('jsonwebtoken');
    let decoded;

    try {
      decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch (err) {
      return next(new ApiError(401, 'Invalid refresh token', 'INVALID_TOKEN'));
    }

    // Generate new access token
    const accessToken = generateAccessToken(decoded.id, decoded.email);

    res.json({
      accessToken
    });
  } catch (err) {
    logger.error('Refresh token error', { error: err.message });
    next(new ApiError(500, 'Token refresh failed', 'REFRESH_ERROR'));
  }
});

/**
 * GET /api/auth/me
 * Get current user info (protected route)
 */
router.get('/me', authenticateToken, async (req, res, next) => {
  try {
    const result = await pool.query('SELECT id, email, created_at FROM users WHERE id = $1', [req.user.id]);

    if (result.rows.length === 0) {
      return next(new ApiError(404, 'User not found', 'USER_NOT_FOUND'));
    }

    res.json({
      user: result.rows[0]
    });
  } catch (err) {
    logger.error('Get user error', { error: err.message, userId: req.user.id });
    next(new ApiError(500, 'Failed to fetch user', 'FETCH_ERROR'));
  }
});

module.exports = router;
