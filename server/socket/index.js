const setupSocket = (io) => {
  io.on('connection', (socket) => {
    // Join a specific private ride room
    socket.on('join_ride_room', ({ rideId, user }) => {
      socket.join(rideId);
      socket.rideId = rideId;
      socket.user = user;
      socket.to(rideId).emit('user_joined_room', {
        user,
        message: `${user ? user.name : 'A rider'} joined the room.`
      });
    });

    // Real-time location broadcast
    socket.on('send_location', (data) => {
      const { rideId, user, lat, lng, speed, heading, isSimulated } = data;
      io.to(rideId).emit('receive_location', {
        userId: user ? user.id || user._id : 'unknown',
        userName: user ? user.name : 'Rider',
        vehicleType: user ? user.vehicleType : 'Car',
        lat,
        lng,
        speed,
        heading,
        isSimulated: !!isSimulated,
        timestamp: new Date().toISOString()
      });
    });

    // Real-time group chat
    socket.on('send_chat_message', (data) => {
      const { rideId, message, user } = data;
      io.to(rideId).emit('receive_chat_message', {
        _id: Date.now().toString(),
        ride: rideId,
        user: user ? user.id || user._id : 'unknown',
        senderName: user ? user.name : 'Rider',
        message,
        createdAt: new Date().toISOString()
      });
    });

    // Rider status change
    socket.on('status_change', (data) => {
      const { rideId, status, user, note } = data;
      io.to(rideId).emit('receive_status_change', {
        userId: user ? user.id || user._id : 'unknown',
        userName: user ? user.name : 'Rider',
        status,
        note,
        timestamp: new Date().toISOString()
      });
    });

    // Ride lifecycle events
    socket.on('ride_started_event', ({ rideId }) => {
      io.to(rideId).emit('ride_started_broadcast', { rideId });
    });

    socket.on('ride_ended_event', ({ rideId }) => {
      io.to(rideId).emit('ride_ended_broadcast', { rideId });
    });

    socket.on('member_ready_toggle', ({ rideId, userId, isReady }) => {
      io.to(rideId).emit('member_ready_updated', { userId, isReady });
    });

    // Emergency SOS Alert
    socket.on('sos_alert', (data) => {
      const { rideId, user, lat, lng, message } = data;
      io.to(rideId).emit('receive_sos_alert', {
        _id: Date.now().toString(),
        userId: user ? user.id || user._id : 'unknown',
        userName: user ? user.name : 'Rider',
        lat,
        lng,
        message: message || 'SOS Emergency Alert triggered!',
        status: 'active',
        createdAt: new Date().toISOString()
      });
    });

    socket.on('sos_acknowledged', ({ rideId, alertId, userName }) => {
      io.to(rideId).emit('receive_sos_acknowledged', { alertId, userName });
    });

    // ── WebRTC 1-to-1 Voice Calling Signaling ──
    socket.on('call_user', ({ targetUserId, callerInfo, signalData, rideId }) => {
      socket.to(rideId).emit('incoming_call', {
        targetUserId,
        callerInfo,
        signalData
      });
    });

    socket.on('answer_call', ({ signalData, targetUserId, rideId }) => {
      socket.to(rideId).emit('call_accepted', {
        signalData,
        targetUserId
      });
    });

    socket.on('reject_call', ({ targetUserId, rideId }) => {
      socket.to(rideId).emit('call_rejected', { targetUserId });
    });

    socket.on('end_call', ({ targetUserId, rideId }) => {
      socket.to(rideId).emit('call_ended', { targetUserId });
    });

    socket.on('ice_candidate', ({ candidate, targetUserId, rideId }) => {
      socket.to(rideId).emit('receive_ice_candidate', {
        candidate,
        targetUserId
      });
    });

    socket.on('disconnect', () => {
      if (socket.rideId && socket.user) {
        socket.to(socket.rideId).emit('user_left_room', {
          userId: socket.user.id || socket.user._id,
          userName: socket.user.name
        });
      }
    });
  });
};

module.exports = { setupSocket };
