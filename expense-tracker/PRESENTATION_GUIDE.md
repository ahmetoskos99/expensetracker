# Expense Tracker App - Architecture & Observability Presentation Guide

**For Datadog SDR Team**
**Date: March 2024**
**Purpose: Understanding how real-world apps are built and monitored**

---

## SLIDE 1: Title & Intro

**Title:** "Building Real Money: The Expense Tracker App"

**Subtitle:** Understanding Modern App Architecture & Observability

**Key Points:**
- We built a complete financial app from scratch
- Shows real-world development: Frontend, Backend, Database, APIs
- Demonstrates why monitoring & observability matter
- Uses technologies companies like Datadog clients use daily

**Speaker Notes:**
"Today we're going to walk through a real application we built - an expense tracker. But more importantly, we're going to show you what goes on behind the scenes when an app is running in production. This is what our customers at Datadog are dealing with daily."

---

## SLIDE 2: What We Built

**Title:** "The Expense Tracker App"

**Visual: Screenshot or description of the app**

**Key Features:**
1. **User Authentication** - Sign up, login securely
2. **Bank Connection** - Connect real bank accounts safely
3. **Transaction Management** - View, categorize expenses
4. **Dashboard** - Visual summary of finances
5. **Real-time Sync** - Automatically pulls new transactions

**Why This App?**
- Demonstrates real-world complexity
- Handles sensitive data (financial info)
- Integrates with external APIs (Plaid)
- Shows security best practices
- Uses the same patterns as SaaS companies

**Speaker Notes:**
"Finance apps are perfect for teaching because they're complex but relatable. Everyone manages money. Plus, handling financial data securely is critical - just like Datadog's customers need to handle their data securely."

---

## SLIDE 3: The Complete Architecture

**Title:** "System Architecture - The Full Picture"

**Diagram:**
```
┌─ React Frontend (Port 3000) ─────────────────┐
│  ├─ Login/Signup Pages                       │
│  ├─ Dashboard with Charts                    │
│  ├─ Transaction Lists                        │
│  └─ Plaid Integration Widget                 │
└────────────────┬────────────────────────────┘
                 │ HTTPS API Calls
                 │
┌────────────────↓────────────────────────────┐
│ Express.js Backend (Port 5000)               │
│  ├─ Authentication Routes                    │
│  ├─ Plaid Integration Service                │
│  ├─ Transaction Processing                   │
│  ├─ Error Handling                           │
│  ├─ Structured Logging                       │
│  └─ Rate Limiting                            │
└────────────────┬────────────────────────────┘
                 │
    ┌────────────┴────────────┐
    ↓                         ↓
PostgreSQL Database    Plaid API
└─────────────────┘    └──────────┘
```

**Key Components:**
- **Frontend**: React app - what users see
- **Backend**: Express.js API - business logic
- **Database**: PostgreSQL - data storage
- **External API**: Plaid - bank account integration

**Speaker Notes:**
"Notice the separation of concerns. The frontend doesn't know how to store data. The backend doesn't render HTML. This separation makes the system more maintainable and observable. Each layer has specific responsibilities."

---

## SLIDE 4: Technology Stack

**Title:** "What Technologies Power This App?"

**Frontend Stack:**
- **React 18** - Build user interfaces
- **React Router** - Navigation between pages
- **Axios** - Make API requests
- **Recharts** - Create charts/visualizations
- **Plaid Link** - Bank account connection widget

**Backend Stack:**
- **Node.js + Express** - API server
- **PostgreSQL** - Relational database
- **Plaid API** - Bank integration
- **JWT** - Secure authentication
- **Winston** - Structured logging
- **Helmet** - Security headers
- **bcryptjs** - Password encryption

**Why These Choices?**
1. **Popular in production** - Companies actually use these
2. **Developer-friendly** - Easy to learn and understand
3. **Observable** - Built with monitoring in mind
4. **Secure** - Industry-standard security practices

