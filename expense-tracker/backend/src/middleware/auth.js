const jwt = require('jsonwebtoken');
const logger = require('../logger');
const { ApiError } = require('./errorHandler');

/**
 * Middleware to verify JWT tokens
 */
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    logger.warn('Missing token', { path: req.path, ip: req.ip });
    return next(new ApiError(401, 'Access token required', 'NO_TOKEN'));
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      logger.warn('Token verification failed', {
        error: err.message,
        path: req.path,
        ip: req.ip
      });

      if (err.name === 'TokenExpiredError') {
        return next(new ApiError(401, 'Token expired', 'TOKEN_EXPIRED'));
      }

      return next(new ApiError(403, 'Invalid token', 'INVALID_TOKEN'));
    }

    req.user = user;
    logger.debug('Token verified', { userId: user.id, path: req.path });
    next();
  });
}

/**
 * Generate access token
 */
function generateAccessToken(userId, email) {
  return jwt.sign(
    { id: userId, email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRY || '15m' }
  );
}

/**
 * Generate refresh token
 */
function generateRefreshToken(userId, email) {
  return jwt.sign(
    { id: userId, email, type: 'refresh' },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRY || '7d' }
  );
}

module.exports = {
  authenticateToken,
  generateAccessToken,
  generateRefreshToken
};
