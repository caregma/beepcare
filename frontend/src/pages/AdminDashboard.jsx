import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI } from '../services/api';

export default function AdminDashboard() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('overview'); // 'overview', 'send', 'staff', 'tracking'
  const navigate = useNavigate();

  useEffect(() => {
    loadMessages();
  }, []);

  const loadMessages = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getAllMessages();
      setMessages(response.data.messages || []);
    } catch (err) {
      console.error('Error loading messages:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('isAdmin');
    navigate('/admin/login');
  };

  if (view === 'send') {
    return (
      <SendMessagePage
        onBack={() => {
          setView('overview');
          loadMessages();
        }}
      />
    );
  }

  if (view === 'staff') {
    return <StaffManagementPage onBack={() => setView('overview')} />;
  }

  if (view === 'tracking') {
    return (
      <MessageTrackingPage
        messages={messages}
        onBack={() => setView('overview')}
      />
    );
  }

  const totalMessages = messages.length;
  const pendingCount = messages.reduce((sum, m) => sum + (m.pending_count || 0), 0);
  const avgResponseRate = messages.length > 0
    ? (messages.reduce((sum, m) => sum + parseFloat(m.response_rate), 0) / messages.length).toFixed(2)
    : 0;

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '20px', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '32px',
        paddingBottom: '16px',
        borderBottom: '1px solid #E5E7EB'
      }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold' }}>Admin Dashboard</h1>
        <button className="secondary" onClick={handleLogout} style={{ width: 'auto' }}>
          Logout
        </button>
      </div>

      {/* Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '16px',
        marginBottom: '32px'
      }}>
        <div className="card">
          <div style={{ fontSize: '12px', color: '#6B7280', marginBottom: '4px' }}>
            MESSAGES SENT
          </div>
          <div style={{ fontSize: '32px', fontWeight: 'bold' }}>
            {totalMessages}
          </div>
        </div>
        <div className="card">
          <div style={{ fontSize: '12px', color: '#6B7280', marginBottom: '4px' }}>
            PENDING RESPONSES
          </div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#DC2626' }}>
            {pendingCount}
          </div>
        </div>
        <div className="card">
          <div style={{ fontSize: '12px', color: '#6B7280', marginBottom: '4px' }}>
            AVG RESPONSE RATE
          </div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#10B981' }}>
            {avgResponseRate}%
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '12px',
        marginBottom: '32px'
      }}>
        <button className="primary" onClick={() => setView('send')}>
          Send Message
        </button>
        <button className="primary" onClick={() => setView('tracking')}>
          View All Messages
        </button>
        <button className="primary" onClick={() => setView('staff')}>
          Staff Management
        </button>
      </div>

      {/* Recent Messages */}
      <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px' }}>Recent Messages</h2>

      {loading ? (
        <div className="spinner"></div>
      ) : messages.length === 0 ? (
        <div className="empty-state">
          <p className="empty-state-description">No messages sent yet</p>
        </div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Urgency</th>
              <th>Recipients</th>
              <th>Acknowledged</th>
              <th>Response Rate</th>
              <th>Sent</th>
            </tr>
          </thead>
          <tbody>
            {messages.slice(0, 10).map((msg) => (
              <tr key={msg.id} onClick={() => setView('tracking')} style={{ cursor: 'pointer' }}>
                <td>{msg.title}</td>
                <td>
                  <span className={`badge ${msg.urgency_level}`}>
                    {msg.urgency_level}
                  </span>
                </td>
                <td>{msg.total_recipients}</td>
                <td>{msg.acknowledged_count}</td>
                <td>
                  <span style={{
                    color: msg.response_rate >= 80 ? '#10B981' : msg.response_rate >= 50 ? '#EA580C' : '#DC2626'
                  }}>
                    {msg.response_rate}%
                  </span>
                </td>
                <td style={{ fontSize: '12px', color: '#6B7280' }}>
                  {new Date(msg.sent_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function SendMessagePage({ onBack }) {
  const [formData, setFormData] = useState({
    title: '',
    body: '',
    urgency_level: 'urgent',
    required_response: 'acknowledge',
    custom_response_text: '',
    complete_by_date: '',
    send_to_roles: [],
    send_to_clinics: [],
  });
  const [roles, setRoles] = useState([]);
  const [clinics, setClinics] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const rolesRes = await adminAPI.getRoles();
      const clinicsRes = await adminAPI.getClinics();
      setRoles(rolesRes.data.roles || []);
      setClinics(clinicsRes.data.clinics || []);
    } catch (err) {
      console.error('Error loading data:', err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleRoleChange = (roleId) => {
    const newRoles = formData.send_to_roles.includes(roleId)
      ? formData.send_to_roles.filter((id) => id !== roleId)
      : [...formData.send_to_roles, roleId];
    setFormData({ ...formData, send_to_roles: newRoles });
  };

  const handleClinicChange = (clinicId) => {
    const newClinics = formData.send_to_clinics.includes(clinicId)
      ? formData.send_to_clinics.filter((id) => id !== clinicId)
      : [...formData.send_to_clinics, clinicId];
    setFormData({ ...formData, send_to_clinics: newClinics });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await adminAPI.sendMessage(formData);
      setSuccess('Message sent successfully!');
      setTimeout(() => onBack(), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px' }}>
      <button className="secondary" onClick={onBack} style={{ width: 'auto', marginBottom: '24px' }}>
        ← Back to Dashboard
      </button>

      <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '24px' }}>Send Priority Message</h1>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="title">Message Title *</label>
          <input
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g., Quarterly Training Required"
            required
          />
        </div>

        <div>
          <label htmlFor="body">Message Body *</label>
          <textarea
            id="body"
            name="body"
            value={formData.body}
            onChange={handleChange}
            rows="6"
            placeholder="Enter the full message..."
            required
          />
        </div>

        <div>
          <label>Urgency Level *</label>
          <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
            {['critical', 'urgent', 'standard'].map((level) => (
              <label key={level} style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: 0 }}>
                <input
                  type="radio"
                  name="urgency_level"
                  value={level}
                  checked={formData.urgency_level === level}
                  onChange={handleChange}
                />
                {level.charAt(0).toUpperCase() + level.slice(1)}
              </label>
            ))}
          </div>
        </div>

        <div>
          <label>Required Response *</label>
          <div style={{ marginBottom: '16px' }}>
            {['acknowledge', 'will_complete_by', 'i_understand', 'custom'].map((type) => (
              <label key={type} style={{ display: 'block', marginBottom: '8px' }}>
                <input
                  type="radio"
                  name="required_response"
                  value={type}
                  checked={formData.required_response === type}
                  onChange={handleChange}
                />
                {type === 'acknowledge' && ' Acknowledge'}
                {type === 'will_complete_by' && ' Will Complete By Date'}
                {type === 'i_understand' && ' I Understand & Agree'}
                {type === 'custom' && ' Custom Response'}
              </label>
            ))}
          </div>
        </div>

        {formData.required_response === 'will_complete_by' && (
          <div>
            <label htmlFor="complete_by_date">Complete By Date/Time</label>
            <input
              id="complete_by_date"
              name="complete_by_date"
              type="datetime-local"
              value={formData.complete_by_date}
              onChange={handleChange}
              required={formData.required_response === 'will_complete_by'}
            />
          </div>
        )}

        {formData.required_response === 'custom' && (
          <div>
            <label htmlFor="custom_response_text">Custom Button Text</label>
            <input
              id="custom_response_text"
              name="custom_response_text"
              value={formData.custom_response_text}
              onChange={handleChange}
              placeholder="e.g., I have reviewed this"
              required={formData.required_response === 'custom'}
            />
          </div>
        )}

        <div>
          <label>Send To - Roles</label>
          <div style={{ marginBottom: '16px' }}>
            {roles.map((role) => (
              <label key={role.id} style={{ display: 'block', marginBottom: '8px' }}>
                <input
                  type="checkbox"
                  checked={formData.send_to_roles.includes(role.id)}
                  onChange={() => handleRoleChange(role.id)}
                />
                {' ' + role.name}
              </label>
            ))}
          </div>
        </div>

        <div>
          <label>Send To - Clinics</label>
          <div style={{ marginBottom: '16px' }}>
            {clinics.map((clinic) => (
              <label key={clinic.id} style={{ display: 'block', marginBottom: '8px' }}>
                <input
                  type="checkbox"
                  checked={formData.send_to_clinics.includes(clinic.id)}
                  onChange={() => handleClinicChange(clinic.id)}
                />
                {' ' + clinic.name}
              </label>
            ))}
          </div>
        </div>

        {error && (
          <div style={{
            backgroundColor: '#fee2e2',
            color: '#DC2626',
            padding: '12px',
            borderRadius: '6px',
            marginBottom: '16px'
          }}>
            {error}
          </div>
        )}

        {success && (
          <div style={{
            backgroundColor: '#d1fae5',
            color: '#10B981',
            padding: '12px',
            borderRadius: '6px',
            marginBottom: '16px'
          }}>
            {success}
          </div>
        )}

        <button type="submit" className="primary" disabled={loading}>
          {loading ? 'Sending...' : 'SEND MESSAGE'}
        </button>
      </form>
    </div>
  );
}

function StaffManagementPage({ onBack }) {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [roles, setRoles] = useState([]);
  const [clinics, setClinics] = useState([]);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    role_id: '',
    clinic_id: '',
    phone_number: '',
  });

  useEffect(() => {
    loadStaff();
    loadData();
  }, []);

  const loadStaff = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getAllStaff();
      setStaff(response.data.staff || []);
    } catch (err) {
      console.error('Error loading staff:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadData = async () => {
    try {
      const rolesRes = await adminAPI.getRoles();
      const clinicsRes = await adminAPI.getClinics();
      setRoles(rolesRes.data.roles || []);
      setClinics(clinicsRes.data.clinics || []);
    } catch (err) {
      console.error('Error loading data:', err);
    }
  };

  const handleAddStaff = async (e) => {
    e.preventDefault();
    try {
      await adminAPI.addStaff(formData);
      setFormData({ first_name: '', last_name: '', role_id: '', clinic_id: '', phone_number: '' });
      setShowForm(false);
      loadStaff();
    } catch (err) {
      console.error('Error adding staff:', err);
    }
  };

  const handleDisable = async (staffId) => {
    try {
      await adminAPI.disableStaff(staffId);
      loadStaff();
    } catch (err) {
      console.error('Error disabling staff:', err);
    }
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '20px' }}>
      <button className="secondary" onClick={onBack} style={{ width: 'auto', marginBottom: '24px' }}>
        ← Back to Dashboard
      </button>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold' }}>Staff Management</h1>
        <button className="primary" onClick={() => setShowForm(!showForm)} style={{ width: 'auto' }}>
          {showForm ? 'Cancel' : '+ Add Staff'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAddStaff} className="card">
          <div>
            <label htmlFor="first_name">First Name</label>
            <input
              id="first_name"
              type="text"
              value={formData.first_name}
              onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
              required
            />
          </div>

          <div>
            <label htmlFor="last_name">Last Name</label>
            <input
              id="last_name"
              type="text"
              value={formData.last_name}
              onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
              required
            />
          </div>

          <div>
            <label htmlFor="role_id">Role</label>
            <select
              id="role_id"
              value={formData.role_id}
              onChange={(e) => setFormData({ ...formData, role_id: e.target.value })}
              required
            >
              <option value="">Select role</option>
              {roles.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="clinic_id">Clinic</label>
            <select
              id="clinic_id"
              value={formData.clinic_id}
              onChange={(e) => setFormData({ ...formData, clinic_id: e.target.value })}
              required
            >
              <option value="">Select clinic</option>
              {clinics.map((clinic) => (
                <option key={clinic.id} value={clinic.id}>
                  {clinic.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="phone_number">Phone Number</label>
            <input
              id="phone_number"
              type="tel"
              value={formData.phone_number}
              onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
            />
          </div>

          <button type="submit" className="primary">
            ADD STAFF MEMBER
          </button>
        </form>
      )}

      {loading ? (
        <div className="spinner"></div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Role</th>
              <th>Clinic</th>
              <th>Code</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {staff.map((s) => (
              <tr key={s.id}>
                <td>{s.first_name} {s.last_name}</td>
                <td>{s.role_name || '-'}</td>
                <td>{s.clinic_name || '-'}</td>
                <td>{s.code}</td>
                <td>{s.is_active ? '✓ Active' : '✗ Inactive'}</td>
                <td>
                  {s.is_active && (
                    <button
                      className="danger"
                      onClick={() => handleDisable(s.id)}
                      style={{ width: 'auto', padding: '4px 8px', fontSize: '12px' }}
                    >
                      Disable
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function MessageTrackingPage({ messages, onBack }) {
  const [selectedMessage, setSelectedMessage] = useState(null);

  if (selectedMessage) {
    return (
      <MessageDetails
        messageId={selectedMessage.id}
        onBack={() => setSelectedMessage(null)}
      />
    );
  }

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '20px' }}>
      <button className="secondary" onClick={onBack} style={{ width: 'auto', marginBottom: '24px' }}>
        ← Back to Dashboard
      </button>

      <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '24px' }}>All Messages</h1>

      <table>
        <thead>
          <tr>
            <th>Title</th>
            <th>Urgency</th>
            <th>Total</th>
            <th>Acked</th>
            <th>Rate</th>
            <th>Sent</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {messages.map((msg) => (
            <tr key={msg.id}>
              <td>{msg.title}</td>
              <td><span className={`badge ${msg.urgency_level}`}>{msg.urgency_level}</span></td>
              <td>{msg.total_recipients}</td>
              <td>{msg.acknowledged_count}</td>
              <td>{msg.response_rate}%</td>
              <td style={{ fontSize: '12px' }}>{new Date(msg.sent_at).toLocaleDateString()}</td>
              <td>
                <button
                  className="secondary"
                  onClick={() => setSelectedMessage(msg)}
                  style={{ width: 'auto', padding: '4px 8px', fontSize: '12px' }}
                >
                  View
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MessageDetails({ messageId, onBack }) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    loadDetails();
  }, [messageId]);

  const loadDetails = async () => {
    try {
      const response = await adminAPI.getMessageTracking(messageId);
      setDetails(response.data);
    } catch (err) {
      console.error('Error loading details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendReminder = async () => {
    setSending(true);
    try {
      await adminAPI.sendReminder(messageId);
      loadDetails();
    } catch (err) {
      console.error('Error sending reminder:', err);
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return <div className="spinner"></div>;
  }

  if (!details) {
    return <div>No details found</div>;
  }

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '20px' }}>
      <button className="secondary" onClick={onBack} style={{ width: 'auto', marginBottom: '24px' }}>
        ← Back to Messages
      </button>

      <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '16px' }}>
        {details.message.title}
      </h1>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '12px',
        marginBottom: '24px'
      }}>
        <div className="card">
          <div style={{ fontSize: '12px', color: '#6B7280' }}>TOTAL RECIPIENTS</div>
          <div style={{ fontSize: '24px', fontWeight: 'bold' }}>{details.stats.total_recipients}</div>
        </div>
        <div className="card">
          <div style={{ fontSize: '12px', color: '#6B7280' }}>ACKNOWLEDGED</div>
          <div style={{ fontSize: '24px', fontWeight: 'bold' }}>{details.stats.acknowledged_count}</div>
        </div>
        <div className="card">
          <div style={{ fontSize: '12px', color: '#6B7280' }}>PENDING</div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#DC2626' }}>
            {details.stats.pending_count}
          </div>
        </div>
        <div className="card">
          <div style={{ fontSize: '12px', color: '#6B7280' }}>RESPONSE RATE</div>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#10B981' }}>
            {details.stats.response_rate}%
          </div>
        </div>
      </div>

      {details.pending.length > 0 && (
        <button
          className="danger"
          onClick={handleSendReminder}
          disabled={sending}
          style={{ marginBottom: '24px' }}
        >
          {sending ? 'Sending...' : 'SEND REMINDER TO NON-RESPONDERS'}
        </button>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        <div>
          <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '12px' }}>
            Acknowledged ({details.acknowledged.length})
          </h2>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Acknowledged At</th>
              </tr>
            </thead>
            <tbody>
              {details.acknowledged.map((ack) => (
                <tr key={ack.id}>
                  <td>{ack.first_name} {ack.last_name}</td>
                  <td style={{ fontSize: '12px' }}>
                    {new Date(ack.acknowledged_at).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div>
          <h2 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '12px' }}>
            Pending ({details.pending.length})
          </h2>
          <table>
            <thead>
              <tr>
                <th>Name</th>
              </tr>
            </thead>
            <tbody>
              {details.pending.map((pending) => (
                <tr key={pending.id} style={{ color: '#DC2626' }}>
                  <td>{pending.first_name} {pending.last_name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