**Speaker Notes:**
"Notice we chose popular, well-maintained libraries. This is what real companies do. They don't reinvent the wheel. Now let's dive into how these pieces communicate."

---

## SLIDE 5: How Data Flows - User Authentication

**Title:** "Data Flow #1: User Login"

**Step-by-Step Process:**

1. **User enters email & password in React**
   - Frontend validates input locally
   - Shows "Logging in..." spinner

2. **Frontend sends HTTPS request to Backend**
   ```
   POST /api/auth/login
   {
     "email": "user@example.com",
     "password": "password123"
   }
   ```

3. **Backend validates credentials**
   - Queries database for user
   - Compares password hash (uses bcrypt)
   - Password never stored in plain text!

4. **Backend returns JWT tokens**
   ```
   {
     "accessToken": "eyJhbGc...",
     "refreshToken": "eyJhbGc..."
   }
   ```

5. **Frontend stores tokens in localStorage**
   - Used for future API requests
   - Automatically added to headers

6. **User can now access protected routes**
   - Dashboard, transactions, bank accounts

**Why This Matters for Monitoring:**
- Track failed login attempts → detect brute force attacks
- Monitor login times → database performance issues
- Log authentication events → security audit trail
- Count active sessions → know how many users

**Speaker Notes:**
"This is where monitoring becomes critical. Failed login attempts spike? That's an attack. Login times suddenly increase by 50%? Database issue. This is exactly what Datadog helps companies monitor."

---

## SLIDE 6: How Data Flows - Bank Connection

**Title:** "Data Flow #2: Connecting a Bank Account"

**Complex Multi-Step Process:**

1. **User clicks "Connect Bank"**
   - Frontend calls `/api/plaid/create-link-token`
   - Backend creates a Plaid Link token

2. **Plaid Link Widget Opens**
   - User selects their bank
   - User logs into bank (Plaid handles this securely!)
   - User authorizes the app to access transactions

3. **Plaid returns public token to Frontend**
   - Frontend securely exchanges it with Backend
   - `POST /api/plaid/exchange-token`

4. **Backend exchanges for permanent access token**
   - Only Backend sees the true access token
   - Frontend NEVER handles real credentials

5. **Backend encrypts & stores token**
   - Token encrypted with AES-256
   - Stored in PostgreSQL
   - Only decrypted when needed

6. **Backend fetches initial transactions**
   - Calls Plaid API for last 30 days
   - Stores transactions in database
   - Marks account as "synced"

7. **Frontend displays transactions**
   - Shows balance, recent transactions
   - User can recategorize if needed

**Why This Architecture?**
- **Security**: Real bank credentials never stored
- **Isolation**: Frontend & Backend have different responsibilities
- **Observability**: Each step can be monitored

**What Can Go Wrong? (What to Monitor)**
- Plaid API is slow → users wait longer
- Plaid API fails → transactions don't sync
- Database is full → can't store new transactions
- Network timeout → request hangs
- User has 50 bank accounts → processing takes forever

**Speaker Notes:**
"This is why monitoring is so important. This flow has 7 steps and FIVE external dependencies. If any step fails silently, users have stale data. That's a problem. Datadog helps you see what's happening at each step."

---

## SLIDE 7: Database Schema - Data Organization

**Title:** "How Data is Organized - The Database"

**Three Main Tables:**

**1. Users Table**
```
┌────────────────────────────────────┐
│ Users                              │
├────────────────────────────────────┤
│ id (UUID)          ← Unique Id      │
│ email (STRING)     ← User email     │
│ password_hash      ← Encrypted pwd  │
│ created_at         ← Join date      │
│ updated_at         ← Last update    │
└────────────────────────────────────┘
```

**2. Plaid Accounts Table**
```
┌────────────────────────────────────┐
│ Plaid Accounts                     │
├────────────────────────────────────┤
│ id (UUID)          ← Unique Id      │
│ user_id (FK)       ← Links to user  │
│ access_token       ← Encrypted      │
│ institution_name   ← "Chase Bank"   │
│ account_type       ← "checking"     │
│ last_synced_at     ← Last update    │
└────────────────────────────────────┘
```

