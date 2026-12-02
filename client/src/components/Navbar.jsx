import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import Logo from './Logo';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { connected } = useSocket();
  const navigate = useNavigate();

  return (
    <nav style={{
      height: '70px',
      borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
      backgroundColor: 'rgba(10, 10, 15, 0.95)',
      backdropFilter: 'blur(10px)',
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      display: 'flex',
      alignItems: 'center'
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
        <Logo />

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          {user ? (
            <>
              <Link to="/create-ride" className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                + Create Ride
              </Link>
              <Link to="/join-ride" className="btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                Join Code
              </Link>
              <Link to="/history" style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', fontWeight: 600 }}>
                My History
              </Link>

              {/* User Pill */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderLeft: '1px solid rgba(255, 255, 255, 0.1)', paddingLeft: '16px' }}>
                <Link to="/profile" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--color-charcoal-light)',
                    border: '1.5px solid var(--color-racing-red)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.85rem'
                  }}>
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{user.name}</span>
                </Link>
                <button onClick={logout} style={{
                  background: 'none',
                  color: 'var(--color-text-muted)',
                  fontSize: '0.8rem',
                  padding: '4px 8px'
                }}>
                  Logout
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary" style={{ padding: '8px 18px', fontSize: '0.85rem' }}>
                Login
              </Link>
              <Link to="/register" className="btn-primary" style={{ padding: '8px 18px', fontSize: '0.85rem' }}>
                Get Started
              </Link>
            </>
          )}

          {/* Real-time connection indicator */}
          <div title={connected ? 'Real-time WebSocket Active' : 'Connecting WebSocket...'} style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: connected ? 'var(--color-emerald)' : '#e74c3c',
            boxShadow: connected ? '0 0 8px var(--color-emerald)' : 'none'
          }} />
        </div>
      </div>
    </nav>
  );
}
