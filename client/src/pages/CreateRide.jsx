import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import MapView from '../components/MapView';

const POPULAR_ROUTES = [
  {
    name: 'Dawn Patrol to Nandi Hills',
    start: { name: 'Bangalore City Center, India', lat: 12.9716, lng: 77.5946 },
    dest: { name: 'Nandi Hills, Karnataka, India', lat: 13.3702, lng: 77.6835 },
    category: 'Bike / Motorcycle',
    vehicle: 'Royal Enfield Himalayan'
  },
  {
    name: 'Ghats Cruise to Lonavala',
    start: { name: 'Mumbai Marine Drive, India', lat: 18.9432, lng: 72.8234 },
    dest: { name: 'Lonavala Hills, Maharashtra, India', lat: 18.7557, lng: 73.4091 },
    category: 'Car',
    vehicle: 'Sedan'
  },
  {
    name: 'Western Ghats Escape to Coorg',
    start: { name: 'Mysore Palace, Karnataka, India', lat: 12.3051, lng: 76.6551 },
    dest: { name: 'Coorg / Madikeri, India', lat: 12.4244, lng: 75.7382 },
    category: 'Bike / Motorcycle',
    vehicle: 'KTM 390 Adventure'
  }
];

export default function CreateRide() {
  const navigate = useNavigate();

  const [name, setName] = useState(POPULAR_ROUTES[0].name);
  const [startQuery, setStartQuery] = useState(POPULAR_ROUTES[0].start.name);
  const [startLoc, setStartLoc] = useState(POPULAR_ROUTES[0].start);
  const [destQuery, setDestQuery] = useState(POPULAR_ROUTES[0].dest.name);
  const [destLoc, setDestLoc] = useState(POPULAR_ROUTES[0].dest);

  const [plannedDate, setPlannedDate] = useState(new Date().toISOString().split('T')[0]);
  const [plannedTime, setPlannedTime] = useState('06:00');
  const [vehicleCategory, setVehicleCategory] = useState(POPULAR_ROUTES[0].category);
  const [vehicleType, setVehicleType] = useState(POPULAR_ROUTES[0].vehicle);
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const selectPreset = (route) => {
    setName(route.name);
    setStartQuery(route.start.name);
    setStartLoc(route.start);
    setDestQuery(route.dest.name);
    setDestLoc(route.dest);
    setVehicleCategory(route.category);
    setVehicleType(route.vehicle);
  };

  const handleGeocode = async (query, isStart) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (data && data.length > 0) {
        const item = {
          name: data[0].display_name.split(',').slice(0, 3).join(','),
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon)
        };
        if (isStart) setStartLoc(item);
        else setDestLoc(item);
      }
    } catch (e) {
      console.warn('Geocode fallback');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload = {
        name,
        startLocation: startLoc,
        destination: destLoc,
        plannedDate,
        plannedTime,
        vehicleCategory,
        vehicleType,
        description
      };

      const data = await api.post('/rides', payload);
      navigate(`/ride/${data.ride._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ padding: '40px 20px', maxWidth: '850px' }}>
      <div className="glass-card" style={{ padding: '36px' }}>
        <div style={{ marginBottom: '24px' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', color: '#fff' }}>
            CREATE PRIVATE RIDE
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>
            Select starting location and destination. A private waiting room and ride code will be generated.
          </p>
        </div>

        {/* Quick Route Preset Pills */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-orange)', textTransform: 'uppercase', marginBottom: '8px' }}>
            ⚡ Quick Route Presets
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {POPULAR_ROUTES.map((r, i) => (
              <button
                key={i}
                type="button"
                onClick={() => selectPreset(r)}
                className="btn-secondary"
                style={{
                  padding: '6px 14px',
                  fontSize: '0.8rem',
                  backgroundColor: name === r.name ? 'rgba(230,57,70,0.2)' : 'rgba(255,255,255,0.05)',
                  borderColor: name === r.name ? 'var(--color-racing-red)' : 'rgba(255,255,255,0.1)'
                }}
              >
                📍 {r.name}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div style={{ backgroundColor: 'rgba(230, 57, 70, 0.15)', border: '1px solid #E63946', color: '#fff', padding: '10px 14px', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '20px' }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Ride Name</label>
            <input
              type="text"
              required
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Weekend Dawn Patrol"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Starting Point</label>
              <input
                type="text"
                required
                className="form-input"
                value={startQuery}
                onChange={(e) => setStartQuery(e.target.value)}
                onBlur={() => handleGeocode(startQuery, true)}
                placeholder="City, Landmark"
              />
              <span style={{ fontSize: '0.75rem', color: 'var(--color-emerald)' }}>
                📍 Lat: {startLoc.lat.toFixed(4)}, Lng: {startLoc.lng.toFixed(4)}
              </span>
            </div>

            <div className="form-group">
              <label className="form-label">Destination</label>
              <input
                type="text"
                required
                className="form-input"
                value={destQuery}
                onChange={(e) => setDestQuery(e.target.value)}
                onBlur={() => handleGeocode(destQuery, false)}
                placeholder="Destination"
              />
              <span style={{ fontSize: '0.75rem', color: 'var(--color-racing-red)' }}>
                🏁 Lat: {destLoc.lat.toFixed(4)}, Lng: {destLoc.lng.toFixed(4)}
              </span>
            </div>
          </div>

          {/* Interactive Road Map Preview & Live Simulation */}
          <div style={{ margin: '20px 0', borderRadius: '14px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ padding: '10px 16px', backgroundColor: 'rgba(20,20,30,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff' }}>
                🗺️ Live Road Route Preview (OpenStreetMap + OSRM)
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-emerald)' }}>
                No API Key Required • 100% Free
              </span>
            </div>
            <div style={{ height: '360px', width: '100%' }}>
              <MapView
                startLocation={startLoc}
                destination={destLoc}
                isLive={false}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Planned Date</label>
              <input
                type="date"
                required
                className="form-input"
                value={plannedDate}
                onChange={(e) => setPlannedDate(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Planned Time</label>
              <input
                type="time"
                required
                className="form-input"
                value={plannedTime}
                onChange={(e) => setPlannedTime(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Vehicle Category</label>
              <select
                className="form-input"
                value={vehicleCategory}
                onChange={(e) => setVehicleCategory(e.target.value)}
              >
                <option value="Bike / Motorcycle">🏍️ Bike / Motorcycle</option>
                <option value="Car">🚗 Car</option>
                <option value="Other">🚐 Other</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Vehicle Type</label>
              <input
                type="text"
                className="form-input"
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value)}
                placeholder="e.g. Royal Enfield Himalayan"
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '24px' }}>
            <label className="form-label">Ride Brief / Notes (Optional)</label>
            <textarea
              className="form-input"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Fuel stop at 45km, meeting point details, etc."
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary" style={{ width: '100%', padding: '14px', fontSize: '1rem' }}>
            {submitting ? 'Creating Ride Room...' : 'Generate Private Waiting Room 🏁'}
          </button>
        </form>
      </div>
    </div>
  );
}
