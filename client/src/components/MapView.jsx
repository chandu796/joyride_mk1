import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';

export default function MapView({
  startLocation,
  destination,
  riders = [],
  followRiderId = null,
  onLocationUpdate = null,
  isLive = false
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef({});
  const routePolylineRef = useRef(null);
  const routeCoordsRef = useRef([]);
  const simMarkerRef = useRef(null);
  const simIntervalRef = useRef(null);

  const [routeInfo, setRouteInfo] = useState({ distanceKm: 0, durationMin: 0 });
  const [gpsActive, setGpsActive] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simSpeed, setSimSpeed] = useState(0);
  const [simProgress, setSimProgress] = useState(0);

  // 1. Initialize Map with Free OpenStreetMap Tiles (NO API KEY REQUIRED)
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    const defaultLat = startLocation?.lat || 12.9716;
    const defaultLng = startLocation?.lng || 77.5946;

    const map = L.map(mapContainerRef.current, {
      zoomControl: true,
      attributionControl: false
    }).setView([defaultLat, defaultLng], 12);

    // Standard OpenStreetMap tiles - 100% Free, No token/API keys required
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    mapInstanceRef.current = map;

    // Fix map rendering when container size updates
    setTimeout(() => {
      map.invalidateSize();
    }, 200);

    return () => {
      if (simIntervalRef.current) clearInterval(simIntervalRef.current);
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // 2. Fetch OSRM Road Route & Plot Start / Finish Pins
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !startLocation || !destination) return;

    // Start Pin (Green)
    const startIcon = L.divIcon({
      className: 'start-pin',
      html: `
        <div style="background:#2ECC71; color:#fff; width:34px; height:34px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-weight:800; border:2.5px solid #fff; box-shadow:0 4px 15px rgba(0,0,0,0.5); font-family:sans-serif; font-size:14px;">
          A
        </div>
      `,
      iconSize: [34, 34],
      iconAnchor: [17, 17]
    });

    // Destination Pin (Racing Red)
    const destIcon = L.divIcon({
      className: 'dest-pin',
      html: `
        <div style="background:#E63946; color:#fff; width:34px; height:34px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-weight:800; border:2.5px solid #fff; box-shadow:0 4px 15px rgba(230,57,70,0.6); font-family:sans-serif; font-size:16px;">
          🏁
        </div>
      `,
      iconSize: [34, 34],
      iconAnchor: [17, 17]
    });

    L.marker([startLocation.lat, startLocation.lng], { icon: startIcon })
      .bindPopup(`<b>Start Point:</b><br/>${startLocation.name}`)
      .addTo(map);

    L.marker([destination.lat, destination.lng], { icon: destIcon })
      .bindPopup(`<b>Destination:</b><br/>${destination.name}`)
      .addTo(map);

    // Fetch real driving route from OSRM
    const fetchRoute = async () => {
      try {
        const url = `https://router.project-osrm.org/route/v1/driving/${startLocation.lng},${startLocation.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson`;
        const res = await fetch(url);
        const data = await res.json();

        if (data.routes && data.routes.length > 0) {
          const route = data.routes[0];
          const coords = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
          routeCoordsRef.current = coords;

          if (routePolylineRef.current) {
            routePolylineRef.current.remove();
          }

          // Road polyline with racing red outline
          const polyline = L.polyline(coords, {
            color: '#E63946',
            weight: 6,
            opacity: 0.9,
            lineJoin: 'round',
            lineCap: 'round'
          }).addTo(map);

          routePolylineRef.current = polyline;
          map.fitBounds(polyline.getBounds(), { padding: [50, 50] });

          setRouteInfo({
            distanceKm: (route.distance / 1000).toFixed(1),
            durationMin: Math.round(route.duration / 60)
          });
        }
      } catch (err) {
        console.warn('OSRM Route fallback:', err.message);
        const straightCoords = [
          [startLocation.lat, startLocation.lng],
          [destination.lat, destination.lng]
        ];
        routeCoordsRef.current = straightCoords;
        const polyline = L.polyline(straightCoords, {
          color: '#E63946',
          weight: 5,
          dashArray: '8, 8'
        }).addTo(map);
        routePolylineRef.current = polyline;
        map.fitBounds(polyline.getBounds(), { padding: [50, 50] });
      }
    };

    fetchRoute();
  }, [startLocation, destination]);

  // 3. Render Live Rider Markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    riders.forEach((rider) => {
      const uId = rider.userId || rider._id;
      if (!uId || !rider.lat || !rider.lng) return;

      const isBike = rider.vehicleType?.toLowerCase().includes('bike') || rider.vehicleType?.toLowerCase().includes('motorcycle');
      const iconHtml = `
        <div style="background:#FF6B35; color:#fff; padding:4px 10px; border-radius:14px; font-weight:700; font-size:12px; display:flex; align-items:center; gap:6px; box-shadow:0 4px 15px rgba(0,0,0,0.5); border:2px solid #fff; white-space:nowrap; transform:translateY(-10px);">
          <span>${isBike ? '🏍️' : '🚗'}</span>
          <span>${rider.userName || 'Rider'}</span>
          ${rider.speed ? `<span style="opacity:0.8; font-size:10px;">${Math.round(rider.speed)} km/h</span>` : ''}
        </div>
      `;

      const markerIcon = L.divIcon({
        className: 'rider-live-marker',
        html: iconHtml,
        iconSize: [90, 28],
        iconAnchor: [45, 14]
      });

      if (markersRef.current[uId]) {
        markersRef.current[uId].setLatLng([rider.lat, rider.lng]);
      } else {
        markersRef.current[uId] = L.marker([rider.lat, rider.lng], { icon: markerIcon }).addTo(map);
      }

      if (followRiderId && String(uId) === String(followRiderId)) {
        map.panTo([rider.lat, rider.lng], { animate: true, duration: 0.8 });
      }
    });
  }, [riders, followRiderId]);

  // 4. Genuine Road-Following Live GPS Simulation Mode
  const toggleSimulation = () => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (isSimulating) {
      if (simIntervalRef.current) clearInterval(simIntervalRef.current);
      if (simMarkerRef.current) {
        simMarkerRef.current.remove();
        simMarkerRef.current = null;
      }
      setIsSimulating(false);
      setSimSpeed(0);
      setSimProgress(0);
      return;
    }

    const coords = routeCoordsRef.current;
    if (!coords || coords.length < 2) {
      alert('Route coordinates are loading. Please wait 1 second and retry.');
      return;
    }

    setIsSimulating(true);

    // Create the animated lead vehicle marker
    const leadVehicleIcon = L.divIcon({
      className: 'lead-sim-vehicle',
      html: `
        <div style="display:flex; flex-direction:column; align-items:center;">
          <div style="background:#E63946; color:#fff; padding:3px 8px; border-radius:10px; font-size:11px; font-weight:800; font-family:sans-serif; box-shadow:0 2px 8px rgba(0,0,0,0.5); border:1px solid #fff; white-space:nowrap; margin-bottom:4px;">
            🏍️ Joyride Lead
          </div>
          <div style="width:24px; height:24px; background:#FF6B35; border:3px solid #fff; border-radius:50%; box-shadow:0 0 15px rgba(255,107,53,0.8); animation:pulse 1s infinite;"></div>
        </div>
      `,
      iconSize: [100, 50],
      iconAnchor: [50, 40]
    });

    const startPos = coords[0];
    const simMarker = L.marker(startPos, { icon: leadVehicleIcon, zIndexOffset: 1000 }).addTo(map);
    simMarkerRef.current = simMarker;

    let index = 0;
    const totalPoints = coords.length;

    simIntervalRef.current = setInterval(() => {
      if (index >= totalPoints - 1) {
        // Reached destination!
        clearInterval(simIntervalRef.current);
        setIsSimulating(false);
        setSimSpeed(0);
        setSimProgress(100);
        alert('🏁 Simulated Road Trip completed! Reached the destination.');
        return;
      }

      index += 1;
      const currentPoint = coords[index];
      simMarker.setLatLng(currentPoint);

      // Smooth camera follow
      map.panTo(currentPoint, { animate: true, duration: 0.2 });

      // Generate realistic cruise speed (60 - 85 km/h)
      const currentSpeed = Math.floor(65 + Math.sin(index / 5) * 15);
      setSimSpeed(currentSpeed);
      setSimProgress(Math.round((index / totalPoints) * 100));

      // Broadcast simulated location to group members
      if (onLocationUpdate) {
        onLocationUpdate({
          lat: currentPoint[0],
          lng: currentPoint[1],
          speed: currentSpeed,
          heading: 90,
          isSimulated: true
        });
      }
    }, 250); // Updates position smoothly every 250ms along the actual road
  };

  // 5. Browser Geolocation Tracking
  const toggleRealGps = () => {
    if (!navigator.geolocation) {
      alert('Browser geolocation is not supported on this device.');
      return;
    }

    if (gpsActive) {
      setGpsActive(false);
      return;
    }

    setGpsActive(true);
    navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, speed, heading } = pos.coords;
        if (mapInstanceRef.current) {
          mapInstanceRef.current.panTo([latitude, longitude], { animate: true });
        }
        if (onLocationUpdate) {
          onLocationUpdate({
            lat: latitude,
            lng: longitude,
            speed: speed || 0,
            heading: heading || 0,
            isSimulated: false
          });
        }
      },
      (err) => {
        console.warn('Geolocation warning:', err.message);
        setGpsActive(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleRecenter = () => {
    const map = mapInstanceRef.current;
    if (map && routePolylineRef.current) {
      map.fitBounds(routePolylineRef.current.getBounds(), { padding: [50, 50] });
    }
  };

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: '450px', borderRadius: '16px', overflow: 'hidden' }}>
      {/* Real Map Container */}
      <div ref={mapContainerRef} style={{ width: '100%', height: '100%', minHeight: '450px' }} />

      {/* Top Left: Route Distance / ETA Badge */}
      <div style={{
        position: 'absolute',
        top: '16px',
        left: '16px',
        zIndex: 500,
        display: 'flex',
        flexWrap: 'wrap',
        gap: '8px'
      }}>
        {routeInfo.distanceKm > 0 && (
          <div style={{
            background: 'rgba(10, 10, 15, 0.92)',
            border: '1.5px solid rgba(255, 255, 255, 0.2)',
            padding: '8px 16px',
            borderRadius: '20px',
            fontSize: '0.85rem',
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            color: '#fff',
            boxShadow: '0 4px 15px rgba(0,0,0,0.5)'
          }}>
            <span>🛣️ {routeInfo.distanceKm} km</span>
            <span>⏱️ ~{routeInfo.durationMin} mins</span>
          </div>
        )}

        {/* Live Speedometer HUD during Simulation */}
        {isSimulating && (
          <div style={{
            background: 'linear-gradient(135deg, #E63946, #FF6B35)',
            color: '#fff',
            padding: '8px 16px',
            borderRadius: '20px',
            fontSize: '0.85rem',
            fontWeight: 900,
            fontFamily: 'sans-serif',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 0 20px rgba(230,57,70,0.7)',
            animation: 'pulse 1s infinite'
          }}>
            <span>⚡ {simSpeed} km/h</span>
            <span>({simProgress}% completed)</span>
          </div>
        )}
      </div>

      {/* Top Right: Simulation & GPS Controls */}
      <div style={{
        position: 'absolute',
        top: '16px',
        right: '16px',
        zIndex: 500,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: '8px'
      }}>
        {/* Prominent Simulation Button */}
        <button
          onClick={toggleSimulation}
          className="btn-primary"
          style={{
            backgroundColor: isSimulating ? '#c0392b' : 'var(--color-racing-red)',
            padding: '10px 18px',
            fontSize: '0.85rem',
            fontWeight: 800,
            boxShadow: '0 4px 15px rgba(0,0,0,0.4)',
            cursor: 'pointer'
          }}
        >
          {isSimulating ? '⏹ Stop Simulation' : '▶ Live Road Trip Simulation'}
        </button>

        {isLive && (
          <button
            onClick={toggleRealGps}
            className="btn-secondary"
            style={{
              padding: '8px 14px',
              fontSize: '0.8rem',
              backgroundColor: gpsActive ? 'var(--color-emerald)' : 'rgba(15,15,25,0.92)',
              color: '#fff'
            }}
          >
            {gpsActive ? '🛰️ Real GPS Active' : '📍 Use Real GPS'}
          </button>
        )}
      </div>

      {/* Bottom Right: Recenter */}
      <div style={{
        position: 'absolute',
        bottom: '16px',
        right: '16px',
        zIndex: 500
      }}>
        <button
          onClick={handleRecenter}
          className="btn-secondary"
          style={{
            padding: '8px 16px',
            fontSize: '0.85rem',
            backgroundColor: 'rgba(10, 10, 15, 0.92)',
            color: '#fff',
            fontWeight: 600
          }}
        >
          🎯 Recenter Route
        </button>
      </div>
    </div>
  );
}