**3. Transactions Table**
```
┌────────────────────────────────────┐
│ Transactions                       │
├────────────────────────────────────┤
│ id (UUID)          ← Unique Id      │
│ user_id (FK)       ← Links to user  │
│ plaid_account_id   ← Which account  │
│ amount (DECIMAL)   ← $123.45        │
│ description        ← "Starbucks"    │
│ category           ← "Food"         │
│ transaction_date   ← Date occurred  │
│ created_at         ← Stored date    │
└────────────────────────────────────┘
```

**Key Design Patterns:**
- **Foreign Keys**: Transactions linked to user & account
- **Indexes**: Fast queries on user_id, dates, categories
- **Timestamps**: created_at & updated_at for audit trails
- **Encryption**: Sensitive data (tokens) encrypted at rest

**Queries You Might Ask:**
- "Show me all transactions for this user" ← Uses user_id index
- "How much did user spend on Food?" ← Uses category filter
- "What transactions came in last 30 days?" ← Uses date index

**Speaker Notes:**
"Database design is critical. Good indexes mean queries are fast. Bad design and everything gets slow. That's something Datadog helps you identify - slow database queries."

---

## SLIDE 8: API Endpoints - The Contract

**Title:** "Talking to the Backend - API Endpoints"

**All APIs return consistent JSON format:**

```json
{
  "message": "Success message here",
  "data": { /* actual data */ },
  "error": { /* error info if failed */ }
}
```

**Key Endpoints:**

| Endpoint | What It Does | Example |
|----------|---------|---------|
| POST /auth/login | Login, get JWT tokens | Return: accessToken + refreshToken |
| POST /auth/signup | Register account | Create new user in database |
| GET /auth/me | Get my info | Return current user object |
| POST /plaid/create-link-token | Start bank linking | Return Plaid link token |
| POST /plaid/exchange-token | Link bank account | Store encrypted access token |
| GET /transactions | List my transactions | Return paginated list |
| PUT /transactions/:id | Change category | Update transaction in DB |
| GET /transactions/summary | Dashboard data | Return totals + charts data |

**Important Pattern:**
- All endpoints (except login/signup) require JWT token
- Token sent in header: `Authorization: Bearer <token>`
- Token expires in 15 minutes → refresh endpoint gets new one
- Failed requests return proper HTTP status codes

**What's Observable Here?**
- ✅ Request count per endpoint
- ✅ Success vs failure rates
- ✅ Response time per endpoint
- ✅ Error responses (4xx, 5xx)
- ✅ Failed authentication attempts

**Speaker Notes:**
"Every endpoint is an opportunity to measure performance. Add monitoring to these endpoints and you can see exactly what's slowing down."

---

## SLIDE 9: Security - Protecting Data

**Title:** "Security: Keeping Money Safe"

**Three Layers of Security:**

**Layer 1: Password Security**
```
User Password → bcrypt hashing (salt rounds: 12)
                ↓
                Stored in DB as hash

When user logs in:
User enters password → bcrypt.compare(plaintext, hash)
                      ↓
                      Return true/false
```
- Passwords NEVER stored in plain text
- Each password has unique salt
- Takes ~100ms to hash (intentionally slow to prevent brute force)

**Layer 2: Token Security**
```
Access Token (JWT):
├─ Expires in 15 minutes
├─ Contains user ID & email
├─ Signed with secret key
└─ Sent in Authorization header

Refresh Token:
├─ Expires in 7 days
├─ Used only to get new access token
└─ HttpOnly cookie (can't be stolen by JavaScript)
```

**Layer 3: Sensitive Data Encryption**
```
Plaid Access Token:
User's credentials → NEVER touch frontend
                  ↓
                  Backend receives token
                  ↓
                  AES-256 encryption
                  ↓
                  Stored in database
                  ↓
                  Only decrypted when needed
```

**Protection Against Common Attacks:**

