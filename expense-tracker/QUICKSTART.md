# Quick Start Guide - Get Running in 15 Minutes

## 1. Prerequisites

Make sure you have these installed:
- **Node.js 16+**: Download from nodejs.org
- **PostgreSQL 12+**: `brew install postgresql` (macOS) or from postgresql.org
- **Plaid Account**: Free sandbox at plaid.com

## 2. Clone or Download the Project

```bash
cd /Users/ahmet.karatas/expense-tracker
```

## 3. Backend Setup (5 minutes)

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your values - START WITH THESE MINIMAL VALUES:
# DB_HOST=localhost
# DB_PORT=5432
# DB_NAME=expense_tracker
# DB_USER=postgres
# DB_PASSWORD=postgres
# JWT_SECRET=your_secret_key_min_32_chars_long_xxx
# JWT_REFRESH_SECRET=your_refresh_secret_min_32_chars_xxx
# PLAID_ENV=sandbox
# PLAID_CLIENT_ID=your_plaid_client_id_here
# PLAID_SECRET=your_plaid_secret_here
# PORT=5000
# NODE_ENV=development
# FRONTEND_URL=http://localhost:3000
# ENCRYPTION_KEY=your_32_character_encryption_key_xxx

# Create PostgreSQL database
# Make sure PostgreSQL is running first!
createdb expense_tracker

# Start backend (will auto-run migrations)
npm run dev
```

✅ Backend running at `http://localhost:5000`
✅ Health check: `curl http://localhost:5000/api/health`

## 4. Frontend Setup (5 minutes)

In a new terminal:

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Create environment file (optional, defaults work)
echo "REACT_APP_API_URL=http://localhost:5000/api" > .env

# Start development server
npm start
```

✅ Frontend opens at `http://localhost:3000`
✅ You should see the login page

## 5. Test the App (5 minutes)

### Create an Account
1. Click "Sign up here"
2. Enter email: `test@example.com`
3. Enter password: `testpassword123`
4. Confirm password: `testpassword123`
5. Click "Sign Up"

You should be redirected to dashboard!

### Connect a Bank Account (Optional)

To use real Plaid sandbox:
1. Get Plaid API credentials at plaid.com
2. Update `PLAID_CLIENT_ID` and `PLAID_SECRET` in backend `.env`
3. Restart backend: `npm run dev`
4. Click "Connect Bank Account" button
5. Follow Plaid Link flow (use sandbox credentials)

**Plaid Test Credentials:**
- Username: `user_good`
- Password: `pass_good`
- MFA (if prompted): `1234`

### View Transactions

After connecting a bank:
1. Click "🔄 Sync Transactions" button
2. Wait for sync to complete
3. You'll see transactions appear!
4. Click pie chart to see spending by category

## 6. Testing the API Directly

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"testpassword123"}'
```

Response includes `accessToken` - save it!

### Get Transactions
```bash
# Replace TOKEN with the accessToken from login
curl http://localhost:5000/api/transactions \
  -H "Authorization: Bearer TOKEN"
```

### Get Dashboard Summary
```bash
curl http://localhost:5000/api/transactions/summary/dashboard \
  -H "Authorization: Bearer TOKEN"
```

## 7. Viewing Logs

### Backend Logs
```bash
# See all logs
tail -f backend/logs/combined.log

# See only errors
tail -f backend/logs/error.log

# Search for specific user activity
grep "user-id-here" backend/logs/combined.log
```

### Frontend Logs
Open browser DevTools: `F12` → Console tab

## 8. Troubleshooting

**"Database connection failed"**
```bash
# Check PostgreSQL is running
pg_ctl status

# If not running:
pg_ctl -D /usr/local/var/postgres start

# Verify database exists:
psql -U postgres -l | grep expense_tracker
```

**"Port 5000 already in use"**
```bash
# Kill the process
lsof -ti:5000 | xargs kill -9

# Then restart: npm run dev
```

**"Port 3000 already in use"**
```bash
# Kill the process
lsof -ti:3000 | xargs kill -9

# Then restart: npm start
```

**"Cannot find module 'express'"**
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

**"Plaid Link not opening"**
```bash
1. Check PLAID_CLIENT_ID is correct in backend/.env
2. Ensure backend restarted after .env change
3. Check browser console (F12) for detailed error
4. Verify Plaid sandbox account is valid
```

## 9. Key Directories

```
backend/
  └─ src/
     ├─ routes/          ← API endpoints here
     ├─ services/        ← Business logic (Plaid, encryption)
     ├─ middleware/      ← Auth, error handling
     ├─ config/          ← Database config
     └─ server.js        ← Main Express app

frontend/
  └─ src/
     ├─ pages/           ← Full pages (Login, Dashboard)
     ├─ components/      ← Reusable components
     ├─ services/        ← API client, auth
     └─ App.jsx          ← Main React component
```

## 10. Next Steps

### Learn More
- Read `README.md` - Full project overview
- Read `backend/README.md` - Backend details
- Read `frontend/README.md` - Frontend details
- Read `PRESENTATION_GUIDE.md` - 17-slide presentation

### Make Changes
- Backend: Edit `backend/src/routes/` or `backend/src/services/`
- Frontend: Edit `frontend/src/pages/` or `frontend/src/components/`
- Changes auto-reload instantly!

### Deploy
- Backend: Heroku, AWS, DigitalOcean
- Frontend: Vercel, Netlify, GitHub Pages
- See README.md for deployment instructions

### Add Features
- Transaction filters by category/date
- Budget tracking
- Expense forecasts
- Recurring transaction detection

## 11. Important URLs

| Service | URL | Purpose |
|---------|-----|---------|
| **Frontend** | http://localhost:3000 | Main app |
| **Backend API** | http://localhost:5000/api | API root |
| **Health Check** | http://localhost:5000/api/health | Is API alive? |
| **Database** | localhost:5432 | PostgreSQL |
| **Plaid Sandbox** | sandbox.plaid.com | Bank simulator |

## 12. Key Credentials to Set Up

Add these to `backend/.env`:

```
# JWT tokens
JWT_SECRET=pick_any_random_string_min_32_chars_long
JWT_REFRESH_SECRET=pick_another_random_string_min_32_chars_long

# Plaid (get from plaid.com dashboard)
PLAID_CLIENT_ID=your_client_id_here
PLAID_SECRET=your_secret_here
PLAID_ENV=sandbox

# Encryption
ENCRYPTION_KEY=exactly_32_chars_long_string_here
```

## Quick Verification Checklist

- [ ] PostgreSQL running: `pg_ctl status`
- [ ] Database created: `psql -l | grep expense_tracker`
- [ ] Backend started: `npm run dev` (in backend/)
- [ ] Health check passes: `curl http://localhost:5000/api/health`
- [ ] Frontend started: `npm start` (in frontend/)
- [ ] Can see login page at `http://localhost:3000`
- [ ] Can create account
- [ ] Can see dashboard
- [ ] Logs appear in `backend/logs/combined.log`

**All checked? 🎉 You're ready to learn!**

---

## Need Help?

1. Check the logs: `backend/logs/combined.log`
2. Check browser console: `F12` → Console
3. Check the README files
4. Check PRESENTATION_GUIDE.md for concepts

Good luck! 🚀
