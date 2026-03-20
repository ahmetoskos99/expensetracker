const { Configuration, PlaidApi, PlaidEnvironments } = require('plaid');
const pool = require('../config/database');
const logger = require('../logger');
const { encrypt, decrypt } = require('./encryptionService');

// Initialize Plaid API
const configuration = new Configuration({
  basePath: PlaidEnvironments[process.env.PLAID_ENV || 'sandbox'],
  baseOptions: {
    headers: {
      'PLAID-CLIENT-ID': process.env.PLAID_CLIENT_ID,
      'PLAID-SECRET': process.env.PLAID_SECRET,
    },
  },
});

const client = new PlaidApi(configuration);

/**
 * Create a Plaid Link token for user to connect bank account
 */
async function createLinkToken(userId) {
  try {
    const response = await client.linkTokenCreate({
      user: { client_user_id: userId },
      client_name: 'Expense Tracker',
      language: 'en',
      products: ['auth', 'transactions'],
      country_codes: ['US'],
      account_subtypes: {
        depository: ['checking', 'savings'],
        investment: ['brokerage', '401k'],
      },
    });

    logger.info('Link token created', { userId });
    return response.data.link_token;
  } catch (err) {
    logger.error('Plaid link token creation failed', { error: err.message, userId });
    throw err;
  }
}

/**
 * Exchange Plaid public token for access token
 * This happens after user connects bank account in Plaid Link
 */
async function exchangePublicToken(publicToken, userId) {
  try {
    const exchangeResponse = await client.itemPublicTokenExchange({
      public_token: publicToken,
    });

    const accessToken = exchangeResponse.data.access_token;
    const itemId = exchangeResponse.data.item_id;

    // Get account details
    const accountsResponse = await client.accountsGet({
      access_token: accessToken,
    });

    logger.info('Public token exchanged', { userId, itemId });

    return {
      accessToken,
      itemId,
      accounts: accountsResponse.data.accounts,
    };
  } catch (err) {
    logger.error('Public token exchange failed', { error: err.message, userId });
    throw err;
  }
}

/**
 * Get transactions from Plaid for a user's account
 */
async function getTransactions(accessToken, startDate, endDate) {
  try {
    const response = await client.transactionsGet({
      access_token: accessToken,
      start_date: startDate,
      end_date: endDate,
      options: {
        include_personal_finance_category: true,
      },
    });

    logger.info('Transactions fetched from Plaid', {
      count: response.data.transactions.length,
      itemId: response.data.item.item_id,
    });

    return response.data.transactions;
  } catch (err) {
    logger.error('Plaid transaction fetch failed', { error: err.message });
    throw err;
  }
}

/**
 * Store a connected bank account for a user
 */
async function storePlaidAccount(userId, accessToken, accountDetails) {
  try {
    const encryptedToken = encrypt(accessToken);

    const result = await pool.query(
      `INSERT INTO plaid_accounts (user_id, access_token, institution_name, account_number_masked, account_type, last_synced_at)
       VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP)
       RETURNING id, user_id, account_number_masked, account_type`,
      [
        userId,
        encryptedToken,
        accountDetails.institution_name || 'Unknown',
        accountDetails.account_number_masked || 'XXXX',
        accountDetails.subtype || 'unknown'
      ]
    );

    logger.info('Plaid account stored', {
      userId,
      accountId: result.rows[0].id,
      accountType: result.rows[0].account_type
    });

    return result.rows[0];
  } catch (err) {
    logger.error('Failed to store Plaid account', { error: err.message, userId });
    throw err;
  }
}

/**
 * Get user's connected Plaid accounts
 */
async function getUserPlaidAccounts(userId) {
  try {
    const result = await pool.query(
      'SELECT id, institution_name, account_number_masked, account_type, last_synced_at FROM plaid_accounts WHERE user_id = $1',
      [userId]
    );

    return result.rows;
  } catch (err) {
    logger.error('Failed to fetch Plaid accounts', { error: err.message, userId });
    throw err;
  }
}

/**
 * Get decrypted access token for an account
 */
async function getPlaidAccessToken(accountId) {
  try {
    const result = await pool.query(
      'SELECT access_token FROM plaid_accounts WHERE id = $1',
      [accountId]
    );

    if (result.rows.length === 0) {
      throw new Error('Account not found');
    }

    const encryptedToken = result.rows[0].access_token;
    return decrypt(encryptedToken);
  } catch (err) {
    logger.error('Failed to get access token', { error: err.message, accountId });
    throw err;
  }
}

/**
 * Delete a Plaid account connection
 */
async function deletePlaidAccount(accountId, userId) {
  try {
    const result = await pool.query(
      'DELETE FROM plaid_accounts WHERE id = $1 AND user_id = $2 RETURNING id',
      [accountId, userId]
    );

    if (result.rows.length === 0) {
      throw new Error('Account not found or unauthorized');
    }

    logger.info('Plaid account deleted', { userId, accountId });
    return true;
  } catch (err) {
    logger.error('Failed to delete Plaid account', { error: err.message, userId, accountId });
    throw err;
  }
}

module.exports = {
  createLinkToken,
  exchangePublicToken,
  getTransactions,
  storePlaidAccount,
  getUserPlaidAccounts,
  getPlaidAccessToken,
  deletePlaidAccount,
};
