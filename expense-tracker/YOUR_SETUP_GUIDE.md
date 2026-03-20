# 🎯 Your Personalized Setup Guide
**GitHub Username:** `ahmetoskos99`

---

## Step 1: Create GitHub Repository

**Go to:** https://github.com/new

Fill in:
- **Repository name:** `expense-tracker`
- **Description:** (optional) "Personal finance app with bank integration"
- **Public** ← Important! (so you get free Codespaces)
- Skip "Initialize with README"

Click **"Create repository"**

**You'll see a page that says:** "Quick setup — if you've done this kind of thing before"

---

## Step 2: Upload Your Code

**Go to:** github.com/ahmetoskos99/expense-tracker

You'll see an empty repo. Click the **"Code"** button (green, top right).

Under "Quick setup", look for **"Upload an existing file"** ← Click this link

OR click the button that says **"uploading an existing file"**

### Upload Method 1: Drag & Drop (FASTEST)

1. Open **Finder** on your Mac
2. Navigate to `/Users/ahmet.karatas`
3. Find folder `expense-tracker`
4. **Drag the entire folder** into the GitHub upload area
5. Scroll down, click **"Commit changes"**
6. ✅ Done! Your code is now on GitHub

### Upload Method 2: Web Interface

1. Click **"Add file"** → **"Upload files"**
2. Click **"choose your files"**
3. Navigate to your project folders and select all files
4. Click **"Commit changes"**

---

## Step 3: Create Codespaces

**Go to:** github.com/ahmetoskos99/expense-tracker

(After your code is uploaded)

1. Click the green **"Code"** button (top right)
2. Click the **"Codespaces"** tab
3. Click **"Create codespace on main"**
4. **Wait 2-3 minutes** ⏳ (Codespaces is setting up)

You'll see:
```
Setting up your codespace...
- Installing necessary tools
- Cloning repository
- Running setup script
- Starting development server
```

When it's done, VS Code opens in your browser! ✅

---

## Step 4: Run Your App

**In the Codespaces terminal (bottom of screen):**

```bash
cd backend && npm run dev
```

Wait for it to say: `✅ Server running on port 5000`

**Open a NEW terminal:**
- Click the **"+"** button next to the terminal tab

```bash
cd frontend && npm start
```

Wait for it to say: `Compiled successfully!`

---

## Step 5: View Your App! 🎉

Look for a popup that says:
```
Port 3000 is now forwarding
Open in Browser
```

Click **"Open in Browser"**

### You should see:
- 💰 Expense Tracker logo
- **Login** form
- "Sign up here" link

### Test it:
1. Click "Sign up here"
2. Email: `test@example.com`
3. Password: `testpassword123`
4. Click "Sign Up"
5. See the dashboard! ✅

---

## If You Get Stuck

### "Port 3000 isn't opening"
1. Click the **"Ports"** tab at the bottom
2. You should see:
   - Frontend: 3000
   - Backend API: 5000
3. Right-click port 3000 → "Open in Browser"

### "npm: command not found"
- Codespaces is still loading
- Wait 30 seconds
- Refresh browser (F5)

### "Cannot connect to database"
- This shouldn't happen (auto-setup)
- But if it does, in new terminal:
  ```bash
  psql -U postgres -c "CREATE DATABASE expense_tracker;"
  ```

### "Setup is taking too long"
- Normal! Can take 3-5 minutes first time
- Check the setup log (scroll up in terminal)
- Look for the setup.sh output

---

## You Now Have:

✅ Code on GitHub (github.com/ahmetoskos99/expense-tracker)
✅ Codespaces environment running (VS Code in browser)
✅ Node.js & PostgreSQL installed automatically
✅ All npm packages installed
✅ Database created and ready
✅ `.env` files with default values created
✅ App running on port 3000
✅ Backend running on port 5000

---

## Share With Your Team!

Once it's running, you can:
1. Send them: `github.com/ahmetoskos99/expense-tracker`
2. They can click "Code" → "Codespaces" → "Create"
3. They see your app running!

---

## Next: Explore & Learn!

### View Your Code
- Left sidebar shows all files
- Double-click any file to edit
- Changes auto-reload in browser!

### Edit the App
Try changing something in `frontend/src/pages/Home.jsx`:
- Find the word "Dashboard"
- Change it to something else
- Browser reloads automatically
- See your change!

### Create Presentation
- Open `PRESENTATION_GUIDE.md` to see 17 slides
- Share the GitHub link with colleagues
- Show them how apps are built

---

## Save Time/Money

Codespaces runs in the cloud:
- ✅ 60 free hours/month (plenty!)
- ✅ Stop when not using (saves hours!)
- ✅ Resume later (code still there)

To stop: Top right → "Stop current codespace"

---

## Your GitHub URLs

- **Repository:** github.com/ahmetoskos99/expense-tracker
- **Codespaces:** github.com/ahmetoskos99/expense-tracker → Code → Codespaces

---

## Ready?

**Follow these 5 steps:**

1. Go to https://github.com/new
2. Create repo named `expense-tracker` (Public)
3. Upload your code (drag-drop the folder)
4. Create Codespaces
5. Run:
   ```bash
   cd backend && npm run dev    # Terminal 1
   cd frontend && npm start      # Terminal 2
   ```

**Then open port 3000 in browser**

**You'll see your app running!** 🚀

---

**Let me know once you start uploading and I can help if anything goes wrong!**

Questions? Ask me! 💪
