# BeepCare Customization Guide

This guide outlines features you can add, modify, or enhance.

## Quick Win Features (Easy - 30 mins each)

### 1. **Branding Customization**
Add your clinic's colors and logo.

**Files to modify:**
- `frontend/src/styles/App.css` - Change colors
- `frontend/public/index.html` - Add favicon/meta tags
- `frontend/src/App.jsx` - Add logo to pages

**What it does:**
- Replace "BeepCare" text with your clinic name
- Change colors to match your brand
- Add your logo

**Impact:** Low effort, high visual impact

---

### 2. **Message Templates**
Pre-written message templates for common scenarios.

**Example templates:**
- "Quarterly Training"
- "Policy Update"
- "Urgent Patient Alert"
- "Shift Change"

**Files to add:**
- `backend/controllers/templatesController.js`
- `frontend/src/pages/MessageTemplates.jsx`

**API:** `GET /admin/templates`, `POST /admin/messages/from-template/:id`

**Impact:** Saves admins time, reduces typos

---

### 3. **Message Scheduling**
Send messages at a specific date/time instead of immediately.

**Files to modify:**
- `backend/controllers/messagesController.js` - Add `scheduled_for` field
- `backend/schema.sql` - Add `scheduled_for TIMESTAMP` to messages table
- Add job queue for scheduled sends (Bull or node-schedule)

**Impact:** Medium - adds 1-2 hours of work

---

### 4. **Bulk Import Staff**
Upload CSV to add multiple staff at once.

**Files to add:**
- `backend/controllers/importController.js`
- `frontend/src/components/BulkImport.jsx`

**CSV Format:**
```
first_name,last_name,role,clinic,phone_number
John,Doe,Nurse,Main Clinic,+15551234567
Jane,Smith,MA,Downtown Clinic,+15559876543
```

**Impact:** High value for clinic admins with 50+ staff

---

### 5. **Staff Directory**
View and search staff members, see their acknowledgment history.

**Files to add:**
- `frontend/src/pages/StaffDirectory.jsx`

**Features:**
- Search by name, role, clinic
- See acknowledgment rate per staff
- Export list

**Impact:** Nice-to-have for admins

---

## Medium Features (2-4 hours each)

### 6. **Message Categories**
Organize messages by type (Training, Compliance, Operational, etc.)

**Files to modify:**
- `backend/schema.sql` - Add `category` field
- All controllers - filter by category

**Impact:** Better organization for growing clinic networks

---

### 7. **Acknowledgment Comments**
Let staff add a note when acknowledging (e.g., "Completed at 3:30 PM").

**Files to modify:**
- `backend/schema.sql` - `acknowledgments.response_text` already supports this
- `frontend/src/pages/StaffDashboard.jsx` - Add textarea to message modal

**Impact:** More contextual data for compliance

---

### 8. **SMS Reply Option**
Staff can reply "YES" to SMS to acknowledge (not just app).

**Files to modify:**
- `backend/utils/twilio.js` - Set up webhook for SMS replies
- Add SMS parsing logic

**Impact:** Works for staff without app access

---

### 9. **Escalation Workflow**
Auto-escalate unacknowledged messages to manager after X minutes.

**Files to add:**
- `backend/jobs/escalationJob.js` - Run every 5 minutes
- `backend/controllers/escalationController.js`

**Files to modify:**
- `backend/schema.sql` - Add `escalated_to`, `escalated_at`

**Impact:** Ensures nothing falls through the cracks

---

### 10. **Two-Factor Authentication (2FA)**
Add SMS or authenticator app verification.

**Files to add:**
- `backend/middleware/2fa.js`
- `backend/controllers/2faController.js`
- `frontend/src/pages/2FA.jsx`

**Libraries:**
- `speakeasy` for TOTP
- `qrcode` for QR code generation

**Impact:** High security, moderate complexity

---

## Advanced Features (4-8 hours each)

### 11. **Slack/Teams Integration**
Send messages from Slack or Teams, acknowledge in Slack.

**Files to add:**
- `backend/integrations/slack.js`
- `backend/routes/integrations.js`

**Libraries:**
- `@slack/bolt` for Slack

**Impact:** Reaches staff in their preferred tools

---

### 12. **Message Analytics & Reporting**
Advanced dashboards with charts, trends, compliance reports.

**Files to add:**
- `frontend/src/pages/Analytics.jsx`
- `backend/controllers/analyticsController.js`

**Libraries:**
- `recharts` or `chart.js` for charts

**Metrics:**
- Response time trends
- Staff reliability scores
- Message delivery success rates
- Compliance reports for audits

**Impact:** Executive visibility, compliance documentation

---

### 13. **Role-Based Permissions**
Define exactly who can send what type of messages to whom.

**Files to modify:**
- `backend/schema.sql` - Add `permissions` table
- `backend/middleware/auth.js` - Add permission checks

