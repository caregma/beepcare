import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { messagesAPI } from '../services/api';

export default function StaffDashboard() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [view, setView] = useState('dashboard'); // 'dashboard', 'message', 'history'
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    loadMessages();
  }, []);

  const loadMessages = async () => {
    try {
      setLoading(true);
      const response = await messagesAPI.getUnacknowledged();
      setMessages(response.data.messages || []);
    } catch (err) {
      console.error('Error loading messages:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/staff/login');
  };

  const handleViewMessage = (message) => {
    setSelectedMessage(message);
    setView('message');
  };

  const handleViewHistory = () => {
    setView('history');
  };

  if (view === 'message' && selectedMessage) {
    return <MessageModal message={selectedMessage} onClose={() => setView('dashboard')} onRefresh={loadMessages} />;
  }

  if (view === 'history') {
    return <MessageHistory onBack={() => setView('dashboard')} />;
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '32px',
        paddingBottom: '16px',
        borderBottom: '1px solid #E5E7EB'
      }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold' }}>🔔 BeepCare</h1>
        <button className="secondary" onClick={handleLogout} style={{ width: 'auto' }}>
          Logout
        </button>
      </div>

      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: '500', marginBottom: '8px' }}>
          Welcome, {user.first_name}
        </h2>
      </div>

      {/* Messages */}
      {loading ? (
        <div className="spinner"></div>
      ) : messages.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">✓</div>
          <h3 className="empty-state-title">All Clear</h3>
          <p className="empty-state-description">No active messages</p>
          <button className="secondary" onClick={handleViewHistory} style={{ marginTop: '16px', width: 'auto', margin: '16px auto 0' }}>
            View History
          </button>
        </div>
      ) : (
        <div>
          <ul className="message-list">
            {messages.map((msg) => (
              <li key={msg.id} className={`message-item ${msg.urgency_level}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', gap: '12px' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                      <span className={`badge ${msg.urgency_level}`}>
                        {msg.urgency_level}
                      </span>
                    </div>
                    <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '4px' }}>
                      {msg.title}
                    </h3>
                    <p style={{ fontSize: '14px', color: '#6B7280', marginBottom: '4px' }}>
                      From: {msg.first_name} {msg.last_name}
                    </p>
                    <p style={{ fontSize: '12px', color: '#9CA3AF' }}>
                      {new Date(msg.sent_at).toLocaleString()}
                    </p>
                  </div>
                  <button
                    className="primary"
                    onClick={() => handleViewMessage(msg)}
                    style={{ width: 'auto', padding: '8px 16px', whiteSpace: 'nowrap' }}
                  >
                    View
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <button className="secondary" onClick={handleViewHistory} style={{ marginTop: '16px' }}>
            View History
          </button>
        </div>
      )}
    </div>
  );
}

function MessageModal({ message, onClose, onRefresh }) {
  const [acknowledging, setAcknowledging] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  const handleAcknowledge = async () => {
    setAcknowledging(true);
    try {
      await messagesAPI.acknowledgeMessage(message.id, null);
      setConfirmed(true);
      setTimeout(() => {
        onClose();
        onRefresh();
      }, 2000);
    } catch (err) {
      console.error('Error acknowledging:', err);
      setAcknowledging(false);
    }
  };

  if (confirmed) {
    return (
      <div className="message-modal">
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          padding: '32px'
        }}>
          <div className="checkmark-circle">✓</div>
          <h2 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '8px', textAlign: 'center' }}>
            Message acknowledged
          </h2>
          <p style={{ color: '#6B7280', textAlign: 'center' }}>
            Acknowledged at {new Date().toLocaleTimeString()}
          </p>
          <p style={{ color: '#9CA3AF', fontSize: '14px', marginTop: '16px', textAlign: 'center' }}>
            Redirecting to dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="message-modal">
      <div className="message-modal-header">
        <span className={`badge ${message.urgency_level}`}>
          {message.urgency_level}
        </span>
        <h2 style={{ fontSize: '16px', fontWeight: '600' }}>Message</h2>
      </div>

      <div className="message-modal-body">
        <div className="disclaimer">
          💡 This message will disappear once you take action. View anytime in Message History.
        </div>

        <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '16px' }}>
          {message.title}
        </h1>

        <div style={{ marginBottom: '24px', color: '#6B7280', fontSize: '14px' }}>
          <p style={{ marginBottom: '4px' }}>
            <strong>From:</strong> {message.first_name} {message.last_name}
          </p>
          <p style={{ marginBottom: '4px' }}>
            <strong>Deadline:</strong> {message.complete_by_date ? new Date(message.complete_by_date).toLocaleString() : 'No deadline'}
          </p>
        </div>

        <div style={{
          backgroundColor: '#F9FAFB',
          padding: '16px',
          borderRadius: '6px',
          marginBottom: '24px',
          lineHeight: '1.6'
        }}>
          {message.body}
        </div>
      </div>

      <div className="message-modal-footer">
        <button
          className="primary"
          onClick={handleAcknowledge}
          disabled={acknowledging}
          style={{ marginBottom: '12px' }}
        >
          {acknowledging ? 'Acknowledging...' : '✓ I ACKNOWLEDGE'}
        </button>
        <button className="secondary" onClick={onClose} disabled={acknowledging} style={{ marginBottom: '0' }}>
          Cancel
        </button>
      </div>
    </div>
  );
}

function MessageHistory({ onBack }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const response = await messagesAPI.getHistory();
      setHistory(response.data.messages || []);
    } catch (err) {
      console.error('Error loading history:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px', minHeight: '100vh' }}>
      <div style={{ marginBottom: '24px' }}>
        <button className="secondary" onClick={onBack} style={{ width: 'auto' }}>
          ← Back to Dashboard
        </button>
      </div>

      <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '24px' }}>Message History</h1>

      {loading ? (
        <div className="spinner"></div>
      ) : history.length === 0 ? (
        <div className="empty-state">
          <p className="empty-state-description">No message history</p>
        </div>
      ) : (
        <ul className="message-list">
          {history.map((msg) => (
            <li key={msg.id} className="card">
              <div style={{ display: 'flex', alignItems: 'start', justifyContent: 'space-between', gap: '12px' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                    <span style={{ color: '#10B981', fontSize: '18px' }}>✓</span>
                    <span style={{ fontSize: '14px', color: '#6B7280' }}>
                      Acknowledged {new Date(msg.acknowledged_at).toLocaleString()}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '4px' }}>
                    {msg.title}
                  </h3>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