| Attack | Protection | How Monitored |
|--------|-----------|---------------|
| Brute Force | Rate limiting: 5 login attempts/15 min | Alert on spike in 401s |
| SQL Injection | Parameterized queries everywhere | See if queries look weird |
| XSS Attack | React auto-escapes HTML | Monitor for unusual traffic |
| Token Theft | Short expiry + refresh rotation | Track if tokens used from diff IPs |

**Speaker Notes:**
"Security and observability go hand-in-hand. You need both. Monitoring helps you detect when someone IS attacking you. That's critical."

---

## SLIDE 10: Error Handling - What Can Go Wrong?

**Title:** "When Things Break - Error Handling"

**Types of Errors:**

**1. User Errors (4xx Responses)**
```
❌ Invalid email format
❌ Password too short
❌ Wrong password
→ Frontend shows user-friendly message
→ User can retry
```

**2. Server Errors (5xx Responses)**
```
❌ Database connection lost
❌ Plaid API is down
❌ Out of memory
→ Log error with full context
→ Return generic message to user
→ Alert ops team
```

**3. External Service Failures**
```
Plaid API is slow:
├─ Request times out after 10 seconds
├─ Return error to user
├─ Log error with latency
└─ Alert if >5% requests fail

Database transaction fails:
├─ Automatic rollback
├─ Log the error
├─ Retry once
└─ Alert if repeated failures
```

**Example Error Response:**
```json
{
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Invalid email or password",
    "timestamp": "2024-03-20T10:30:45Z"
  }
}
```

**Metrics to Track:**
- Error rate by endpoint
- Most common error types
- Error trends over time
- Impact on user experience

**Speaker Notes:**
"The best code isn't code that doesn't fail - it's code that fails gracefully and tells you about it. That's what logging does. That's what Datadog monitors."

---

## SLIDE 11: Structured Logging - Seeing What's Happening

**Title:** "The Tech Lead's Best Friend: Structured Logging"

**What is Structured Logging?**

Bad (Hard to parse):
```
"User login attempt at 10:30:45, login successful"
"API request took 45 milliseconds"
"Error occurred"
```

Good (Machine-readable):
```json
{
  "timestamp": "2024-03-20T10:30:45Z",
  "level": "info",
  "event": "user_login_success",
  "userId": "uuid-123",
  "method": "POST",
  "endpoint": "/api/auth/login",
  "status": 200,
  "duration_ms": 45,
  "service": "expense-tracker-api",
  "environment": "production"
}
```

**Every API Request Logs:**
```json
{
  "timestamp": "2024-03-20T10:30:45Z",
  "level": "info",
  "message": "API Request",
  "method": "POST",
  "path": "/api/transactions",
  "statusCode": 200,
  "duration_ms": 120,
  "userId": "user-uuid-here",
  "authenticatedCorrectly": true,
  "ip": "192.168.1.1",
  "service": "expense-tracker-api"
}
```

**Plaid Integration Logs:**
```json
{
  "timestamp": "2024-03-20T10:30:45Z",
  "level": "info",
  "event": "plaid_sync_started",
  "userId": "user-uuid",
  "accountId": "account-uuid",
  "transactionsToSync": 45
}

{
  "timestamp": "2024-03-20T10:31:15Z",
  "level": "info",
  "event": "plaid_sync_completed",
  "userId": "user-uuid",
  "accountId": "account-uuid",
  "transactionsSynced": 45,
  "duration_ms": 30000
}
```

**Why This Matters:**
1. **Searchable** - Find logs by userId, endpoint, etc.
2. **Quantifiable** - Calculate average response time
3. **Organized** - Parse by log level: INFO, WARN, ERROR
4. **Traceable** - Follow single user through system

**What You Can Discover:**
- "Which endpoint is slowest?" → Find in logs, check duration_ms
- "Which user is causing errors?" → Filter by userId, check level: ERROR
- "Are Plaid syncs working?" → Look for plaid_sync_completed events
- "What time did error happen?" → Order by timestamp

