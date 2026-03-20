const crypto = require('crypto');
const logger = require('../logger');

// Uses the ENCRYPTION_KEY environment variable
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY;

if (!ENCRYPTION_KEY || ENCRYPTION_KEY.length < 32) {
  logger.warn('ENCRYPTION_KEY not set or too short (min 32 chars). Sensitive data encryption disabled.');
}

/**
 * Encrypt sensitive data like Plaid access tokens
 * @param {string} text - The text to encrypt
 * @returns {string} - Encrypted text in format: iv:encrypted
 */
function encrypt(text) {
  if (!ENCRYPTION_KEY) {
    logger.warn('Encryption key not configured, storing plaintext (DEVELOPMENT ONLY)');
    return text;
  }

  try {
    const iv = crypto.randomBytes(16);
    const key = crypto.scryptSync(ENCRYPTION_KEY, 'salt', 32);
    const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);

    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    return `${iv.toString('hex')}:${encrypted}`;
  } catch (err) {
    logger.error('Encryption error:', err);
    throw new Error('Failed to encrypt data');
  }
}

/**
 * Decrypt sensitive data
 * @param {string} encryptedText - The encrypted text in format: iv:encrypted
 * @returns {string} - Decrypted text
 */
function decrypt(encryptedText) {
  if (!ENCRYPTION_KEY) {
    logger.warn('Encryption key not configured, assuming plaintext (DEVELOPMENT ONLY)');
    return encryptedText;
  }

  try {
    const [iv, encrypted] = encryptedText.split(':');
    const key = crypto.scryptSync(ENCRYPTION_KEY, 'salt', 32);
    const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(iv, 'hex'), key);

    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  } catch (err) {
    logger.error('Decryption error:', err);
    throw new Error('Failed to decrypt data');
  }
}

module.exports = { encrypt, decrypt };
