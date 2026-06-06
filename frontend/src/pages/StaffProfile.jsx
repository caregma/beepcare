import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI, adminAPI } from '../services/api';

export default function StaffProfile() {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    role_id: '',
    clinic_id: '',
    phone_number: '',
  });
  const [roles, setRoles] = useState([]);
  const [clinics, setClinics] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const loadData = async () => {
      try {
        const rolesRes = await adminAPI.getRoles();
        const clinicsRes = await adminAPI.getClinics();
        setRoles(rolesRes.data.roles);
        setClinics(rolesRes.data.clinics || []);
      } catch (err) {
        console.error('Error loading data:', err);
      }
    };
    loadData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await authAPI.completeProfile(formData);
      navigate('/staff/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to complete profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '60px auto', padding: '20px' }}>
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px' }}>
          Complete Your Profile
        </h1>
        <p style={{ color: '#6B7280' }}>This helps us deliver the right messages to you.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="first_name">First Name *</label>
          <input
            id="first_name"
            name="first_name"
            type="text"
            value={formData.first_name}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label htmlFor="last_name">Last Name *</label>
          <input
            id="last_name"
            name="last_name"
            type="text"
            value={formData.last_name}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label htmlFor="role_id">Role *</label>
          <select
            id="role_id"
            name="role_id"
            value={formData.role_id}
            onChange={handleChange}
            required
          >
            <option value="">Select your role</option>
            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="clinic_id">Clinic *</label>
          <select
            id="clinic_id"
            name="clinic_id"
            value={formData.clinic_id}
            onChange={handleChange}
            required
          >
            <option value="">Select your clinic</option>
            {clinics.map((clinic) => (
              <option key={clinic.id} value={clinic.id}>
                {clinic.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="phone_number">Phone Number (Optional)</label>
          <input
            id="phone_number"
            name="phone_number"
            type="tel"
            value={formData.phone_number}
            onChange={handleChange}
            placeholder="+1 (555) 123-4567"
          />
        </div>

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

        <button type="submit" className="primary" disabled={loading}>
          {loading ? 'Creating...' : 'CREATE PROFILE'}
        </button>
      </form>
    </div>
  );
}
