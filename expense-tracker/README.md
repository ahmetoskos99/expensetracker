# Expense Tracker Application

A full-stack personal finance management application with bank account integration, real-time transaction syncing, and intelligent expense categorization.

**Built for Datadog SDR Team** to demonstrate real-world app architecture, observability, and monitoring concepts.

## Quick Start

### Prerequisites
- Node.js >= 16.0.0
- PostgreSQL >= 12
- Plaid account (free sandbox available)

### 1. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Configure your environment variables (update .env with real values)
nano .env

# Install PostgreSQL (if not already installed)
# macOS: brew install postgresql
# Linux: apt-get install postgresql

# Start PostgreSQL
pg_ctl -D /usr/local/var/postgres start
# OR
brew services start postgresql

# Create database
createdb expense_tracker

# Start backend server (migrations run automatically)
npm run dev
```

Backend will run on `http://localhost:5000`

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

Frontend will open at `http://localhost:3000`

## Project Overview

### Architecture

```
┌─────────────────────────────────────────┐
│     React Frontend (localhost:3000)     │
│  ├─ Authentication Pages                │
│  ├─ Dashboard with Charts               │
│  ├─ Transaction Management              │
│  └─ Bank Account Connection (Plaid)     │
└──────────────┬──────────────────────────┘
               │ HTTP/CORS
┌──────────────↓──────────────────────────┐
│   Express Backend (localhost:5000)      │
│  ├─ User Authentication (JWT)           │
│  ├─ Plaid Integration                   │
│  ├─ Transaction Storage                 │
│  ├─ Structured Logging (Winston)        │
│  └─ Error Handling & Rate Limiting      │
└──────────────┬──────────────────────────┘
               │
┌──────────────┴──────────────────────────┐
│                                          │
│  ┌─────────────────┐  ┌──────────────┐ │
│  │  PostgreSQL DB  │  │  Plaid API   │ │
│  │  ├─ Users       │  │  (Bank Data) │ │
│  │  ├─ Accounts    │  └──────────────┘ │
│  │  └─ Transactions│                    │
│  └─────────────────┘                    │
└──────────────────────────────────────────┘
```

### Tech Stack

**Frontend**
- React 18
- React Router (navigation)
- Axios (HTTP client)
- Recharts (visualizations)
- React Toastify (notifications)
- Plaid React Link

**Backend**
- Node.js + Express
- PostgreSQL (database)
- Plaid API (bank integration)
- JWT (authentication)
- Winston (logging)
- Helmet (security)
- bcryptjs (password hashing)

## Features

### MVP Features
✅ User registration & login
✅ Connect multiple bank accounts
✅ View transactions from connected accounts
✅ Categorize expenses
✅ Dashboard with financial summary
✅ Spending breakdown by category
✅ Transaction history & filtering
✅ Real-time sync with bank accounts

### Dashboard Components
- **Total Balance Card** - Sum of all income minus expenses
- **Total Income Card** - Monthly income total
- **Total Expenses Card** - Monthly expense total
- **Connected Accounts Card** - List of linked bank accounts
- **Pie Chart** - Spending breakdown by category
- **Recent Transactions** - Latest 10 transactions with details

## API Endpoints

### Authentication
```
POST   /api/auth/signup              Register new user
POST   /api/auth/login               Login & get JWT
POST   /api/auth/refresh             Refresh access token
GET    /api/auth/me                  Get current user info
```

### Bank Accounts
```
POST   /api/plaid/create-link-token  Start Plaid Link flow
POST   /api/plaid/exchange-token     Complete Plaid connection
GET    /api/plaid/accounts           Get user's accounts
DELETE /api/plaid/accounts/:id       Disconnect account
POST   /api/plaid/sync-transactions  Sync all accounts
```

### Transactions
```
GET    /api/transactions                List all transactions
GET    /api/transactions/:id            Get transaction details
PUT    /api/transactions/:id            Update transaction category
GET    /api/transactions/summary/dashboard Get dashboard data
```

### Health Check
```
GET    /api/health                   API health check
```

See individual README files for detailed API documentation.

## Security Considerations

### Database
- ✅ Parameterized queries (prevent SQL injection)
- ✅ Password hashing with bcrypt (salt rounds: 12)
- ✅ Encrypted Plaid tokens (AES-256-CBC)
- ✅ Proper indexing for performance

### Authentication
- ✅ JWT tokens (short-lived: 15 min)
- ✅ Refresh tokens (long-lived: 7 days)
- ✅ CORS protection
- ✅ Rate limiting on auth endpoints

### API Security
- ✅ Helmet middleware (security headers)
- ✅ HTTPS enforcement (production)
- ✅ Input validation
- ✅ Error messages don't leak sensitive info

### Data Protection
- ✅ Plaid credentials never exposed
- ✅ Audit logging for sensitive operations
- ✅ httpOnly cookies for tokens
- ✅ No PII in logs

## Observability & Monitoring

### Structured Logging
The backend logs all requests in JSON format for easy aggregation:

```json
{
  "timestamp": "2024-03-20 10:30:45",
  "level": "info",
  "message": "API Request",
  "method": "POST",
  "path": "/api/auth/login",
  "statusCode": 200,
  "duration": "45ms",
  "userId": "uuid-here",
  "service": "expense-tracker-api"
}
```

### Key Metrics to Monitor

1. **Performance Metrics**
   - Request/response times by endpoint
   - Database query duration
   - Plaid API latency
   - Error rates by status code

2. **Business Metrics**
   - Active users
   - Accounts linked
   - Transactions synced
   - Failed transactions

