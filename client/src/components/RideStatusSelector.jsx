import React, { useState } from 'react';
import api from '../services/api';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';

const STATUS_OPTIONS = [
  { value: 'on_route', label: 'On Route', icon: '🟢' },
  { value: 'taking_break', label: 'Break', icon: '☕' },
  { value: 'fuel_stop', label: 'Fuel Stop', icon: '⛽' },
  { value: 'separated_from_group', label: 'Separated', icon: '⚠️' },
  { value: 'hazard_ahead', label: 'Hazard Ahead', icon: '🛑' },
  { value: 'reached_destination', label: 'Arrived', icon: '🏁' }
];

export default function RideStatusSelector({ rideId, onStatusUpdated }) {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [currentStatus, setCurrentStatus] = useState('on_route');

  const handleSelect = async (statusVal) => {
    setCurrentStatus(statusVal);
    try {
      await api.post(`/statuses/${rideId}`, { status: statusVal });
      if (socket) {
        socket.emit('status_change', {
          rideId,
          status: statusVal,
          user: { id: user._id || user.id, name: user.name }
        });
      }
      if (onStatusUpdated) onStatusUpdated(statusVal);
    } catch (err) {
      console.error('Failed to update status:', err.message);
    }
  };

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
      {STATUS_OPTIONS.map((opt) => (
        <button
          key={opt.value}
          onClick={() => handleSelect(opt.value)}
          className="btn-secondary"
          style={{
            padding: '6px 12px',
            fontSize: '0.8rem',
            backgroundColor: currentStatus === opt.value ? 'var(--color-racing-red)' : 'var(--color-charcoal)',
            color: '#fff',
            borderColor: currentStatus === opt.value ? 'var(--color-racing-red)' : 'rgba(255,255,255,0.1)'
          }}
        >
          <span>{opt.icon}</span>
          <span>{opt.label}</span>
        </button>
      ))}
    </div>
  );
}
