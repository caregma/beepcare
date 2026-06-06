# BeepCare Setup Guide

This guide walks you through setting up BeepCare from scratch.

## Step 1: Install Dependencies

### Global Dependencies
- Node.js 16+ (download from nodejs.org)
- PostgreSQL 12+ (download from postgresql.org)

### Verify Installation
```bash
node --version   # Should be 16+
npm --version    # Should be 8+
psql --version   # Should be 12+
```

## Step 2: Create Database

```bash
# Open PostgreSQL
psql -U postgres

# In psql:
CREATE DATABASE beepcare;
\q

# Load schema
psql -U postgres -d beepcare < /Users/ron/Desktop/BeepCare/backend/schema.sql

# Verify (should show tables)
psql -U postgres -d beepcare -c "\dt"
```

## Step 3: Setup Backend

```bash
cd /Users/ron/Desktop/BeepCare/backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env and add:
# - Database credentials (user: postgres, password: postgres)
# - Twilio credentials (from Twilio console)
# - JWT_SECRET (any random string)

nano .env

# Start backend
npm run dev
```

You should see:
```
BeepCare API running on http://localhost:5000
```

## Step 4: Setup Frontend

In a NEW terminal window:

```bash
cd /Users/ron/Desktop/BeepCare/frontend

# Install dependencies
npm install

# Start frontend
npm start
```

This will automatically open http://localhost:3000 in your browser.

## Step 5: First Time Setup

### Create Admin Account
1. Go to http://localhost:3000/admin/login
2. Click "Setup" tab
3. Enter email, password, first name, last name
4. Click "CREATE ACCOUNT"

### Login as Admin
1. Click "Login" tab
2. Enter your email and password
3. Click "LOGIN"

### Add Clinics
1. Go to "Staff Management"
2. Add clinics (e.g., "Clinic 1 - Main Street", "Clinic 2 - Downtown")

### Generate Staff Codes
1. Still in Staff Management
2. Click "Generate Codes"
3. Generate 10-20 codes
4. Copy codes and distribute to staff

### Add Staff Members
1. In Staff Management, click "+ Add Staff"
2. Fill in: First Name, Last Name, Role, Clinic
3. Click "ADD STAFF MEMBER"

## Step 6: Test as Staff

### Login as Staff
1. Go to http://localhost:3000/staff/login
2. Enter one of the generated 4-digit codes
3. Click "LOGIN"
4. Complete profile (name, role, clinic)
5. You'll see the dashboard

### Send a Test Message
1. Go back to Admin Dashboard (open new tab, http://localhost:3000/admin/login)
2. Click "Send Message"
3. Fill in:
   - Title: "Test Training"
   - Body: "Please complete your training"
   - Urgency: "Urgent"
   - Response: "I Acknowledge"
   - Select role/clinic to send to
4. Click "SEND MESSAGE"

### Receive and Acknowledge
1. Go back to Staff tab
2. Refresh dashboard
3. You should see the message
4. Click "VIEW"
5. Read the message
6. Click "✓ I ACKNOWLEDGE"
7. Message disappears!

## Troubleshooting

### PostgreSQL Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```
- PostgreSQL not running
- Start it: `brew services start postgresql` (Mac) or `sudo service postgresql start` (Linux)

### Port Already in Use
```
Error: listen EADDRINUSE :::5000
```
- Kill process on port 5000: `lsof -i :5000` then `kill -9 <PID>`

### npm install fails
```
rm -rf node_modules package-lock.json
npm install
```

### Twilio SMS not working
- Check credentials in .env are correct
- Verify phone numbers include country code (+1 for US)
- Check Twilio account has active trial or credits

### Frontend can't connect to backend
- Ensure backend is running (you should see the API message)
- Check proxy in frontend/package.json: `"proxy": "http://localhost:5000"`
- Clear browser cache

## Next Steps

### Customize for Your Clinic
1. Add real clinic names
2. Add real staff members
3. Adjust roles if needed
4. Test SMS notifications with real phone numbers

### Deploy to Production
See README.md for deployment instructions to Heroku

### Security Setup
- Change JWT_SECRET to a secure random string
- Use environment variables for all secrets
- Set up HTTPS in production
- Enable rate limiting

## Support

Check the main README.md for more information.