**Speaker Notes:**
"Logging is your window into what your system is doing. Structured logging makes that window crystal clear. This is what Datadog collects and analyzes."

---

## SLIDE 12: Monitoring the Expense Tracker

**Title:** "What Should We Monitor?"

**Category 1: Application Performance**

```
Metric: Response Time
├─ Track time for each API endpoint
├─ Alert if avg > 200ms
└─ Investigate slow endpoints

Metric: Error Rate
├─ Count 4xx and 5xx responses
├─ Alert if > 1% of requests fail
└─ Log every error with context

Metric: Request Volume
├─ How many requests per minute?
├─ Spike = traffic increase or attack?
└─ Shows growth over time
```

**Category 2: Business Logic**

```
Metric: User Growth
├─ New signups per day
├─ Track registration conversion
└─ See if marketing campaigns work

Metric: Bank Connections
├─ How many accounts linked?
├─ Success rate of Plaid integrations
├─ Failed connections = user pain

Metric: Transaction Syncing
├─ How many transactions synced today?
├─ Are syncs getting stale?
├─ Sync failures = data loss risk
```

**Category 3: External Dependencies**

```
Metric: Plaid API Health
├─ Response time to Plaid
├─ Plaid error rate
├─ Is Plaid down? Alert immediately!

Metric: Database Performance
├─ Query execution time
├─ Connection pool utilization
├─ Slow queries = bottleneck
```

**Category 4: Security**

```
Metric: Failed Logins
├─ Count failed login attempts
├─ Alert if spike (attack?)
├─ Track from which IPs

Metric: Token Refreshes
├─ How often are tokens refreshed?
├─ Sudden spike = might be attack

Metric: Unauthorized Access Attempts
├─ Count 403 responses
├─ Is someone trying to access data they don't own?
└─ Alert on patterns
```

**The Golden Signals (What Google Recommends)**

1. **Latency** - How long do requests take?
2. **Traffic** - How many requests?
3. **Errors** - What % fail?
4. **Saturation** - How close to capacity?

**Example Dashboard:**
```
┌─────────────────────────────────────┐
│ Expense Tracker Dashboard           │
├─────────────────────────────────────┤
│                                     │
│  API Response Time: 85ms ✓          │
│  Error Rate: 0.2% ✓                 │
│  Requests/min: 1,245 ↑              │
│                                     │
│  Plaid Sync Success: 99.8% ✓        │
│  Avg Sync Time: 2.3s ✓              │
│  Failed Logins: 3 ✓                 │
│                                     │
│  Active Users: 342                  │
│  Accounts Linked: 487               │
│  Transactions Today: 12,453         │
│                                     │
└─────────────────────────────────────┘
```

**Speaker Notes:**
"Notice we're not monitoring random things. Every metric connects to either performance, business outcome, or security. That's the art - knowing WHAT to monitor. That's where Datadog expertise comes in."

---

## SLIDE 13: Common Issues & Debugging

**Title:** "When Things Go Wrong - Real Scenarios"

**Scenario 1: Login Takes 10 Seconds**

Problem Solving:
1. Check response time log → 9.8 seconds
2. Check database query log → 9.5 seconds (WHERE IS IT?)
3. Look at query: `SELECT * FROM users WHERE email = 'user@example.com'`
4. Check indexes → No index on email field!
5. Solution: Add index, login now takes 50ms

**Monitored & Fixed With:**
- Log analysis (found slow query)
- Performance metrics (saw the degradation)
- Database monitoring (identified the bottleneck)

---

**Scenario 2: 50% of Plaid Syncs are Failing**

Problem Solving:
1. Check Plaid API health → Plaid reports 99.9% uptime
2. Check logs for error messages → "Authentication failed"
3. Check token rotation logic → Tokens expiring unexpectedly
4. Bug: tokens expire 7 days but we never refresh them
5. Solution: Implement token refresh before expiration

