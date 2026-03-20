# 🚀 GitHub Codespaces Setup - Run App in Browser!

## What is GitHub Codespaces?
A full development environment that runs **in your browser** - no installation needed!
- ✅ Node.js pre-installed
- ✅ PostgreSQL pre-installed
- ✅ VS Code editor
- ✅ Your code runs here
- ✅ Free for 60 hours/month

---

## Step-by-Step Setup (10 minutes total)

### Step 1: Create GitHub Account (2 min)
1. Go to https://github.com/signup
2. Enter email, create password
3. Verify email
4. ✅ Done!

### Step 2: Create GitHub Repository (2 min)
1. Go to https://github.com/new
2. **Repository name:** `expense-tracker`
3. **Description:** "Personal finance app with bank integration"
4. **Public** (so you can use free Codespaces)
5. **Skip** "Initialize with README"
6. Click **"Create repository"**
7. ✅ You now have an empty repo

### Step 3: Upload Your Code (3 min)

#### Option A: Upload via Web (Easiest!)

1. Go to your new repository (github.com/your-username/expense-tracker)
2. Click green **"Code"** button
3. Click **"Upload files"**
4. Drag and drop the entire `/Users/ahmet.karatas/expense-tracker` folder
   - Or click "choose your files"
   - Select all files and folders
5. At bottom, click **"Commit changes"**
6. ✅ Code is now on GitHub!

#### Option B: Using GitHub Web UI (Alternative)

1. Click **"Add file"** → **"Create new file"**
2. Type file path like `backend/package.json`
3. Copy-paste file contents
4. Click **"Commit new file"**
5. Repeat for each file
6. ✅ All files uploaded

*Note: Option A (drag-drop upload) is faster!*

### Step 4: Create GitHub Codespaces (1 min)

1. Go to your repo: github.com/your-username/expense-tracker
2. Click green **"Code"** button
3. Click **"Codespaces"** tab
4. Click **"Create codespace on main"**
5. **Wait 2-3 minutes** for Codespaces to start
6. ✅ VS Code opens in browser!

### Step 5: Run Your App (2 min)

**In the Codespaces terminal:**

```bash
# Terminal 1 - Start Backend
cd backend
npm run dev
```

**Open a new terminal:**
- Click **"+"** button next to terminal tab

```bash
# Terminal 2 - Start Frontend
cd frontend
npm start
```

**View Your App:**
- Codespaces automatically detects port 3000
- Click **"Open in Browser"** when it appears
- 🎉 Your app is running!

---

## What Happens Automatically

When you create Codespaces:
1. ✅ Node.js installed
2. ✅ PostgreSQL started
3. ✅ Database created
4. ✅ All npm packages installed
5. ✅ .env files created with test values
6. ✅ Everything ready to run!

---

## Ports Available

After starting the servers:
- **Frontend:** http://localhost:3000 (Click "Open in Browser")
- **Backend API:** http://localhost:5000/api
- **Database:** PostgreSQL on localhost:5432

---

## Test It Works

1. Sign up: `test@example.com` / `testpassword123`
2. See dashboard
3. Click "Connect Bank Account" (uses Plaid sandbox)
4. View transactions

---

## Using Codespaces Tips

### Code Changes Auto-Reload
- Edit `frontend/src/App.jsx`
- Browser refreshes automatically
- No restart needed!

### Keep Terminal Visible
- Terminal shows logs in real-time
- See errors immediately
- Press `Ctrl+C` to stop a process

### Multiple Terminals
- Click **"+"** to open new terminal
- Run backend in one, frontend in another

### Stop Codespaces
- Click **"Stop current codespace"** (saves resources)
- Come back anytime - your state is preserved!

---

## Troubleshooting

### "Command not found: npm"
- Wait 30 seconds for setup to complete
- Refresh browser (F5)

### "Port 3000 not forwarding"
- Click "Ports" tab at bottom
- Should show Frontend: 3000
- Click the URL link

### "Database connection failed"
- This shouldn't happen - PostgreSQL auto-starts
- But if it does: `psql -U postgres` in new terminal

### "npm start hangs"
- This is normal for React
- Wait 30-60 seconds while webpack builds
- Watch for "Compiled successfully"

---

## Stop & Resume

### Stop Codespace (Save Hours)
```
Click "Stop current codespace"
```
- Stops the environment
- Preserves all your work
- Come back later and resume!

### Resume Codespace
- Go to github.com/your-username/expense-tracker
- Click "Code" → "Codespaces"
- Click "Resume"
- 30 seconds to load
- Everything is still there!

---

## Free Hours

You get **60 free hours per month**:
- Each Codespace uses ~1-2 hours/month if kept open 8 hours/day
- Stop when not using (saves hours!)
- Way more than enough for learning

---

## Share with Your Team

Once live, you can:
1. Share the GitHub link
2. Share a live Codespaces URL
3. They can fork and run it themselves!

---

## Summary

| Step | Time | What You Do |
|------|------|-----------|
| 1 | 2 min | Create GitHub account |
| 2 | 2 min | Create GitHub repo |
| 3 | 3 min | Upload your code |
| 4 | 1 min | Click "Create Codespaces" |
| 5 | 2-3 min | Codespaces loads |
| 6 | 2 min | Run `npm run dev` + `npm start` |
| **Total** | **12-15 min** | **App running in browser** ✅ |

---

## You're Ready! 🚀

1. Go to https://github.com/signup
2. Create account
3. Create repo at https://github.com/new
4. Upload code (drag-drop)
5. Create Codespaces
6. Wait for it to load
7. Run `cd backend && npm run dev` in terminal 1
8. Run `cd frontend && npm start` in terminal 2
9. Click port 3000 link
10. See your app! 🎉

**That's it! No installation, no company laptop restrictions, just your app in the browser!**

Need help with any step? Let me know! 💪
