import React from 'react';

export default function EmergencyBanner({ alert, onAcknowledge }) {
  if (!alert) return null;

  return (
    <div style={{
      backgroundColor: '#E63946',
      color: '#fff',
      padding: '14px 20px',
      borderRadius: '12px',
      marginBottom: '16px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      boxShadow: '0 0 25px rgba(230, 57, 70, 0.8)',
      animation: 'pulse 1.5s infinite'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span style={{ fontSize: '1.8rem' }}>🚨</span>
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1rem', letterSpacing: '0.5px' }}>
            EMERGENCY SOS: {alert.userName} NEEDS GROUP ASSISTANCE!
          </div>
          <div style={{ fontSize: '0.85rem', opacity: 0.9 }}>
            {alert.message || 'Rider reported an emergency. Check map location immediately.'}
          </div>
        </div>
      </div>

      <button
        onClick={() => onAcknowledge(alert._id)}
        style={{
          backgroundColor: '#fff',
          color: '#E63946',
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          padding: '8px 16px',
          borderRadius: '8px',
          fontSize: '0.85rem'
        }}
      >
        Acknowledge ✓
      </button>
    </div>
  );
}
