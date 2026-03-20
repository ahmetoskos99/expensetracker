const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { ApiError } = require('../middleware/errorHandler');
const logger = require('../logger');
const pool = require('../config/database');
const plaidService = require('../services/plaidService');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

/**
 * GET /api/accounts
 * Get all connected bank accounts for user
 */
router.get('/', async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, institution_name, account_number_masked, account_type, last_synced_at, created_at
       FROM plaid_accounts
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.user.id]
    );

    logger.info('Accounts fetched', { userId: req.user.id, count: result.rows.length });

    res.json({
      accounts: result.rows
    });
  } catch (err) {
    logger.error('Failed to fetch accounts', { error: err.message, userId: req.user.id });
    next(new ApiError(500, 'Failed to fetch accounts', 'FETCH_ERROR'));
  }
});

/**
 * GET /api/accounts/:id
 * Get details of a specific account
 */
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT id, institution_name, account_number_masked, account_type, last_synced_at, created_at
       FROM plaid_accounts
       WHERE id = $1 AND user_id = $2`,
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return next(new ApiError(404, 'Account not found', 'NOT_FOUND'));
    }

    // Get transaction count for this account
    const txnCount = await pool.query(
      'SELECT COUNT(*) FROM transactions WHERE plaid_account_id = $1',
      [id]
    );

    const account = result.rows[0];
    account.transactionCount = parseInt(txnCount.rows[0].count);

    res.json({
      account
    });
  } catch (err) {
    logger.error('Failed to fetch account', { error: err.message, accountId: req.params.id });
    next(new ApiError(500, 'Failed to fetch account', 'FETCH_ERROR'));
  }
});

/**
 * DELETE /api/accounts/:id
 * Disconnect a bank account
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if account belongs to user
    const checkResult = await pool.query(
      'SELECT id FROM plaid_accounts WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );

    if (checkResult.rows.length === 0) {
      return next(new ApiError(404, 'Account not found', 'NOT_FOUND'));
    }

    // Delete the account (cascade deletes transactions)
    await pool.query('DELETE FROM plaid_accounts WHERE id = $1', [id]);

    logger.info('Account deleted', { userId: req.user.id, accountId: id });

    res.json({
      message: 'Account disconnected successfully'
    });
  } catch (err) {
    logger.error('Failed to delete account', { error: err.message, accountId: req.params.id });
    next(new ApiError(500, 'Failed to disconnect account', 'DELETE_ERROR'));
  }
});

/**
 * POST /api/accounts/:id/sync
 * Manually trigger sync for an account
 */
router.post('/:id/sync', async (req, res, next) => {
  try {
    const { id } = req.params;

    // Get account details
    const accountResult = await pool.query(
      'SELECT id, access_token FROM plaid_accounts WHERE id = $1 AND user_id = $2',
      [id, req.user.id]
    );

    if (accountResult.rows.length === 0) {
      return next(new ApiError(404, 'Account not found', 'NOT_FOUND'));
    }

    const account = accountResult.rows[0];

    // Get decrypted token
    const { decrypt } = require('../services/encryptionService');
    const accessToken = decrypt(account.access_token);

    // Fetch last 30 days of transactions
    const today = new Date();
    const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

    const startDate = thirtyDaysAgo.toISOString().split('T')[0];
    const endDate = today.toISOString().split('T')[0];

    const transactions = await plaidService.getTransactions(accessToken, startDate, endDate);

    let newCount = 0;

    // Store new transactions
    for (const txn of transactions) {
      const existingTxn = await pool.query(
        'SELECT id FROM transactions WHERE plaid_account_id = $1 AND plaid_transaction_id = $2',
        [id, txn.transaction_id]
      );

      if (existingTxn.rows.length === 0) {
        await pool.query(
          `INSERT INTO transactions (user_id, plaid_account_id, plaid_transaction_id, amount, description, category, transaction_date, merchant)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            req.user.id,
            id,
            txn.transaction_id,
            txn.amount,
            txn.name,
            txn.personal_finance_category?.primary || 'UNCATEGORIZED',
            txn.date,
            txn.merchant_name || null
          ]
        );
        newCount++;
      }
    }

    // Update last synced time
    await pool.query(
      'UPDATE plaid_accounts SET last_synced_at = CURRENT_TIMESTAMP WHERE id = $1',
      [id]
    );

    logger.info('Account synced', {
      userId: req.user.id,
      accountId: id,
      newTransactions: newCount
    });

    res.json({
      message: 'Account synced successfully',
      newTransactions: newCount
    });
  } catch (err) {
    logger.error('Failed to sync account', { error: err.message, accountId: req.params.id });
    next(new ApiError(500, 'Failed to sync account', 'SYNC_ERROR'));
  }
});

module.exports = router;
