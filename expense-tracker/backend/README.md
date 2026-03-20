# Expense Tracker Backend

Node.js + Express backend API for the Expense Tracker application with Plaid integration for bank connections.

## Features

- **User Authentication**: Sign up, login, JWT tokens with refresh capability
- **Bank Integration**: Connect bank accounts via Plaid API
- **Transaction Management**: Automatic transaction fetching, categorization, and storage
- **Dashboard Summary**: Income, expenses, balance, and category breakdown
- **Security**: Encrypted sensitive data (Plaid tokens), bcrypt password hashing, JWT authentication
- **Monitoring**: Structured logging for observability with Winston
- **Rate Limiting**: Protect auth endpoints from abuse

## Prerequisites

- Node.js >= 16.0.0
- PostgreSQL >= 12
- Plaid account (for Sandbox testing)

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file from template:
```bash
cp .env.example .env
```

3. Configure your environment variables in `.env`:
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=expense_tracker
DB_USER=postgres
DB_PASSWORD=postgres
JWT_SECRET=your_secret_key
PLAID_CLIENT_ID=your_plaid_id
PLAID_SECRET=your_plaid_secret
```

4. Set up PostgreSQL database:
```bash
createdb expense_tracker
```

## Running the Server

### Development (with auto-reload):
```bash
npm run dev
```

### Production:
```bash
npm start
```

Server will start on `http://localhost:5000`

## Database Setup

Migrations will run automatically on server startup. To manually run:
```bash
npm run migrate
```

This creates:
- `users` table
- `plaid_accounts` table
- `transactions` table
- Indexes for performance

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login and get JWT token
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user info

### Bank Accounts (Plaid)
- `POST /api/plaid/create-link-token` - Start bank linking flow
- `POST /api/plaid/exchange-token` - Complete bank linking
- `GET /api/plaid/accounts` - List user's bank accounts
- `DELETE /api/plaid/accounts/:accountId` - Disconnect account
- `POST /api/plaid/sync-transactions` - Manually sync all accounts

### Transactions
- `GET /api/transactions` - List transactions (with filters)
- `GET /api/transactions/:id` - Get transaction details
- `PUT /api/transactions/:id` - Update transaction category
- `GET /api/transactions/summary/dashboard` - Get dashboard data

### Account Management
- `GET /api/accounts` - List connected accounts
- `GET /api/accounts/:id` - Get account details
- `DELETE /api/accounts/:id` - Disconnect account
- `POST /api/accounts/:id/sync` - Sync single account

### Health
- `GET /api/health` - Health check endpoint

## Security Features

1. **Password Security**
   - Passwords hashed with bcrypt (salt rounds: 12)
   - Never stored in plain text

2. **Token Security**
   - Short-lived access tokens (15 minutes)
   - Longer-lived refresh tokens (7 days)
   - JWT signature verification

3. **Data Encryption**
   - Plaid access tokens encrypted at rest (AES-256-CBC)
   - Encryption keys from environment variables

4. **API Security**
   - CORS configured for frontend domain only
   - Helmet middleware for additional headers
   - Rate limiting on auth endpoints
   - SQL injection prevention (parameterized queries)

## Monitoring & Logging

The backend uses Winston logger for structured JSON logging:

### Log Files
- `logs/combined.log` - All logs
- `logs/error.log` - Error logs only

### Key Metrics Logged
- API request/response times
- Authentication events
- Plaid API interactions
- Database queries
- Errors and exceptions

Example log entry:
```json
{
  "timestamp": "2024-03-20 10:30:45",
  "level": "info",
  "message": "API Request",
  "method": "POST",
  "path": "/api/auth/login",
  "statusCode": 200,
  "duration": "45ms",
  "service": "expense-tracker-api"
}
```

## Architecture

```
Frontend (React)
    ↓ HTTP/CORS
Express.js API
    ↓
PostgreSQL Database
Plaid API Service
```

### Key Components

1. **Routes**: API endpoint handlers (auth, plaid, transactions, accounts)
2. **Middleware**: Authentication, error handling, logging, rate limiting
3. **Services**: Plaid integration, encryption/decryption
4. **Config**: Database connection pool, environment setup
5. **Models**: Query helpers for users, accounts, transactions

## Development Tips

1. **Test API endpoints** with Postman or cURL
2. **Use Plaid Sandbox** environment for development (no real bank data)
3. **Check logs** in `logs/` directory for debugging
4. **Monitor response times** in logs to identify bottlenecks
5. **Test rate limiting** by making multiple auth requests

## Environment Variables Reference

| Variable | Purpose | Example |
|----------|---------|---------|
| `DB_HOST` | PostgreSQL host | localhost |
| `DB_PORT` | PostgreSQL port | 5432 |
| `DB_NAME` | Database name | expense_tracker |
| `DB_USER` | DB username | postgres |
| `DB_PASSWORD` | DB password | postgres |
| `JWT_SECRET` | JWT signing key | supersecret (min 32 chars) |
| `JWT_REFRESH_SECRET` | Refresh token key | supersecret2 (min 32 chars) |
| `JWT_EXPIRY` | Access token lifetime | 15m |
| `JWT_REFRESH_EXPIRY` | Refresh token lifetime | 7d |
| `PLAID_CLIENT_ID` | Plaid app ID | from Plaid dashboard |
| `PLAID_SECRET` | Plaid secret key | from Plaid dashboard |
| `PLAID_ENV` | Plaid environment | sandbox, development, production |
| `PORT` | Server port | 5000 |
| `NODE_ENV` | Environment | development, production |
| `FRONTEND_URL` | Frontend origin (CORS) | http://localhost:3000 |
| `ENCRYPTION_KEY` | Data encryption key | min 32 characters |

## Troubleshooting

### Database Connection Failed
- Verify PostgreSQL is running
- Check DB credentials in `.env`
- Ensure `expense_tracker` database exists

### Plaid Integration Issues
- Verify `PLAID_CLIENT_ID` and `PLAID_SECRET` are correct
- Ensure you're using correct environment (sandbox, development, production)
- Check Plaid quotas/rate limits

### JWT Authentication Failures
- Ensure token is sent in `Authorization: Bearer <token>` header
- Check token expiration
- Verify `JWT_SECRET` matches between signup and login

## Performance Considerations

1. **Database Indexes**: Indexed on common query columns (user_id, dates, categories)
2. **Connection Pooling**: 20 max connections to prevent resource exhaustion
3. **Rate Limiting**: Prevents abuse and DDoS attacks
4. **Transaction Batching**: Sync multiple transactions efficiently
5. **Encryption**: Trade-off between security and performance

## Testing in Development

```bash
# Test health endpoint
curl http://localhost:5000/api/health

# Test signup
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","confirmPassword":"password123"}'

# Test login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

## For Datadog SDR Team

This backend demonstrates key observability concepts:

1. **Structured Logging** - machine-readable logs for aggregation tools
2. **Request Tracing** - track request duration and status
3. **Error Tracking** - capture and log all errors with context
4. **Performance Metrics** - identify slow endpoints
5. **Security Events** - log authentication attempts and tokens
6. **External API Monitoring** - track Plaid API interactions (latency, failures)
7. **Database Performance** - monitor query times

See the architecture documentation for detailed monitoring setup.
