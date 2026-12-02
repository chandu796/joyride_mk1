import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';

const COUNTRIES = ['India', 'United States', 'United Kingdom', 'Germany', 'Australia', 'Canada', 'France', 'Japan', 'Italy', 'Spain', 'Other'];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    vehicleCategory: 'Car',
    vehicleType: 'Sedan',
    country: 'India'
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(formData);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ minHeight: 'calc(100vh - 70px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: '460px', padding: '36px' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <Logo size="large" />
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', marginTop: '16px' }}>
            JOIN JOYRIDE MK1
          </h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginTop: '4px' }}>
            Setup your rider profile & vehicle preferences
          </p>
        </div>

        {error && (
          <div style={{ backgroundColor: 'rgba(230, 57, 70, 0.15)', border: '1px solid #E63946', color: '#fff', padding: '10px 14px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '20px' }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              required
              className="form-input"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Varshini VK"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              required
              className="form-input"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="varshini@example.com"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password (min 6 chars)</label>
            <input
              type="password"
              required
              minLength={6}
              className="form-input"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="••••••••"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div className="form-group">
              <label className="form-label">Vehicle Category</label>
              <select
                className="form-input"
                value={formData.vehicleCategory}
                onChange={(e) => setFormData({ ...formData, vehicleCategory: e.target.value })}
              >
                <option value="Car">🚗 Car</option>
                <option value="Bike / Motorcycle">🏍️ Bike / Motorcycle</option>
                <option value="Other">🚐 Other</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Vehicle Type</label>
              <select
                className="form-input"
                value={formData.vehicleType}
                onChange={(e) => setFormData({ ...formData, vehicleType: e.target.value })}
              >
                {formData.vehicleCategory === 'Car' ? (
                  <>
                    <option value="Sedan">Sedan</option>
                    <option value="Hatchback">Hatchback</option>
                    <option value="SUV">SUV</option>
                    <option value="Coupe">Coupe</option>
                  </>
                ) : (
                  <>
                    <option value="Motorcycle">Motorcycle</option>
                    <option value="Cruiser">Cruiser</option>
                    <option value="Scooter">Scooter</option>
                    <option value="Adventure Bike">Adventure Bike</option>
                  </>
                )}
              </select>
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '24px' }}>
            <label className="form-label">Country</label>
            <select
              className="form-input"
              value={formData.country}
              onChange={(e) => setFormData({ ...formData, country: e.target.value })}
            >
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary" style={{ width: '100%', padding: '12px' }}>
            {submitting ? 'Creating Profile...' : 'Complete Registration 🏁'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.85rem', color: 'var(--color-text-secondary)' }}>
          Already registered?{' '}
          <Link to="/login" style={{ color: 'var(--color-racing-red)', fontWeight: 700 }}>
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
