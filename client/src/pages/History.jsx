import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import RideCard from '../components/RideCard';

export default function History() {
  const [historyRides, setHistoryRides] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await api.get('/rides/my/history');
        setHistoryRides(data.rides || []);
      } catch (err) {
        console.error('Failed to fetch history:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  return (
    <div className="container" style={{ padding: '40px 20px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: '#fff' }}>
          PERSONAL RIDE PASSPORT & HISTORY
        </h1>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>
          Completed road trips, milestones, and personal group travel logs
        </p>
      </div>

      {/* Ride Passport Badges */}
      <div className="glass-card" style={{ marginBottom: '36px', padding: '24px' }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: 'var(--color-orange)', marginBottom: '16px' }}>
          🎖️ RIDE PASSPORT MILESTONES
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
          <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.04)', padding: '16px', borderRadius: '12px', textAlign: 'center' }}>
            <div style={{ fontSize: '1.8rem', marginBottom: '6px' }}>🏁</div>
            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Road Pioneer</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Created a Ride Room</div>
          </div>

          <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.04)', padding: '16px', borderRadius: '12px', textAlign: 'center' }}>
            <div style={{ fontSize: '1.8rem', marginBottom: '6px' }}>🎙️</div>
            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Clear Comms</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>WebRTC Line Tested</div>
          </div>

          <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.04)', padding: '16px', borderRadius: '12px', textAlign: 'center' }}>
            <div style={{ fontSize: '1.8rem', marginBottom: '6px' }}>🛡️</div>
            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Safety Warden</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Group SOS Aware</div>
          </div>

          <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.04)', padding: '16px', borderRadius: '12px', textAlign: 'center' }}>
            <div style={{ fontSize: '1.8rem', marginBottom: '6px' }}>🗺️</div>
            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Navigator</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Follow-Along Active</div>
          </div>
        </div>
      </div>

      {/* History List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}>Loading history...</div>
      ) : historyRides.length > 0 ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
          {historyRides.map((ride) => (
            <RideCard key={ride._id} ride={ride} />
          ))}
        </div>
      ) : (
        <div className="glass-card" style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🏁</div>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>No Completed Rides Yet</h3>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginBottom: '20px' }}>
            When a captain ends an active ride, it will permanently be saved here.
          </p>
          <Link to="/create-ride" className="btn-primary">
            Plan a Ride Now
          </Link>
        </div>
      )}
    </div>
  );
}
