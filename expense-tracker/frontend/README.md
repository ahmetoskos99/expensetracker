# Expense Tracker Frontend

React-based web application for managing personal finances with bank account integration via Plaid.

## Features

- **User Authentication**: Secure signup and login
- **Bank Integration**: Connect multiple bank accounts via Plaid
- **Transaction Management**: View, filter, and categorize transactions
- **Dashboard**: Visual summary of income, expenses, and spending by category
- **Real-time Sync**: Automatically sync transactions with connected accounts
- **Responsive Design**: Works on desktop, tablet, and mobile

## Prerequisites

- Node.js >= 16.0.0
- npm or yarn
- Backend API running on http://localhost:5000

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```bash
REACT_APP_API_URL=http://localhost:5000/api
```

## Running the App

### Development:
```bash
npm start
```

Opens http://localhost:3000 in your browser

### Production Build:
```bash
npm run build
```

Creates optimized build in `build/` directory

### Running Tests:
```bash
npm test
```

## Project Structure

```
src/
├── components/          # Reusable React components
│   ├── BankConnect.jsx  # Plaid Link integration
│   ├── Navigation.jsx   # Top navigation bar
│   ├── ProtectedRoute.jsx # Auth wrapper
│   └── TransactionList.jsx # Transaction display
├── pages/               # Page components
│   ├── Home.jsx         # Main dashboard
│   ├── Login.jsx        # Login form
│   └── Signup.jsx       # Signup form
├── services/            # API & Auth services
│   ├── api.js           # Axios API client with interceptors
│   └── auth.js          # Authentication service
├── styles/              # Shared styles
├── App.jsx              # Main app component
├── App.css              # Global styles
└── index.jsx            # React entry point
```

## Key Technologies

- **React 18** - UI framework
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Plaid** - Bank account connection
- **Recharts** - Data visualization
- **React Toastify** - Toast notifications

## How It Works

### Authentication Flow
1. User signs up or logs in
2. Backend returns JWT access token + refresh token
3. Tokens stored in localStorage
4. All API requests include JWT in Authorization header
5. Refresh endpoint automatically handles token renewal

### Bank Connection Flow
1. User clicks "Connect Bank Account"
2. Frontend creates Plaid Link token via API
3. User opens Plaid Link widget
4. User selects bank and logs in with real credentials
5. Plaid returns public token
6. Frontend exchanges public token for permanent access token
7. Backend encrypts and stores access token in database
8. Transactions start syncing automatically

### Transaction Display
1. Frontend fetches transactions from API
2. Data includes category, amount, description, date
3. User can see transactions grouped by category
4. Pie chart shows spending breakdown
5. Recent transactions displayed in list format

## API Integration

The frontend communicates with the backend via RESTful API:

```javascript
// Example: Login
const response = await api.post('/auth/login', {
  email: 'user@example.com',
  password: 'password123'
});

// Example: Get transactions
const response = await api.get('/transactions?category=Food&limit=50');

// Example: Connect bank account
const response = await api.post('/plaid/create-link-token');
```

## Security Features

1. **JWT Authentication**
   - Access tokens stored in localStorage
   - Refresh tokens for token renewal
   - Automatic logout on token expiration

2. **HTTPS Only**
   - All API calls use HTTPS in production
   - Tokens sent in Authorization header (not URL)

3. **CORS Protection**
   - Backend enforces CORS for frontend domain only

4. **No Sensitive Data Stored**
   - Plaid credentials never stored in frontend
   - Passwords never transmitted in plain text

## Environment Variables

| Variable | Purpose | Example |
|----------|---------|---------|
| `REACT_APP_API_URL` | Backend API base URL | http://localhost:5000/api |

## Common Issues & Solutions

### "Cannot POST /api/login"
- Check backend is running on port 5000
- Verify `REACT_APP_API_URL` in `.env` is correct
- Restart frontend dev server after changing `.env`

### "Plaid Link not opening"
- Verify Plaid is configured in backend
- Check browser console for errors
- Ensure Plaid sandbox account is valid

### "Token Expired" errors
- Frontend automatically handles token refresh
- Check browser localStorage for tokens
- Try logging out and back in

## Performance Tips

1. **Code Splitting**: React Router automatically splits code by route
2. **Lazy Loading**: Components load only when needed
3. **API Caching**: Avoid unnecessary API calls
4. **Image Optimization**: SVG icons used instead of images

## For Datadog SDR Team

This frontend demonstrates:

1. **User Authentication** - How modern apps handle secure login
2. **API Integration** - RESTful communication with backend
3. **Error Handling** - Toast notifications for user feedback
4. **State Management** - React hooks for component state
5. **Responsive Design** - Works on all device sizes
6. **External Service Integration** - Plaid widget integration
7. **Security Best Practices** - JWT tokens, HTTPS, input validation

## Deployment

### Vercel (Recommended)
```bash
vercel deploy
```

### Heroku
```bash
npm run build
git push heroku main
```

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## Next Steps

- Add transaction search and advanced filtering
- Implement budget tracking features
- Add expense forecast based on historical data
- Mobile app version
- Dark mode support
- Integration with more financial institutions
