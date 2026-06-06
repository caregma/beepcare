# BeepCare Local Development Guide

This guide helps you run BeepCare locally for development and testing.

## Option 1: Docker (Easiest - No PostgreSQL Installation)

### Prerequisites
- Docker Desktop (download from docker.com)

### Setup

```bash
# Start PostgreSQL in Docker
docker-compose up -d

# Verify database is running
docker ps

# Wait for database to be ready
sleep 10

# Check logs
docker logs beepcare-postgres
```

### Start Backend

```bash
cd backend

# Install dependencies (already done)
npm install

# Start backend
npm run dev
```

You should see:
```
BeepCare API running on http://localhost:5000
```

### Start Frontend (New Terminal)

```bash
cd frontend

# Install dependencies (already done)
npm install

# Start frontend
npm start
```

This opens http://localhost:3000 automatically.

### Test It

1. **Admin Setup:** http://localhost:3000/admin/login
   - Click "Setup" tab
   - Create account (email: admin@test.com, password: Test123!)
   - Click "CREATE ACCOUNT"

2. **Login as Admin:** 
   - Click "Login" tab
   - Enter your email/password
   - Click "LOGIN"

3. **Add Test Data:**
   - Click "Staff Management"
   - Add a clinic (e.g., "Main Clinic")
   - Generate 5 staff codes
   - Add a staff member

4. **Send Test Message:**
   - Click "Send Message"
   - Title: "Test Message"
   - Body: "This is a test message"
   - Urgency: "Urgent"
   - Response: "I Acknowledge"
   - Select role/clinic
   - Click "SEND MESSAGE"

5. **Receive as Staff:** http://localhost:3000/staff/login
   - Enter one of the generated codes
   - Complete profile
   - You should see the message!
   - Click "VIEW"
   - Click "✓ I ACKNOWLEDGE"
   - Message disappears!

6. **View Analytics:**
   - Go back to Admin
   - Click "View All Messages"
   - Click message to see who acknowledged

### Stop Docker

```bash
docker-compose down

# Or keep running in background:
docker-compose down -v  # Remove volumes too
```

---

## Option 2: Local PostgreSQL (If Already Installed)

### Install PostgreSQL

**Mac:**
```bash
brew install postgresql
brew services start postgresql
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get install postgresql postgresql-contrib
sudo systemctl start postgresql
```

**Windows:**
Download from postgresql.org and run installer

### Create Database

```bash
# Connect to PostgreSQL
psql -U postgres

# In psql terminal:
CREATE DATABASE beepcare;
\q

# Load schema
psql -U postgres -d beepcare < backend/schema.sql
```

### Then follow the same steps as Option 1 from "Start Backend" onwards

---

## Troubleshooting

### Docker Issues

**Port already in use:**
```bash
# Kill process on port 5432
lsof -i :5432
kill -9 <PID>

# Or change port in docker-compose.yml
# Change "5432:5432" to "5433:5432"
```

**Database not initializing:**
```bash
# Remove volumes and restart
docker-compose down -v
docker-compose up -d
sleep 10
docker logs beepcare-postgres
```

**Can't connect to database:**
```bash
# Verify database is running
docker ps

# Check logs
docker logs beepcare-postgres

# Restart if needed
docker restart beepcare-postgres
```

### Backend Issues

**Port 5000 already in use:**
```bash
lsof -i :5000
kill -9 <PID>

# Or change PORT in backend/.env
```

**Can't find modules:**
```bash
cd backend
rm -rf node_modules package-lock.json
npm install
npm run dev
```

**Database connection error:**
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```
- Make sure Docker is running: `docker ps`
- Make sure database started: `docker-compose up -d`
- Check .env DB credentials match docker-compose.yml

### Frontend Issues

**Port 3000 already in use:**
```bash
lsof -i :3000
kill -9 <PID>
npm start
```

**Can't connect to backend:**
```bash
# Verify backend is running
curl http://localhost:5000/api/health

# Check proxy in frontend/package.json
# Should be: "proxy": "http://localhost:5000"

# Clear cache
rm -rf frontend/node_modules
npm install
npm start
```

### Login Issues

**Can't login as admin:**
- Make sure you created an account first (Setup tab)
- Check email/password are correct
- Check JWT_SECRET in .env is set

**Can't login as staff:**
- Make sure admin generated codes first
- Check 4-digit code is exactly 4 digits
- Check staff is marked as active

---

## Development Tips

### Hot Reload

Both backend and frontend support hot reload:
- **Backend:** Uses `nodemon` - restarts on file save
- **Frontend:** React's dev server - updates on file save

### Database Reset

```bash
# If you need to reset database
docker-compose down -v
docker-compose up -d

# Wait for init
sleep 10

# Verify
docker exec beepcare-postgres psql -U postgres -d beepcare -c "SELECT COUNT(*) FROM users;"
```

### Testing API Directly

```bash
# Login
curl -X POST http://localhost:5000/api/auth/staff-login \
  -H "Content-Type: application/json" \
  -d '{"code":"0000"}'

# Get token from response, then:
curl http://localhost:5000/api/messages/unacknowledged \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Environment Variables

**Backend (.env):**
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=beepcare
DB_USER=postgres
DB_PASSWORD=postgres
JWT_SECRET=dev-secret
```

**Frontend:**
- No .env needed for local (uses proxy in package.json)
- REACT_APP_API_URL only needed in production

### Logs

```bash
# Backend logs (in backend terminal)
npm run dev

# Frontend logs (in frontend terminal)
npm start

# Database logs (if using Docker)
docker logs beepcare-postgres

# Watch backend logs
docker logs -f beepcare-postgres
```

---

## Next Steps

Once local testing is working:
1. Customize features (add more roles, clinic types, etc.)
2. Test all flows end-to-end
3. Configure Twilio for SMS testing
4. Deploy to production (see DEPLOY.md)

---

## Database Inspection

```bash
# Connect to database
psql -U postgres -d beepcare

# Useful queries:
\dt                                    # List all tables
SELECT * FROM users;                   # View all users
SELECT * FROM messages;                # View all messages
SELECT * FROM acknowledgments;         # View acknowledgments
SELECT * FROM staff_codes;             # View staff codes

# Exit
\q
```

---

## Need Help?

1. Check error messages in terminal logs
2. Verify Docker/PostgreSQL is running
3. Check .env file has correct values
4. Clear caches: `rm -rf node_modules && npm install`
5. Restart everything: `docker-compose down && docker-compose up -d`
