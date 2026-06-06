import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';

export default function StaffLogin() {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authAPI.staffLogin(code);
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      navigate('/staff/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '100px auto', padding: '20px' }}>
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '8px' }}>
          🔔 BeepCare
        </h1>
        <p style={{ color: '#6B7280' }}>Enter your 4-digit code</p>
      </div>

      <form onSubmit={handleLogin}>
        <label htmlFor="code" style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
          Your Code
        </label>
        <input
          id="code"
          type="text"
          maxLength="4"
          placeholder="0000"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, ''))}
          style={{ fontSize: '24px', textAlign: 'center', letterSpacing: '8px' }}
        />

        {error && (
          <div style={{
            backgroundColor: '#fee2e2',
            color: '#DC2626',
            padding: '12px',
            borderRadius: '6px',
            marginBottom: '16px',
            fontSize: '14px'
          }}>
            {error}
          </div>
        )}

        <button
          type="submit"
          className="primary"
          disabled={code.length !== 4 || loading}
        >
          {loading ? 'Logging in...' : 'LOGIN'}
        </button>
      </form>

      <p style={{
        textAlign: 'center',
        marginTop: '20px',
        fontSize: '14px',
        color: '#6B7280'
      }}>
        Don't have a code? Ask your clinic manager.
      </p>
    </div>
  );
}