**Monitored & Fixed With:**
- Error rate tracking (found the 50%)
- Logs with error details (saw "auth failed")
- Correlation with Plaid status
- Token lifecycle monitoring

---

**Scenario 3: Database Getting Full**

Problem Solving:
1. Alerts fire: Disk 95% full
2. Check logs → Transactions table growing 100MB/day
3. Analysis: Users with 50+ years of bank history
4. Solution: Archive old transactions, implement retention policy
5. Add monitoring for table size growth

**Monitored & Fixed With:**
- Infrastructure monitoring (disk usage)
- Table size growth alerts
- Query analysis (what's taking space)
- Proactive alerts before failure

---

**Scenario 4: Some Users Can't Login**

Problem Solving:
1. Monitoring shows 401 errors but password looks correct
2. Check logs for user's login attempts
3. See: User logged in from 3 different countries in 10 minutes
4. Theory: Account compromised, token rotation prevented login
5. Solution: Implement ip_whitelist feature, lock suspicious sessions

**Monitored & Fixed With:**
- Error rate tracking by user
- Geographic location tracking
- Session monitoring
- Security-focused logging

**Key Lesson:** In every scenario, monitoring made the problem visible and solvable.

**Speaker Notes:**
"This is the reality of running an app. Things break. Datadog doesn't prevent all problems, but it makes problems visible. Visible problems are fixable. Hidden problems become disasters."

---

## SLIDE 14: Building for Observability

**Title:** "How to Build Apps That Are Easy to Monitor"

**Design Principle 1: Add Context to Every Log**

❌ Bad:
```
"Error occurred"
```

✅ Good:
```
Log entry includes:
- userId (who was affected?)
- timestamp (when?)
- operation (what were they doing?)
- error details (what failed?)
- requestId (trace the whole request)
```

**Design Principle 2: Use Unique IDs**

Every request gets a `requestId`:
```
Request 1: user_login
├─ Log: Creating session → requestId: abc123
├─ Log: Checking password → requestId: abc123
├─ Log: Generating JWT → requestId: abc123
└─ Log: Returning token → requestId: abc123

Then in logs you can trace entire request flow!
```

**Design Principle 3: Fail Visibly**

```
❌ Silent failure:
User connects bank account
Sync gets stuck
User doesn't know
Data is stale

✅ Failing visibly:
User connects bank account
Sync fails for reason X
Log reason with context
Alert ops team
User sees "Sync failed" and can retry
```

**Design Principle 4: Measure External Dependencies**

Every call to Plaid API:
```
{
  "timestamp": "2024-03-20T10:30:45Z",
  "event": "plaid_api_call",
  "operation": "getTransactions",
  "duration_ms": 245,
  "status": 200,
  "userId": "user-uuid",
  "timestamp_sent": "2024-03-20T10:30:44.755Z",
  "timestamp_received": "2024-03-20T10:31:00Z"
}
```

This lets you:
- See Plaid latency over time
- Correlate Plaid slowness with user complaints
- Detect when Plaid service degrades

**Design Principle 5: Alert on Patterns, Not Just Thresholds**

```
❌ Dumb alert:
"Alert if any request takes > 1 second"
Problem: Normal for Plaid requests

✅ Smart alert:
"Alert if login takes > 1 second"
(Because login should be fast)

"Alert if Plaid sync takes > 60s for >10% of requests"
(Plaid is sometimes slow, but not always)
```

**Design Principle 6: Track Both Success Metrics**

Don't just measure failures:
```
Track Successful Syncs:
├─ Transactions synced: 10,245 today
├─ Accounts successfully connected: 35 today
├─ Average sync time: 3.2 seconds
└─ User satisfaction (implicit: things work!)

Track Failures:
├─ Sync failures: 3 today
├─ Failed logins: 5 today
└─ API errors: 12 today
```

**Speaker Notes:**
"Building for observability isn't extra work - it's good engineering. Write your logs as if your future self (or a Datadog customer) will need to debug it. Include context, use IDs, fail visibly, and measure everything."

---

## SLIDE 15: Why This Matters to Datadog Customers

**Title:** "The Real World: What Our Customers Face"

**Typical Customer: FinTech Startup with Expense Tracker App**

**Day 1: Happy Launch Day**
```
Monitoring Dashboard:
├─ Server: ✓ Happy
├─ Database: ✓ Happy
├─ Users: 100 signing up
├─ Plaid: ✓ Connected
└─ Everyone's saying "Awesome app!"
```

**Day 45: First Production Incident**
```
Saturday 3am:
- Alert fires: "Error rate > 5%"
- PagerDuty wakes up engineer
- Engineer checks Datadog
  ├─ Sees: Plaid API is 90% down
  ├─ Sees: Our retry logic is broken
  ├─ Sees: Users getting "Account error" messages
- Engineer: "We need a fallback, this is bad"
- 30 min later: Fixed, users barely noticed
```

**Without Datadog:**
- Engineer: "Why are users complaining?"
- Logs scattered across servers
- 4 hours to diagnose
- 5 hours total downtime
- Users migrating to competitors

**With Datadog:**
- Real-time alert
- Dashboard shows problem instantly
- Logs aggregated and searchable
- Solution in 30 minutes
- Users very happy

---

**Day 120: Scaling Pains**

```
Engineering Meeting:
- CEO: "We're growing 20% per week!"
- Tech Lead: "Our database is now my biggest concern"
- Data: "Query times went from 50ms to 450ms"
- Datadog shows:
    * Slow query: "transactions by user"
    * Queries/sec increased 200%
    * Missing index identified!
- Solution: Add index, back to 60ms
- Growth continues, system handles it
```

---

**Day 200: Security Concerns**

```
Alert: "Failed logins spiked 500% in 1 hour"
- Datadog shows: Attempts from 10 different IPs
- All targeting common usernames
- Brute force attack detected!
- Engineer implements rate limiting
- Attack stopped within minutes
- No compromised accounts
```

**The Pattern:**
1. Something breaks
2. Observability reveals the problem
3. Engineer can fix it quickly
4. Business continues

---

**What Datadog Helps With:**

| Problem | Datadog Solution |
|---------|-----------------|
| "Why is app slow?" | Response time heatmap per endpoint |
| "Which users are affected?" | Filter logs by userId |
| "Is it our problem or Plaid?" | External dependency tracking |
| "When did this break?" | Timeline of errors |
| "How many transactions lost?" | Event count by status |
| "Is the attack ongoing?" | Real-time security metrics |
| "Can we handle 10x traffic?" | Capacity/saturation metrics |
| "What's the root cause?" | Full request trace with context |

**Speaker Notes:**
"This is why Datadog matters. When things break - and they will - observability determines how fast you can fix it. The difference between 30 minutes and 4 hours of downtime is literally worth millions to some companies."

---

## SLIDE 16: Key Takeaways

**Title:** "What We Learned"

**1. Modern Apps Have Layers**
- Frontend (what users see)
- Backend (business logic)
- Database (data storage)
- External APIs (services you depend on)

**2. Each Layer Needs Monitoring**
- Frontend: User experience, errors
- Backend: Response time, errors, resource usage
- Database: Query speed, connection count
- APIs: Response time, error rate, availability

**3. Structured Logging is Powerful**
- Machine-readable = searchable + analyzable
- Context matters (who, what, when, why)
- Helps with debugging, compliance, security

**4. Failures Happen - Plan For It**
- Graceful degradation
- Proper error messages
- Monitoring to catch problems early
- Alerting to wake the right person

**5. Observability is not a Feature**
- It's a requirement for production systems
- Built in from day 1, not added later
- Prevents "flying blind"
- Enables fast problem resolution

**6. Every Metric Tells a Story**
- Response time tells you about performance
- Error rate tells you about reliability
- Request volume tells you about adoption
- Together they tell the story of your system

**Final Thought:**
> "If you can't measure it, you can't improve it."
> - And if you can't observe it, you can't run it in production.

**Speaker Notes:**
"This expense tracker is just an example. But the principles apply to every system. Datadog customers are building payment systems, healthcare apps, e-commerce platforms. They all need the same observability we discussed today. That's what Datadog provides at scale."

---

## SLIDE 17: Next Steps / Q&A

**Title:** "Questions?"

**How to Explore Further:**

1. **See the Code**
   - GitHub repo with all source code
   - Comments explain the "why"
   - Run it locally yourself

2. **Try the App**
   - Live demo at [URL]
   - Playground bank account credentials provided
   - Connect a test account, see transactions sync

3. **Ask Questions Now**
   - "How would you monitor X?"
   - "What if Plaid API goes down?"
   - "How many users before it breaks?"

4. **Contact Sales**
   - If your company needs observability
   - Datadog can monitor all this real-time
   - Custom dashboards for your app

**Key Contacts:**
- Technical questions: [Email]
- Sales inquiry: [Email]
- Trial request: [Website]

---

## Appendix: Detailed Implementation for Engineers

### Architecture Components (Technical)

**JWT Token Flow:**
```
1. User logs in → Backend generates JWT
2. JWT contains: {userId, email, iat (issued at), exp (expiration)}
3. Signed with secret key (HMAC-SHA256)
4. Frontend stores in localStorage
5. Every API request includes: Authorization: Bearer <JWT>
6. Backend verifies signature and expiration
7. If expired, returns 401, frontend refreshes
8. If signature invalid, token tampered with → reject
```

**Plaid Integration Security:**
```
Frontend never sees real Plaid credentials

Flow:
1. Frontend: "I want to connect a bank"
2. Backend: Creates Link Token (temporary, Plaid-issued)
3. Frontend: Opens Plaid Link widget with Link Token
4. User logs into real bank (Plaid handles, Frontend BLIND)
5. User authorizes expense tracker app
6. Plaid: Returns public token to Frontend
7. Frontend: Sends public token to Backend
8. Backend: "I have public token, prove you issued it"
9. Plaid: Validates, returns permanent access token
10. Backend: Encrypts access token, stores in DB
11. Frontend: "It's done!" (never touched real credentials)
```

**Database Transaction Atomicity:**
```
When syncing transactions:

BEGIN TRANSACTION
  ├─ INSERT 45 new transactions
  ├─ UPDATE last_synced_at timestamp
  └─ Either all succeed or all fail
     (No partial sync state)
COMMIT

If any error: ROLLBACK
(All changes undone, database consistent)
```

### Observability Implementation Details

**What Winston Logs:**
```
Every API request log includes:
- timestamp (ISO 8601)
- level (info, warn, error)
- message (human readable)
- method (GET, POST, etc)
- path (/api/endpoint)
- statusCode (200, 401, 500, etc)
- duration (ms)
- userId (if authenticated)
- service (expense-tracker-api)
```

**Query Performance Monitoring:**
```
Each database query logs:
- operation (SELECT, INSERT, UPDATE)
- table (users, transactions, plaid_accounts)
- duration_ms (execution time)
- rowsAffected
- query (parameterized, no values shown)
```

**Plaid API Monitoring:**
```
Each Plaid API call logs:
- operation (getTransactions, accountsGet, etc)
- request_size (bytes)
- response_size (bytes)
- duration_ms
- status (200, 429, 500, etc)
- userId (who triggered it)
```

---

**Presentation Tips:**
- Live demo is powerful - show the app working
- Connect a real test bank account if possible
- Show actual logs from running system
- Have example alerts ready ("Here's what triggers an alert")
- Relate to audience's pain points ("You probably deal with this...")

**Time Allocation (60 min presentation):**
- Intro: 5 min (What we built, why it matters)
- Architecture: 10 min (The layers, tech stack)
- Deep Dive: 20 min (Data flows, monitoring, security)
- Real World: 15 min (Common issues, customer scenarios)
- Q&A: 10 min (Questions and next steps)
