import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, updateUser } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [vehicleCategory, setVehicleCategory] = useState(user?.vehicleCategory || 'Car');
  const [vehicleType, setVehicleType] = useState(user?.vehicleType || 'Sedan');
  const [country, setCountry] = useState(user?.country || 'India');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await updateUser({ name, vehicleCategory, vehicleType, country });
      setSaved(true);
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="container" style={{ padding: '40px 20px', maxWidth: '600px' }}>
      <div className="glass-card" style={{ padding: '36px' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', marginBottom: '8px' }}>
          RIDER PROFILE & GARAGE
        </h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: '24px' }}>
          Update your vehicle preferences and regional settings
        </p>

        {saved && (
          <div style={{ backgroundColor: 'rgba(46, 204, 113, 0.15)', border: '1px solid #2ECC71', color: '#fff', padding: '10px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.85rem' }}>
            ✓ Profile preferences updated successfully!
          </div>
        )}

        <form onSubmit={handleSave}>
          <div className="form-group">
            <label className="form-label">Email Address (Read-only)</label>
            <input type="text" disabled className="form-input" value={user.email} style={{ opacity: 0.6 }} />
          </div>

          <div className="form-group">
            <label className="form-label">Display Name</label>
            <input type="text" className="form-input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Vehicle Category</label>
              <select className="form-input" value={vehicleCategory} onChange={(e) => setVehicleCategory(e.target.value)}>
                <option value="Car">🚗 Car</option>
                <option value="Bike / Motorcycle">🏍️ Bike / Motorcycle</option>
                <option value="Other">🚐 Other</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Vehicle Type</label>
              <input type="text" className="form-input" value={vehicleType} onChange={(e) => setVehicleType(e.target.value)} />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '28px' }}>
            <label className="form-label">Country</label>
            <input type="text" className="form-input" value={country} onChange={(e) => setCountry(e.target.value)} />
          </div>

          <button type="submit" disabled={saving} className="btn-primary" style={{ width: '100%', padding: '12px' }}>
            {saving ? 'Saving...' : 'Save Profile Changes 💾'}
          </button>
        </form>
      </div>
    </div>
  );
}
