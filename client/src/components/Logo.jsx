import React from 'react';
import { Link } from 'react-router-dom';

export default function Logo({ size = 'medium' }) {
  const isLarge = size === 'large';
  return (
    <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
      <div style={{
        width: isLarge ? '48px' : '36px',
        height: isLarge ? '48px' : '36px',
        backgroundColor: '#E63946',
        borderRadius: '8px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 0 15px rgba(230, 57, 70, 0.6)',
        transform: 'skewX(-8deg)'
      }}>
        <span style={{
          color: '#fff',
          fontFamily: 'var(--font-display)',
          fontWeight: 900,
          fontSize: isLarge ? '24px' : '18px',
          fontStyle: 'italic'
        }}>J</span>
      </div>
      <div>
        <div style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: isLarge ? '26px' : '19px',
          color: '#fff',
          letterSpacing: '1px',
          lineHeight: 1
        }}>
          JOYRIDE <span style={{ color: '#E63946' }}>MK1</span>
        </div>
        <div style={{
          fontSize: isLarge ? '11px' : '9px',
          color: '#FF6B35',
          fontFamily: 'var(--font-display)',
          letterSpacing: '1.5px',
          textTransform: 'uppercase',
          marginTop: '3px'
        }}>
          Ride Together. Stay Together.
        </div>
      </div>
    </Link>
  );
}