**Example:**
- "Trainer" can only send "Training" category messages
- "Manager" can send "Operational" messages
- "Admin" can send everything

**Impact:** Better control for large organizations

---

### 14. **Patient Context (HIPAA-Aware)**
Allow sharing patient-related (non-PHI) context safely.

**Example:**
- "Clinic 3 patient queue is high - all available staff respond"
- "New allergy alert protocol - all pharmacists acknowledge"

**Files to modify:**
- Keep NO patient names/MRNs in system
- Only aggregate info (counts, alerts)

**Impact:** Better context for urgent messages

---

### 15. **Mobile App (iOS/Android)**
Native app instead of web.

**Tools:**
- React Native for code sharing
- Firebase for push notifications

**Impact:** 8-20 hours + App Store submission

---

## Custom For Your Clinic

### A. Custom Roles
Add specific roles for your clinic structure.

**Example:**
- Clinical Manager
- Pharmacy Lead
- Front Desk Supervisor
- Medical Director

**Files to modify:**
- `backend/schema.sql` - Pre-populate roles table
- `frontend/src/pages/AdminDashboard.jsx` - Display custom roles

---

### B. Custom Message Fields
Add fields specific to your workflows.

**Examples:**
- "Deadline" - When must they complete?
- "Requires Signature" - Legal acknowledgment?
- "Department" - Which department is this for?

**Files to modify:**
- `backend/schema.sql` - Add columns to messages table
- All controllers and frontend forms

---

### C. Custom Reporting
Reports for your specific compliance needs.

**Examples:**
- "HIPAA Training Acknowledgment Report"
- "Safety Protocol Compliance"
- "Mandatory Meeting Attendance"

---

## Feature Priority Recommendations

**For First Month (MVP):**
- ✓ Already included

**For Month 2 (Quick Wins):**
- Branding customization
- Message templates
- Bulk import staff
- Staff directory

**For Month 3 (Core Enhancements):**
- Message categories
- Acknowledgment comments
- Escalation workflow
- SMS reply option

**For Month 4+ (Advanced):**
- Analytics dashboard
- Slack integration
- Mobile app
- 2FA

---

## Implementation Instructions

### To Add a Feature

1. **Design the feature** (what tables, APIs, UI needed)
2. **Update database schema** if needed
3. **Add backend API** (routes + controllers)
4. **Add frontend UI** (pages + components)
5. **Test thoroughly** before deploying
6. **Update documentation**

### Example: Adding a Feature

**Task:** Add message templates

**Step 1:** Database schema
```sql
CREATE TABLE message_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  title VARCHAR(255) NOT NULL,
  body TEXT NOT NULL,
  urgency_level VARCHAR(50),
  required_response VARCHAR(100),
  created_by_id UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Step 2:** Backend API
```javascript
// backend/controllers/templatesController.js
const getTemplates = async (req, res) => {
  const result = await pool.query('SELECT * FROM message_templates');
  res.json({ templates: result.rows });
};

const createTemplate = async (req, res) => {
  const { name, title, body, urgency_level, required_response } = req.body;
  // ... insert template
};
```

**Step 3:** Frontend UI
```jsx
// frontend/src/pages/MessageTemplates.jsx
export default function TemplatesPage() {
  const [templates, setTemplates] = useState([]);
  
  useEffect(() => {
    adminAPI.getTemplates().then(r => setTemplates(r.data.templates));
  }, []);
  
  // Render template list
  // Allow selecting template when creating message
}
```

**Step 4:** Test
- Create template
- Send message from template
- Verify message is identical to template

---

## Which Features Do You Want?

Tell me which features you want me to implement. Examples:

- "Add message templates and bulk import"
- "Add SMS replies and escalation"
- "Add all easy features (templates, bulk import, directory)"
- "Add analytics dashboard"
- "Custom: add 'Department' field to messages"

I can implement them in priority order!

---

## Estimated Effort

| Feature | Time | Complexity | Value |
|---------|------|-----------|-------|
| Branding | 30 min | Easy | High |
| Templates | 1 hour | Easy | High |
| Bulk Import | 1 hour | Easy | High |
| Staff Directory | 1 hour | Easy | Medium |
| Categories | 1.5 hours | Medium | Medium |
| Comments | 30 min | Easy | Medium |
| SMS Reply | 2 hours | Medium | Medium |
| Escalation | 2 hours | Medium | High |
| 2FA | 3 hours | Hard | Medium |
| Slack Integration | 4 hours | Hard | High |
| Analytics | 4 hours | Hard | High |
| Mobile App | 20+ hours | Very Hard | Very High |

---

## What Should We Do?

Based on your clinic, I'd recommend:

**Phase 1 (Already done):** Core messaging + acknowledgment
**Phase 2 (Recommended):** Templates, Bulk Import, Staff Directory
**Phase 3 (If growing):** Escalation, Analytics
**Phase 4 (At scale):** Slack Integration, 2FA, Mobile App

What sounds most useful for your clinic?
