import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import RideCard from '../components/RideCard';

export default function Home() {
  const { user } = useAuth();
  const [activeRides, setActiveRides] = useState([]);
  const [upcomingRides, setUpcomingRides] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    const fetchMyRides = async () => {
      setLoading(true);
      try {
        const [activeData, upcomingData] = await Promise.all([
          api.get('/rides/my/active'),
          api.get('/rides/my/upcoming')
        ]);
        setActiveRides(activeData.rides || []);
        setUpcomingRides(upcomingData.rides || []);
      } catch (err) {
        console.error('Failed to fetch rides:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchMyRides();
  }, [user]);

  return (
    <div>
      {/* Motorsport Hero */}
      <section style={{
        padding: '70px 0 50px',
        textAlign: 'center',
        position: 'relative'
      }}>
        <div className="container" style={{ maxWidth: '900px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: 'rgba(230, 57, 70, 0.12)',
            border: '1px solid rgba(230, 57, 70, 0.3)',
            padding: '6px 14px',
            borderRadius: '20px',
            color: 'var(--color-racing-red)',
            fontFamily: 'var(--font-display)',
            fontSize: '0.8rem',
            fontWeight: 700,
            marginBottom: '18px'
          }}>
            <span>🏁</span> PRIVATE GROUP ROAD TRIP COORDINATION
          </div>

          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(2.4rem, 5vw, 4rem)',
            fontWeight: 900,
            lineHeight: 1.1,
            marginBottom: '16px',
            letterSpacing: '-0.5px'
          }}>
            RIDE TOGETHER.<br />
            <span style={{ color: 'var(--color-racing-red)' }}>STAY TOGETHER.</span>
          </h1>

          <p style={{
            fontSize: '1.15rem',
            color: 'var(--color-text-secondary)',
            maxWidth: '650px',
            margin: '0 auto 32px',
            lineHeight: 1.6
          }}>
            Coordinate road trips with your friends by car or motorcycle. Private ride rooms,
            shared live GPS maps, real-time group chat, 1-to-1 voice calls, and group safety alerts.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <Link to="/create-ride" className="btn-primary" style={{ padding: '14px 28px', fontSize: '1rem' }}>
              🏎️ Create Private Ride
            </Link>
            <Link to="/join-ride" className="btn-secondary" style={{ padding: '14px 28px', fontSize: '1rem' }}>
              🔑 Join via Ride Code
            </Link>
          </div>
        </div>
      </section>

      {/* User Dashboard */}
      {user && (
        <section style={{ padding: '40px 0 60px' }}>
          <div className="container">
            {/* Active Live Rides */}
            {activeRides.length > 0 && (
              <div style={{ marginBottom: '40px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                  <span style={{ fontSize: '1.4rem' }}>🔴</span>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', color: '#fff' }}>
                    My Active Rides
                  </h2>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
                  {activeRides.map((ride) => (
                    <RideCard key={ride._id} ride={ride} />
                  ))}
                </div>
              </div>
            )}

            {/* Upcoming Rides */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '1.4rem' }}>⏳</span>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', color: '#fff' }}>
                    My Upcoming Rides
                  </h2>
                </div>
                <Link to="/create-ride" style={{ color: 'var(--color-racing-red)', fontWeight: 600, fontSize: '0.9rem' }}>
                  + Plan New Ride
                </Link>
              </div>

              {upcomingRides.length > 0 ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
                  {upcomingRides.map((ride) => (
                    <RideCard key={ride._id} ride={ride} />
                  ))}
                </div>
              ) : (
                <div className="glass-card" style={{ textAlign: 'center', padding: '40px 20px' }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>🛣️</div>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>No Upcoming Rides Scheduled</h3>
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginBottom: '20px' }}>
                    Create a private ride room and invite your friends, or enter an invitation code.
                  </p>
                  <Link to="/create-ride" className="btn-primary" style={{ padding: '10px 20px', fontSize: '0.9rem' }}>
                    Create Your First Ride
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
