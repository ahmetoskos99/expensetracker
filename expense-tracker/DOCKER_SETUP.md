# Docker Setup Guide - Run Everything with One Command

Docker bundles everything (Node.js, PostgreSQL, npm) into containers. No installation needed after Docker Desktop!

## Prerequisites

1. **Install Docker Desktop** - https://www.docker.com/products/docker-desktop
   - Download for Mac (choose your chip: Intel or Apple Silicon)
   - Open the installer and drag Docker to Applications
   - Launch Docker from Applications (runs in background)

2. **Verify Docker is installed:**
   ```bash
   docker --version
   docker ps
   ```

## Run the Entire App (One Command!)

```bash
cd /Users/ahmet.karatas/expense-tracker
docker-compose up
```

That's it! Docker will:
- ✅ Start PostgreSQL database (no installation needed!)
- ✅ Install Node.js in container
- ✅ Install backend dependencies
- ✅ Install frontend dependencies
- ✅ Start backend API on http://localhost:5000
- ✅ Start frontend on http://localhost:3000

**Your app is ready at:** http://localhost:3000

## First Time Setup (Takes ~2-3 minutes)

When you run `docker-compose up` for the first time:
1. Docker downloads Node.js image (~200MB)
2. Docker downloads PostgreSQL image (~150MB)
3. Dependencies install (backend npm packages)
4. Dependencies install (frontend npm packages)
5. Servers start

You'll see lots of logs - this is normal! Once you see:
```
Backend running on port 5000
Frontend opened at http://localhost:3000
```

It's ready!

## Basic Docker Commands

### Run Everything
```bash
docker-compose up
```

### Run in Background
```bash
docker-compose up -d
```

### Stop Everything
```bash
docker-compose down
```

### View Logs
```bash
docker-compose logs -f
```

### Rebuild (after code changes)
```bash
docker-compose up --build
```

### Clean Everything (reset database)
```bash
docker-compose down -v
```

## Test It's Working

Once running, test in another terminal:

```bash
# Check health
curl http://localhost:5000/api/health

# Should return:
# {"status":"ok","timestamp":"...","environment":"development"}
```

## Access the App

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000/api
- **Database:** localhost:5432 (PostgreSQL)

## Troubleshooting

### "docker-compose: command not found"
- Make sure Docker Desktop is running (check Applications folder)
- Restart terminal after installing Docker

### "Cannot connect to Docker daemon"
- Open Docker Desktop from Applications folder

### Database won't start
```bash
# Clean and restart
docker-compose down -v
docker-compose up
```

### Need to see what's running
```bash
docker ps
```

### Want to access database directly
```bash
docker-compose exec postgres psql -U postgres -d expense_tracker
```

## File Locations Inside Containers

- Backend code: `/app/src/` (synced with your local `backend/src/`)
- Frontend code: `/app/src/` (synced with your local `frontend/src/`)
- Database data: Stored in Docker volume (survives restarts)
- Logs: Sent to terminal/console

## Pro Tips

1. **Code changes auto-reload** - Edit `frontend/src/` or `backend/src/` and changes appear instantly
2. **Keep terminal open** - See logs in real-time
3. **Press Ctrl+C** to stop all containers
4. **`docker-compose up -d`** runs in background (doesn't tie up terminal)

## Next Steps

1. Install Docker Desktop
2. Run: `docker-compose up`
3. Open: http://localhost:3000
4. Sign up and test the app!

That's all you need! No Node.js, no PostgreSQL, no Homebrew - just Docker. 🐳
