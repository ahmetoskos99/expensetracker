const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { ApiError } = require('../middleware/errorHandler');
const logger = require('../logger');
const pool = require('../config/database');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

/**
 * GET /api/transactions
 * Get all transactions for the user with optional filtering
 */
router.get('/', async (req, res, next) => {
  try {
    const { category, startDate, endDate, limit = 50, offset = 0 } = req.query;

    let query = 'SELECT * FROM transactions WHERE user_id = $1';
    const params = [req.user.id];
    let paramCount = 1;

    // Add category filter
    if (category) {
      paramCount++;
      query += ` AND category = $${paramCount}`;
      params.push(category);
    }

    // Add date range filter
    if (startDate) {
      paramCount++;
      query += ` AND transaction_date >= $${paramCount}`;
      params.push(startDate);
    }

    if (endDate) {
      paramCount++;
      query += ` AND transaction_date <= $${paramCount}`;
      params.push(endDate);
    }

    // Order by date descending
    query += ' ORDER BY transaction_date DESC';

    // Add pagination
    query += ` LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
    params.push(limit, offset);

    const result = await pool.query(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) FROM transactions WHERE user_id = $1';
    const countParams = [req.user.id];

    if (category) {
      countQuery += ` AND category = $2`;
      countParams.push(category);
    }

    const countResult = await pool.query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].count);

    logger.info('Transactions fetched', {
      userId: req.user.id,
      count: result.rows.length,
      total
    });

    res.json({
      transactions: result.rows,
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    logger.error('Failed to fetch transactions', { error: err.message, userId: req.user.id });
    next(new ApiError(500, 'Failed to fetch transactions', 'FETCH_ERROR'));
  }
});

/**
 * GET /api/transactions/:id
 * Get a single transaction
 */
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'SELECT * FROM transactions WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return next(new ApiError(404, 'Transaction not found', 'NOT_FOUND'));
    }

    res.json({
      transaction: result.rows[0]
    });
  } catch (err) {
    logger.error('Failed to fetch transaction', { error: err.message, transactionId: req.params.id });
    next(new ApiError(500, 'Failed to fetch transaction', 'FETCH_ERROR'));
  }
});

/**
 * PUT /api/transactions/:id
 * Update transaction category
 */
router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { category } = req.body;

    if (!category) {
      return next(new ApiError(400, 'Category required', 'MISSING_CATEGORY'));
    }

    const result = await pool.query(
      `UPDATE transactions SET category = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2 AND user_id = $3
       RETURNING id, category, updated_at`,
      [category, id, req.user.id]
    );

    if (result.rows.length === 0) {
      return next(new ApiError(404, 'Transaction not found', 'NOT_FOUND'));
    }

    logger.info('Transaction updated', {
      userId: req.user.id,
      transactionId: id,
      newCategory: category
    });

    res.json({
      transaction: result.rows[0]
    });
  } catch (err) {
    logger.error('Failed to update transaction', { error: err.message, transactionId: req.params.id });
    next(new ApiError(500, 'Failed to update transaction', 'UPDATE_ERROR'));
  }
});

/**
 * GET /api/transactions/summary/dashboard
 * Get summary data for dashboard
 */
router.get('/summary/dashboard', async (req, res, next) => {
  try {
    // Get current month
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];

    // Total balance (sum of all income minus expenses)
    const balanceResult = await pool.query(
      `SELECT
        SUM(CASE WHEN amount > 0 THEN amount ELSE 0 END) as total_income,
        SUM(CASE WHEN amount < 0 THEN ABS(amount) ELSE 0 END) as total_expenses
       FROM transactions WHERE user_id = $1`,
      [req.user.id]
    );

    const balance = balanceResult.rows[0];

    // Summary by category for current month
    const categoryResult = await pool.query(
      `SELECT category, COUNT(*) as count, SUM(ABS(amount)) as total
       FROM transactions
       WHERE user_id = $1 AND transaction_date BETWEEN $2 AND $3
       GROUP BY category
       ORDER BY total DESC`,
      [req.user.id, startOfMonth, endOfMonth]
    );

    // Recent transactions
    const recentResult = await pool.query(
      `SELECT id, description, amount, category, transaction_date, merchant
       FROM transactions
       WHERE user_id = $1
       ORDER BY transaction_date DESC
       LIMIT 10`,
      [req.user.id]
    );

    const totalBalance = (balance.total_income || 0) - (balance.total_expenses || 0);

    logger.info('Dashboard summary fetched', { userId: req.user.id });

    res.json({
      summary: {
        totalBalance,
        totalIncome: balance.total_income || 0,
        totalExpenses: balance.total_expenses || 0,
        byCategory: categoryResult.rows,
        recentTransactions: recentResult.rows
      }
    });
  } catch (err) {
    logger.error('Failed to fetch dashboard summary', { error: err.message, userId: req.user.id });
    next(new ApiError(500, 'Failed to fetch summary', 'SUMMARY_ERROR'));
  }
});

module.exports = router;
