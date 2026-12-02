import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function JoinRide() {
  const { code: urlCode } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [rideCode, setRideCode] = useState(urlCode || '');
  const [ridePreview, setRidePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [joining, setJoining] = useState(false);

  // Validate and preview code
  const handleLookup = async (codeToLookup) => {
    if (!codeToLookup) return;
    setLoading(true);
    setError('');
    try {
      const data = await api.get(`/rides/code/${codeToLookup.toUpperCase().trim()}`);
      setRidePreview(data.ride);
    } catch (err) {
      setError('Invalid or expired ride code.');
      setRidePreview(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (urlCode) {
      handleLookup(urlCode);
    }
  }, [urlCode]);

  const handleJoin = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setJoining(true);
    try {
      const data = await api.post('/members/join', { rideCode });
      navigate(`/ride/${data.rideId}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="container" style={{ minHeight: 'calc(100vh - 70px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: '480px', padding: '36px' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>🔑</div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem' }}>
            JOIN PRIVATE RIDE
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem', marginTop: '4px' }}>
            Enter the unique 6-character ride code provided by your captain
          </p>
        </div>

        {error && (
          <div style={{ backgroundColor: 'rgba(230, 57, 70, 0.15)', border: '1px solid #E63946', color: '#fff', padding: '10px 14px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '20px' }}>
            ⚠️ {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
          <input
            type="text"
            className="form-input"
            value={rideCode}
            onChange={(e) => setRideCode(e.target.value.toUpperCase())}
            placeholder="e.g. JR-A1B2C3"
            style={{ fontFamily: 'var(--font-display)', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}
          />
          <button
            onClick={() => handleLookup(rideCode)}
            className="btn-secondary"
            disabled={loading || !rideCode}
            style={{ padding: '0 18px' }}
          >
            {loading ? '...' : 'Verify'}
          </button>
        </div>

        {/* Ride Preview Card */}
        {ridePreview && (
          <div style={{
            backgroundColor: 'rgba(255, 255, 255, 0.04)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '12px',
            padding: '18px',
            marginBottom: '20px'
          }}>
            <h3 style={{ fontSize: '1.1rem', color: '#fff', marginBottom: '8px' }}>{ridePreview.name}</h3>
            <div style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div>👑 <strong>Captain:</strong> {ridePreview.captainName}</div>
              <div>📍 <strong>Route:</strong> {ridePreview.startLocation?.name} ➔ {ridePreview.destination?.name}</div>
              <div>📅 <strong>Date:</strong> {ridePreview.plannedDate} at {ridePreview.plannedTime}</div>
              <div>👥 <strong>Group Size:</strong> {ridePreview.memberCount} rider(s)</div>
            </div>

            <button
              onClick={handleJoin}
              disabled={joining}
              className="btn-primary"
              style={{ width: '100%', marginTop: '16px', padding: '12px' }}
            >
              {joining ? 'Joining Room...' : 'Accept Invitation & Enter Room 🏎️'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