3. **Security Metrics**
   - Failed login attempts
   - Token refresh rate
   - Unauthorized access attempts (401/403)
   - Rate limit violations

4. **Infrastructure**
   - Database connection pool utilization
   - Memory usage
   - CPU usage
   - Disk space

### Log Locations
- Frontend: Browser console
- Backend: `backend/logs/combined.log` & `backend/logs/error.log`
- Database: PostgreSQL system logs

## Testing

### Backend
```bash
cd backend
npm test
```

### Frontend
```bash
cd frontend
npm test
```

### Manual Testing

1. **Sign Up**
   ```bash
   curl -X POST http://localhost:5000/api/auth/signup \
     -H "Content-Type: application/json" \
     -d '{"email":"test@example.com","password":"test123456","confirmPassword":"test123456"}'
   ```

2. **Login**
   ```bash
   curl -X POST http://localhost:5000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"test@example.com","password":"test123456"}'
   ```

3. **Check Health**
   ```bash
   curl http://localhost:5000/api/health
   ```

## Deployment

### Backend Deployment (Heroku Example)
```bash
cd backend
heroku create expense-tracker-api
heroku addons:create heroku-postgresql:hobby-dev
heroku config:set JWT_SECRET=your_secret_key
git push heroku main
```

### Frontend Deployment (Vercel Example)
```bash
cd frontend
vercel deploy
# Set environment variable: REACT_APP_API_URL=https://your-backend-url.com/api
```

### Docker Deployment
```bash
# Build both containers
docker build -t expense-tracker-backend ./backend
docker build -t expense-tracker-frontend ./frontend

# Run with docker-compose
docker-compose up
```

## Development Workflow

1. **Backend Development**
   - Make changes to `backend/src/`
   - Server auto-reloads (nodemon)
   - Check logs in `backend/logs/`

2. **Frontend Development**
   - Make changes to `frontend/src/`
   - Browser auto-reloads
   - Check browser console for errors

3. **Database Changes**
   - Modify migration in `backend/src/migrations/migrate.js`
   - Run migration: `npm run migrate`

4. **Adding New Endpoints**
   - Create route file in `backend/src/routes/`
   - Import and register in `backend/src/server.js`
   - Update API client in `frontend/src/services/api.js`

## Troubleshooting

### "Can't connect to database"
```bash
# Check PostgreSQL is running
# macOS
brew services list | grep postgres

# Verify connection
psql -U postgres -h localhost -d expense_tracker
```

### "Plaid Link not opening"
- Verify Plaid credentials in `backend/.env`
- Check browser console for errors
- Ensure Plaid sandbox account is valid

### "Frontend can't connect to backend"
- Check backend is running on port 5000
- Verify `REACT_APP_API_URL` in `frontend/.env`
- Check CORS settings in `backend/src/server.js`

### "Port already in use"
```bash
# Kill process on port 5000 (backend)
lsof -ti:5000 | xargs kill -9

# Kill process on port 3000 (frontend)
lsof -ti:3000 | xargs kill -9
```

## Project Structure

```
expense-tracker/
├── backend/
│   ├── src/
│   │   ├── routes/           # API routes
│   │   ├── middleware/       # Auth, error handling
│   │   ├── services/         # Business logic
│   │   ├── config/           # Database, env config
│   │   ├── migrations/       # Database schema
│   │   ├── server.js         # Express app
│   │   └── logger.js         # Logging setup
│   ├── logs/                 # Application logs
│   ├── package.json
│   ├── .env.example
│   └── README.md
│
├── frontend/
│   ├── src/
│   │   ├── components/       # Reusable components
│   │   ├── pages/            # Page components
│   │   ├── services/         # API, auth services
│   │   ├── App.jsx           # Main component
│   │   ├── App.css           # Global styles
│   │   └── index.jsx         # React entry
│   ├── public/
│   │   └── index.html        # HTML template
│   ├── package.json
│   └── README.md
│
└── README.md (this file)
```

## Next Steps / Future Features

- [ ] Budget tracking and alerts
- [ ] Recurring transaction detection
- [ ] Expense forecasting
- [ ] Mobile app (React Native)
- [ ] Dark mode support
- [ ] Advanced filtering and search
- [ ] Export transactions (CSV, PDF)
- [ ] Multi-currency support
- [ ] Tax report generation
- [ ] Integration with more financial services

## Learning Resources

### For the Datadog SDR Team

This app demonstrates:

1. **Modern Web Architecture**
   - Frontend-Backend separation
   - RESTful API design
   - Database design for financial data

2. **Observability**
   - Structured logging
   - Error tracking
   - Performance monitoring
   - API metrics

3. **Security**
   - Authentication (JWT)
   - Data encryption
   - Password hashing
   - SQL injection prevention

4. **Integration**
   - Third-party API integration (Plaid)
   - Error handling for external services
   - Rate limiting and retry logic

5. **Scalability**
   - Database indexing
   - Connection pooling
   - Caching strategies
   - Monitoring for bottlenecks

## Contributing

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Make your changes
3. Test thoroughly
4. Commit: `git commit -m "Add feature"`
5. Push: `git push origin feature/your-feature`

## License

MIT License - feel free to use for learning and development

## Support

For questions or issues:
1. Check the individual README files (backend/README.md, frontend/README.md)
2. Review error logs in `logs/` directory
3. Check browser console for frontend errors
4. Review API responses for detailed error messages

---

**Built with ❤️ for the Datadog SDR Team**

Questions about observability? This app shows you what to monitor and why!
