import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import api from '../services/api';
import MapView from '../components/MapView';
import ChatDrawer from '../components/ChatDrawer';
import VoiceCallModal from '../components/VoiceCallModal';
import RideStatusSelector from '../components/RideStatusSelector';
import EmergencyBanner from '../components/EmergencyBanner';

export default function RideRoom() {
  const { id: rideId } = useParams();
  const { user } = useAuth();
  const { socket } = useSocket();
  const navigate = useNavigate();

  const [ride, setRide] = useState(null);
  const [members, setMembers] = useState([]);
  const [userRole, setUserRole] = useState('member');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Live Tracking state
  const [riderPositions, setRiderPositions] = useState([]);
  const [followRiderId, setFollowRiderId] = useState(null);
  const [activeAlert, setActiveAlert] = useState(null);

  // Modals & Drawers
  const [chatOpen, setChatOpen] = useState(false);
  const [activeCallUser, setActiveCallUser] = useState(null);
  const [copied, setCopied] = useState(false);

  // Fetch full ride and members
  const fetchRideDetails = async () => {
    try {
      const data = await api.get(`/rides/${rideId}`);
      setRide(data.ride);
      setMembers(data.members || []);
      setUserRole(data.userRole || 'member');

      // Fetch active alerts
      const alertData = await api.get(`/emergency/${rideId}`);
      if (alertData.alerts && alertData.alerts.length > 0) {
        const active = alertData.alerts.find(a => a.status === 'active');
        if (active) setActiveAlert(active);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRideDetails();
  }, [rideId]);

  // Socket.IO Room Joining & Real-Time Event Handlers
  useEffect(() => {
    if (!socket || !user || !rideId) return;

    socket.emit('join_ride_room', {
      rideId,
      user: { id: user._id || user.id, name: user.name, vehicleType: user.vehicleType }
    });

    socket.on('ride_started_broadcast', () => {
      setRide(prev => ({ ...prev, status: 'active' }));
    });

    socket.on('ride_ended_broadcast', () => {
      setRide(prev => ({ ...prev, status: 'completed' }));
    });

    socket.on('receive_location', (locData) => {
      setRiderPositions(prev => {
        const filtered = prev.filter(p => p.userId !== locData.userId);
        return [...filtered, locData];
      });
    });

    socket.on('member_ready_updated', ({ userId, isReady }) => {
      setMembers(prev => prev.map(m => {
        if ((m.user?._id || m.user) === userId) {
          return { ...m, isReady };
        }
        return m;
      }));
    });

    socket.on('receive_sos_alert', (alert) => {
      setActiveAlert(alert);
    });

    socket.on('receive_sos_acknowledged', ({ alertId }) => {
      setActiveAlert(null);
    });

    socket.on('incoming_call', ({ callerInfo }) => {
      if (window.confirm(`📞 Incoming Voice Call from ${callerInfo.name}. Accept?`)) {
        setActiveCallUser(callerInfo);
      }
    });

    return () => {
      socket.off('ride_started_broadcast');
      socket.off('ride_ended_broadcast');
      socket.off('receive_location');
      socket.off('member_ready_updated');
      socket.off('receive_sos_alert');
      socket.off('incoming_call');
    };
  }, [socket, user, rideId]);

  // Actions
  const handleToggleReady = async () => {
    try {
      const data = await api.put(`/members/${rideId}/ready`);
      setMembers(prev => prev.map(m => {
        if ((m.user?._id || m.user) === (user._id || user.id)) {
          return { ...m, isReady: data.isReady };
        }
        return m;
      }));
      if (socket) {
        socket.emit('member_ready_toggle', {
          rideId,
          userId: user._id || user.id,
          isReady: data.isReady
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleStartRide = async () => {
    if (!window.confirm('Start this ride now? All members will be transitioned to the live GPS navigation room.')) return;
    try {
      await api.post(`/rides/${rideId}/start`);
      setRide(prev => ({ ...prev, status: 'active' }));
      if (socket) {
        socket.emit('ride_started_event', { rideId });
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleEndRide = async () => {
    if (!window.confirm('End this road trip? This will record the ride into everyone\'s personal ride history.')) return;
    try {
      await api.post(`/rides/${rideId}/end`);
      setRide(prev => ({ ...prev, status: 'completed' }));
      if (socket) {
        socket.emit('ride_ended_event', { rideId });
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleLocationUpdate = (loc) => {
    if (socket && user) {
      socket.emit('send_location', {
        rideId,
        user: { id: user._id || user.id, name: user.name, vehicleType: user.vehicleType },
        ...loc
      });
    }
  };

  const handleTriggerSOS = async () => {
    if (!window.confirm('Trigger Emergency SOS to all riders in this room?')) return;
    try {
      const alert = await api.post(`/emergency/${rideId}`, {
        type: 'Emergency SOS',
        message: `${user.name} reported roadside emergency!`
      });
      setActiveAlert(alert.alert);
      if (socket) {
        socket.emit('sos_alert', {
          rideId,
          user: { id: user._id || user.id, name: user.name },
          message: `${user.name} reported roadside emergency!`
        });
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAcknowledgeAlert = async (alertId) => {
    try {
      await api.put(`/emergency/${alertId}/acknowledge`);
      setActiveAlert(null);
      if (socket) {
        socket.emit('sos_acknowledged', { rideId, alertId, userName: user.name });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCopyInvite = () => {
    const inviteUrl = `${window.location.origin}/join/${ride.rideCode}`;
    navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <h2 style={{ fontFamily: 'var(--font-display)' }}>Loading Private Ride Room...</h2>
      </div>
    );
  }

  if (error || !ride) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <h2>⚠️ {error || 'Ride Not Found or Access Denied'}</h2>
        <button onClick={() => navigate('/')} className="btn-secondary" style={{ marginTop: '20px' }}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  const isCaptain = userRole === 'captain' || String(ride.captain?._id || ride.captain) === String(user?._id || user?.id);
  const isActive = ride.status === 'active';
  const isCompleted = ride.status === 'completed';

  return (
    <div className="container" style={{ padding: '24px 20px' }}>
      {/* High-priority SOS Banner */}
      <EmergencyBanner alert={activeAlert} onAcknowledge={handleAcknowledgeAlert} />

      {/* Top Header Card */}
      <div className="glass-card" style={{ marginBottom: '20px', padding: '20px 28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', color: '#fff' }}>
                {ride.name}
              </h1>
              <span className={`badge badge-${isActive ? 'active' : isCompleted ? 'completed' : 'upcoming'}`}>
                {ride.status.toUpperCase()}
              </span>
            </div>
            <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem', marginTop: '6px' }}>
              📍 {ride.startLocation.name} ➔ 🏁 {ride.destination.name} | 📅 {ride.plannedDate} @ {ride.plannedTime}
            </div>
          </div>

          {/* Quick Actions Bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button onClick={handleCopyInvite} className="btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
              {copied ? '✓ Copied Link' : `📋 Code: ${ride.rideCode}`}
            </button>

            <button onClick={() => setChatOpen(!chatOpen)} className="btn-secondary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
              💬 Chat
            </button>

            {isActive && (
              <button onClick={handleTriggerSOS} className="btn-danger" style={{ padding: '8px 16px', fontSize: '0.85rem', fontWeight: 800 }}>
                🚨 SOS Alert
              </button>
            )}

            {isCaptain && !isActive && !isCompleted && (
              <button onClick={handleStartRide} className="btn-primary" style={{ padding: '8px 20px', fontSize: '0.9rem' }}>
                Start Ride 🚀
              </button>
            )}

            {isCaptain && isActive && (
              <button onClick={handleEndRide} className="btn-danger" style={{ padding: '8px 20px', fontSize: '0.9rem' }}>
                End Ride 🏁
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Grid: Interactive Map & Live Sidebar */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '20px', minHeight: '520px' }}>
        {/* Map View */}
        <div className="glass-card" style={{ padding: '12px', height: '600px', display: 'flex', flexDirection: 'column' }}>
          <MapView
            startLocation={ride.startLocation}
            destination={ride.destination}
            riders={riderPositions}
            followRiderId={followRiderId}
            onLocationUpdate={handleLocationUpdate}
            isLive={isActive}
          />
        </div>

        {/* Members & Status Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Rider Status Selector (Active Mode) */}
          {isActive && (
            <div className="glass-card" style={{ padding: '16px' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase', marginBottom: '10px', color: 'var(--color-orange)' }}>
                Update Your Ride Status
              </div>
              <RideStatusSelector rideId={rideId} />
            </div>
          )}

          {/* Group Members List */}
          <div className="glass-card" style={{ padding: '20px', flex: 1, overflowY: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: '#fff' }}>
                CREW MEMBERS ({members.length})
              </h3>
              {!isActive && !isCompleted && (
                <button
                  onClick={handleToggleReady}
                  style={{
                    background: 'none',
                    color: members.find(m => (m.user?._id || m.user) === (user._id || user.id))?.isReady ? 'var(--color-emerald)' : 'var(--color-text-muted)',
                    fontWeight: 700,
                    fontSize: '0.8rem'
                  }}
                >
                  {members.find(m => (m.user?._id || m.user) === (user._id || user.id))?.isReady ? '✓ Ready' : 'Set Ready'}
                </button>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {members.map((m) => {
                const isMe = (m.user?._id || m.user) === (user._id || user.id);
                const mName = m.user?.name || 'Rider';
                return (
                  <div key={m._id} style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.04)',
                    padding: '10px 14px',
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        backgroundColor: m.role === 'captain' ? 'var(--color-racing-red)' : 'var(--color-charcoal-light)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: '0.85rem'
                      }}>
                        {mName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span>{mName}</span>
                          {m.role === 'captain' && <span style={{ fontSize: '0.7rem', color: 'var(--color-orange)' }}>👑</span>}
                          {isMe && <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>(You)</span>}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                          {m.vehicleType || m.user?.vehicleType || 'Vehicle'} • {m.isReady ? '🟢 Ready' : '⏳ Waiting'}
                        </div>
                      </div>
                    </div>

                    {/* Actions: Call or Follow */}
                    {!isMe && (
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          onClick={() => setActiveCallUser({ id: m.user?._id || m.user, name: mName })}
                          style={{ background: 'none', fontSize: '1rem', padding: '4px' }}
                          title="Call rider (WebRTC Voice)"
                        >
                          📞
                        </button>
                        {isActive && (
                          <button
                            onClick={() => setFollowRiderId(m.user?._id || m.user)}
                            style={{
                              background: followRiderId === (m.user?._id || m.user) ? 'var(--color-racing-red)' : 'transparent',
                              borderRadius: '4px',
                              padding: '2px 6px',
                              fontSize: '0.75rem',
                              color: '#fff'
                            }}
                            title="Follow Rider Location"
                          >
                            🎯
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Slide-out Chat Drawer */}
      <ChatDrawer rideId={rideId} isOpen={chatOpen} onClose={() => setChatOpen(false)} />

      {/* WebRTC Voice Call Modal */}
      {activeCallUser && (
        <VoiceCallModal
          rideId={rideId}
          targetUser={activeCallUser}
          onEndCall={() => setActiveCallUser(null)}
        />
      )}
    </div>
  );
}
