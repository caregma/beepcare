# BeepCare Deployment Guide

This guide walks you through deploying BeepCare to production using **Heroku** (backend) and **Vercel** (frontend).

## Prerequisites

1. Heroku account (heroku.com)
2. Vercel account (vercel.com)
3. GitHub account (for easy deployment)
4. Twilio account with API credentials

## Part 1: Deploy Backend to Heroku

### Step 1: Create Heroku App

```bash
# Install Heroku CLI if you haven't
# Mac: brew tap heroku/brew && brew install heroku

# Login to Heroku
heroku login

# Create app (replace with your app name)
heroku create beepcare-backend
```

### Step 2: Create Heroku PostgreSQL Database

```bash
# Add PostgreSQL addon (free tier available)
heroku addons:create heroku-postgresql:hobby-dev -a beepcare-backend

# Get database URL
heroku config:get DATABASE_URL -a beepcare-backend
```

This gives you a database URL like: `postgres://user:password@host:port/dbname`

### Step 3: Set Environment Variables

```bash
heroku config:set -a beepcare-backend \
  DB_HOST=your-host-from-url \
  DB_PORT=5432 \
  DB_NAME=your-dbname \
  DB_USER=your-user \
  DB_PASSWORD=your-password \
  JWT_SECRET=your-secure-random-string-here \
  TWILIO_ACCOUNT_SID=your-twilio-sid \
  TWILIO_AUTH_TOKEN=your-twilio-token \
  TWILIO_PHONE_NUMBER=+1234567890 \
  NODE_ENV=production \
  FRONTEND_URL=https://your-frontend-url.vercel.app
```

### Step 4: Run Database Migration

```bash
# This creates all tables
heroku run "psql $DATABASE_URL < backend/schema.sql" -a beepcare-backend
```

### Step 5: Deploy Backend

```bash
# From project root
git push heroku main

# Or if not using GitHub:
# git remote add heroku https://git.heroku.com/beepcare-backend.git
# git push heroku main
```

### Step 6: Verify Backend

```bash
# Check logs
heroku logs --tail -a beepcare-backend

# Test API
curl https://beepcare-backend.herokuapp.com/api/health
```

You should see: `{"status":"OK","message":"BeepCare API is running"}`

---

## Part 2: Deploy Frontend to Vercel

### Step 1: Prepare Frontend

```bash
cd frontend

# Create .env.production.local with backend URL
echo "REACT_APP_API_URL=https://beepcare-backend.herokuapp.com/api" > .env.production.local
```

### Step 2: Deploy to Vercel

**Option A: Using Vercel CLI**

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
cd frontend
vercel

# Follow prompts:
# - Link to existing project or create new
# - Set project name: beepcare-frontend
# - Framework: Create React App
# - Root directory: ./frontend (if running from project root)
```

**Option B: Using GitHub (Recommended)**

1. Push code to GitHub:
   ```bash
   git remote add origin https://github.com/yourusername/beepcare.git
   git push -u origin main
   ```

2. Go to vercel.com, click "New Project"
3. Import from GitHub
4. Select your BeepCare repository
5. Configure:
   - Framework: Create React App
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Output Directory: `build`
   - Environment Variables:
     - `REACT_APP_API_URL` = `https://beepcare-backend.herokuapp.com/api`

### Step 3: Verify Frontend

Visit your Vercel URL. You should see:
- Staff login page
- Admin login page
- All UI should be responsive

---

## Part 3: Test Production

### Test Staff Flow
1. Go to `https://your-frontend-url.vercel.app/admin/login`
2. Create admin account
3. Generate staff codes
4. Go to staff login
5. Login with code
6. Complete profile
7. Send test message from admin
8. Acknowledge as staff

### Test SMS (if Twilio configured)
Staff should receive SMS notifications when messages arrive.

---

## Part 4: Custom Domain Setup (Optional)

### Heroku Custom Domain

```bash
heroku domains:add api.yourdomain.com -a beepcare-backend

# Update DNS CNAME in your domain registrar
# CNAME: api.yourdomain.com -> beepcare-backend.herokuapp.com
```

### Vercel Custom Domain

1. Go to Vercel project settings
2. Go to "Domains"
3. Add your domain (e.g., `yourdomain.com`)
4. Update DNS CNAME in domain registrar

---

## Part 5: SSL/HTTPS

**Heroku:** Automatic with `*.herokuapp.com` domain

**Vercel:** Automatic with Vercel domain, included with custom domain

---

## Monitoring & Logs

### Heroku Logs
```bash
heroku logs --tail -a beepcare-backend
heroku logs --ps web -a beepcare-backend
```

### Vercel Logs
- Go to project → Deployments → Click deployment → View Build Logs

---

## Troubleshooting

### Backend won't start
```bash
# Check logs
heroku logs --tail -a beepcare-backend

# Check environment variables
heroku config -a beepcare-backend

# Restart app
heroku restart -a beepcare-backend
```

### Database connection error
```bash
# Verify database is running
heroku pg:info -a beepcare-backend

# Check DATABASE_URL
heroku config:get DATABASE_URL -a beepcare-backend
```

### Frontend can't reach backend
- Check REACT_APP_API_URL in Vercel environment variables
- Verify backend is running: `curl https://your-backend.herokuapp.com/api/health`
- Check CORS is enabled in backend/server.js (should be)

### SMS not sending
- Verify Twilio credentials
- Check Twilio account has active trial/credits
- Verify phone numbers include country code

---

## Scaling & Performance

### Scale Backend (Heroku)
```bash
heroku ps:scale web=2 -a beepcare-backend
```

### Database Backups
```bash
# Automatic daily backups with Heroku Postgres
# Manual backup
heroku pg:backups:capture -a beepcare-backend

# Restore from backup
heroku pg:backups:restore <backup-id> -a beepcare-backend
```

---

## Security Checklist

- [ ] JWT_SECRET is a secure random string
- [ ] All environment variables set (no defaults exposed)
- [ ] HTTPS enabled (automatic with Heroku/Vercel)
- [ ] Database password is strong
- [ ] Twilio API token is not exposed
- [ ] CORS allows only your frontend domain (optional but recommended)
- [ ] Database backups enabled (automatic on Heroku)

---

## Update Deployment

### Backend
```bash
git add .
git commit -m "Update message"
git push heroku main
```

### Frontend
```bash
# If using Vercel CLI
vercel

# If using GitHub
git push origin main
# Vercel auto-deploys on git push
```

---

## Costs

**Monthly Estimate (as of 2024):**
- Heroku: $7/month (web dyno) + $9/month (database)
- Vercel: Free tier (includes generous limits)
- Twilio: $0.01-0.05 per SMS
- **Total: ~$16-20/month for small clinic**

Scales linearly with usage.

---

## Support

For issues:
1. Check Heroku logs: `heroku logs --tail`
2. Check Vercel build logs in dashboard
3. Verify all environment variables are set
4. Check that database schema was applied
