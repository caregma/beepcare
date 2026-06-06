# BeepCare - Priority Message & Acknowledgment System

**Signal Over Noise. Healthcare Teams That Actually Respond.**

BeepCare is a lightweight, HIPAA-conscious priority communication layer for healthcare teams. It ensures critical messages are delivered, read, and acknowledged with full transparency and accountability.

## Features

### Staff/Receiver Experience
- ✓ Simple 4-digit code login (no passwords)
- ✓ Minimal profile setup (name, role, clinic)
- ✓ Full-screen message modal (can't dismiss without action)
- ✓ Forced acknowledgment (message disappears after response)
- ✓ SMS push notifications
- ✓ Message history for reference
- ✓ Clean, distraction-free interface

### Admin/Sender Experience
- ✓ Send priority messages with custom response types
- ✓ Define urgency levels (Critical, Urgent, Standard)
- ✓ Target by role, clinic, or specific staff
- ✓ Real-time acknowledgment tracking
- ✓ Response rate analytics
- ✓ Send reminders to non-responders
- ✓ Staff management (add, disable, manage codes)
- ✓ Compliance audit trail

## Tech Stack

**Backend:**
- Node.js + Express.js
- PostgreSQL database
- Twilio SMS integration
- JWT authentication

**Frontend:**
- React 18
- React Router
- Axios (API client)
- Pure CSS (no frameworks)

## Quick Start

### Prerequisites
- Node.js 16+
- PostgreSQL 12+
- Twilio account (free trial available)

### 1. Setup Database

```bash
# Create PostgreSQL database
createdb beepcare

# Load schema
psql beepcare < backend/schema.sql
```

### 2. Setup Backend

```bash
cd backend
npm install

# Create .env file
cp .env.example .env

# Edit .env with your database and Twilio credentials
nano .env

# Start backend
npm run dev
```

Backend will run on `http://localhost:5000`

### 3. Setup Frontend

```bash
cd frontend
npm install

# Start frontend
npm start
```

Frontend will open on `http://localhost:3000`

## Configuration

### .env Variables (Backend)

```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=beepcare
DB_USER=postgres
DB_PASSWORD=postgres
PORT=5000
NODE_ENV=development
JWT_SECRET=your-secret-key
TWILIO_ACCOUNT_SID=your-account-sid
TWILIO_AUTH_TOKEN=your-auth-token
TWILIO_PHONE_NUMBER=+1234567890
FRONTEND_URL=http://localhost:3000
```

## Getting Started

### First Time Setup

1. **Start both backend and frontend**
2. **Go to http://localhost:3000/admin/login**
3. **Click "Setup" tab to create your first admin account**
4. **Login with your email and password**
5. **Add clinics** (Admin Dashboard → Staff Management)
6. **Generate staff codes** (Admin Dashboard → Staff Management → Generate Codes)
7. **Add staff members** or give them the codes to login

### For Staff

1. **Go to http://localhost:3000/staff/login**
2. **Enter 4-digit code** (provided by admin)
3. **Complete profile** (name, role, clinic)
4. **View and acknowledge messages**

## API Endpoints

### Auth
- `POST /api/auth/staff-login` - Staff login with 4-digit code
- `POST /api/auth/admin-login` - Admin login
- `GET /api/auth/check-profile` - Check if profile complete
- `POST /api/auth/complete-profile` - Complete staff profile

### Messages (Staff)
- `GET /api/messages/unacknowledged` - Get pending messages
- `GET /api/messages/history` - Get acknowledged messages
- `POST /api/messages/acknowledge` - Acknowledge a message

### Messages (Admin)
- `POST /api/messages/send` - Send a message
- `GET /admin/messages` - Get all sent messages
- `GET /admin/messages/tracking` - Track message responses

### Admin
- `POST /admin/generate-codes` - Generate staff codes
- `GET /admin/staff` - Get all staff
- `POST /admin/staff` - Add staff member
- `POST /admin/staff/disable` - Disable staff
- `POST /admin/messages/reminder` - Send reminder
- `GET /admin/clinics` - Get clinics
- `POST /admin/clinics` - Add clinic
- `GET /admin/roles` - Get roles

## Database Schema

### Users
- Stores staff and admin users
- Includes role and clinic associations
- Activity tracking (created_at, updated_at)

### Staff Codes
- 4-digit login codes
- Linked to users
- Can be disabled/reset

### Messages
- Priority messages with urgency levels
- Support custom response types
- Deadline tracking

### Message Recipients
- Maps messages to staff who should receive them
- Allows targeting by role/clinic

### Acknowledgments
- Records staff responses
- Timestamps and response text
- Audit trail for compliance

## Deployment

### Deploy to Heroku

```bash
# Create Heroku app
heroku create your-app-name

# Set environment variables
heroku config:set DB_HOST=... TWILIO_ACCOUNT_SID=... etc

# Deploy
git push heroku main
```

### Deploy Frontend to Vercel

```bash
npm install -g vercel
cd frontend
vercel
```

## HIPAA Compliance Notes

- ✓ No patient data stored in messages
- ✓ All communication is internal staff-only
- ✓ Audit trail of all messages and responses
- ✓ Encrypted connections (HTTPS in production)
- ✓ Staff authentication required
- ✓ No message reply/chat features (keeps scope minimal)

For full HIPAA compliance in production:
- Use HIPAA-compliant hosting (AWS GovCloud, Azure Healthcare)
- Sign Business Associate Agreements with Twilio
- Enable encryption at rest and in transit
- Implement role-based access control

## Troubleshooting

### Backend won't start
```bash
# Check PostgreSQL is running
psql -U postgres -d beepcare

# Check port is available
lsof -i :5000

# Check environment variables
cat .env
```

### SMS not sending
- Verify Twilio credentials in .env
- Check phone number format (+1 country code)
- Check Twilio account has credits/active trial

### Frontend can't reach backend
- Ensure backend is running on port 5000
- Check CORS is enabled (it is by default)
- Check frontend .env has correct API_URL

## Development

### Add a new endpoint

1. Create controller function in `backend/controllers/`
2. Add route in `backend/routes/`
3. Add API call in `frontend/src/services/api.js`
4. Use in React component

### Modify database schema

1. Update `backend/schema.sql`
2. Drop and recreate database: `dropdb beepcare && createdb beepcare && psql beepcare < schema.sql`
3. Update controllers to match new schema

## Security Best Practices

- [ ] Change `JWT_SECRET` in production
- [ ] Use environment variables for all secrets
- [ ] Enable HTTPS in production
- [ ] Rate limit API endpoints
- [ ] Validate all user input
- [ ] Regular security audits
- [ ] Keep dependencies updated

## Performance

- Database indexes on frequently queried columns
- Pagination on large lists (to implement)
- Caching of clinics/roles (to implement)
- Message batching for SMS (to implement)

## Future Roadmap

- [ ] Two-factor authentication
- [ ] Teams/Slack integration
- [ ] Message scheduling
- [ ] Attachment support
- [ ] Advanced analytics/reporting
- [ ] Mobile app (native iOS/Android)
- [ ] Message templates
- [ ] Escalation workflows
- [ ] Multi-language support

## Support

For issues or questions, check:
1. This README
2. API error messages
3. Backend logs
4. Browser console (frontend)

## License

MIT

## Contact

BeepCare Team
