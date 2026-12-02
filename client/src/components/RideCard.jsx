import React from 'react';
import { Link } from 'react-router-dom';

export default function RideCard({ ride }) {
  const getBadgeClass = (status) => {
    if (status === 'active') return 'badge-active';
    if (status === 'upcoming') return 'badge-upcoming';
    return 'badge-completed';
  };

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span className={`badge ${getBadgeClass(ride.status)}`}>
          {ride.status === 'active' && '🔴 LIVE NOW'}
          {ride.status === 'upcoming' && '⏳ UPCOMING'}
          {ride.status === 'completed' && '🏁 COMPLETED'}
          {ride.status === 'cancelled' && 'CANCELLED'}
        </span>
        <span style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 700,
          color: 'var(--color-orange)',
          fontSize: '0.85rem',
          letterSpacing: '1px'
        }}>
          {ride.rideCode}
        </span>
      </div>

      <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff' }}>{ride.name}</h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
        <div>📍 <strong>Start:</strong> {ride.startLocation.name}</div>
        <div>🏁 <strong>Destination:</strong> {ride.destination.name}</div>
        <div>📅 <strong>Date:</strong> {ride.plannedDate} at {ride.plannedTime}</div>
        <div>🚗 <strong>Vehicle:</strong> {ride.vehicleCategory} ({ride.vehicleType})</div>
      </div>

      <div style={{ marginTop: '8px', display: 'flex', gap: '10px' }}>
        <Link to={`/ride/${ride._id}`} className="btn-primary" style={{ flex: 1, padding: '10px', fontSize: '0.9rem' }}>
          {ride.status === 'active' ? 'Enter Live Room 🚀' : 'Open Ride Room'}
        </Link>
      </div>
    </div>
  );
}
