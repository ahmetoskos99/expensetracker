const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const { ApiError } = require('../middleware/errorHandler');
const logger = require('../logger');
const plaidService = require('../services/plaidService');
const pool = require('../config/database');

const router = express.Router();

// All Plaid routes require authentication
router.use(authenticateToken);

/**
 * POST /api/plaid/create-link-token
 * Create a Plaid Link token to initialize bank connection flow
 */
router.post('/create-link-token', async (req, res, next) => {
  try {
    const linkToken = await plaidService.createLinkToken(req.user.id);

    res.json({
      linkToken
    });
  } catch (err) {
    logger.error('Link token creation failed', { error: err.message, userId: req.user.id });
    next(new ApiError(500, 'Failed to create link token', 'LINK_TOKEN_ERROR'));
  }
});

/**
 * POST /api/plaid/exchange-token
 * Exchange public token for access token after user links account
 */
router.post('/exchange-token', async (req, res, next) => {
  try {
    const { publicToken } = req.body;

    if (!publicToken) {
      return next(new ApiError(400, 'Public token required', 'MISSING_TOKEN'));
    }

    const { accessToken, accounts } = await plaidService.exchangePublicToken(
      publicToken,
      req.user.id
    );

    // Store the first account (most common scenario)
    const account = accounts[0];
    const storedAccount = await plaidService.storePlaidAccount(
      req.user.id,
      accessToken,
      {
        institution_name: account.name || 'Bank Account',
        account_number_masked: account.mask || 'XXXX',
        subtype: account.subtype
      }
    );

    logger.info('Bank account linked', {
      userId: req.user.id,
      accountId: storedAccount.id,
      accountCount: accounts.length
    });

    res.json({
      message: 'Bank account linked successfully',
      account: storedAccount
    });
  } catch (err) {
    logger.error('Token exchange failed', { error: err.message, userId: req.user.id });
    next(new ApiError(500, 'Failed to link bank account', 'EXCHANGE_ERROR'));
  }
});

/**
 * GET /api/plaid/accounts
 * Get user's linked bank accounts
 */
router.get('/accounts', async (req, res, next) => {
  try {
    const accounts = await plaidService.getUserPlaidAccounts(req.user.id);

    res.json({
      accounts
    });
  } catch (err) {
    logger.error('Failed to fetch accounts', { error: err.message, userId: req.user.id });
    next(new ApiError(500, 'Failed to fetch accounts', 'FETCH_ERROR'));
  }
});

/**
 * DELETE /api/plaid/accounts/:accountId
 * Disconnect a bank account
 */
router.delete('/accounts/:accountId', async (req, res, next) => {
  try {
    const { accountId } = req.params;

    await plaidService.deletePlaidAccount(accountId, req.user.id);

    logger.info('Bank account disconnected', { userId: req.user.id, accountId });

    res.json({
      message: 'Bank account disconnected'
    });
  } catch (err) {
    logger.error('Failed to delete account', { error: err.message, userId: req.user.id });
    next(new ApiError(500, 'Failed to disconnect account', 'DELETE_ERROR'));
  }
});

/**
 * POST /api/plaid/sync-transactions
 * Manually trigger transaction sync for all user's accounts
 */
router.post('/sync-transactions', async (req, res, next) => {
  try {
    const accounts = await plaidService.getUserPlaidAccounts(req.user.id);

    if (accounts.length === 0) {
      return next(new ApiError(404, 'No linked bank accounts', 'NO_ACCOUNTS'));
    }

    // Sync transactions for each account
    const today = new Date();
    const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

    const startDate = thirtyDaysAgo.toISOString().split('T')[0];
    const endDate = today.toISOString().split('T')[0];

    let totalTransactions = 0;

    for (const account of accounts) {
      try {
        // Get stored encrypted token
        const accessToken = await plaidService.getPlaidAccessToken(account.id);

        // Fetch transactions from Plaid
        const transactions = await plaidService.getTransactions(accessToken, startDate, endDate);

        // Store transactions in database
        for (const txn of transactions) {
          const existingTxn = await pool.query(
            'SELECT id FROM transactions WHERE plaid_account_id = $1 AND plaid_transaction_id = $2',
            [account.id, txn.transaction_id]
          );

          if (existingTxn.rows.length === 0) {
            await pool.query(
              `INSERT INTO transactions (user_id, plaid_account_id, plaid_transaction_id, amount, description, category, transaction_date, merchant)
               VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
              [
                req.user.id,
                account.id,
                txn.transaction_id,
                txn.amount,
                txn.name,
                txn.personal_finance_category?.primary || 'UNCATEGORIZED',
                txn.date,
                txn.merchant_name || null
              ]
            );
            totalTransactions++;
          }
        }

        // Update last synced timestamp
        await pool.query(
          'UPDATE plaid_accounts SET last_synced_at = CURRENT_TIMESTAMP WHERE id = $1',
          [account.id]
        );

        logger.info('Transactions synced', {
          userId: req.user.id,
          accountId: account.id,
          count: totalTransactions
        });
      } catch (err) {
        logger.error('Failed to sync account', {
          error: err.message,
          userId: req.user.id,
          accountId: account.id
        });
        // Continue syncing other accounts
      }
    }

    res.json({
      message: 'Transactions synced successfully',
      transactionsSynced: totalTransactions
    });
  } catch (err) {
    logger.error('Sync failed', { error: err.message, userId: req.user.id });
    next(new ApiError(500, 'Failed to sync transactions', 'SYNC_ERROR'));
  }
});

module.exports = router;
