const Ride = require('../models/Ride');
const RideMember = require('../models/RideMember');

exports.joinRide = async (req, res) => {
  try {
    const { rideCode } = req.body;
    if (!rideCode) return res.status(400).json({ success: false, message: 'Ride code is required' });

    const ride = await Ride.findOne({ rideCode: rideCode.toUpperCase().trim() });
    if (!ride) return res.status(404).json({ success: false, message: 'Invalid ride code' });

    if (ride.status === 'completed' || ride.status === 'cancelled') {
      return res.status(400).json({ success: false, message: 'This ride has already ended or been cancelled.' });
    }

    let member = await RideMember.findOne({ ride: ride._id, user: req.user._id });
    if (!member) {
      member = await RideMember.create({
        ride: ride._id,
        user: req.user._id,
        role: String(ride.captain) === String(req.user._id) ? 'captain' : 'member',
        vehicleType: req.user.vehicleType || 'Car',
        isReady: false
      });
    }

    res.json({ success: true, message: 'Joined ride room successfully', rideId: ride._id, member });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getRideMembers = async (req, res) => {
  try {
    const members = await RideMember.find({ ride: req.params.rideId }).populate('user', 'name email vehicleType country');
    res.json({ success: true, members });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.toggleReady = async (req, res) => {
  try {
    const member = await RideMember.findOne({ ride: req.params.rideId, user: req.user._id });
    if (!member) return res.status(404).json({ success: false, message: 'Member not in ride' });
    member.isReady = !member.isReady;
    await member.save();
    res.json({ success: true, isReady: member.isReady });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.leaveRide = async (req, res) => {
  try {
    const member = await RideMember.findOne({ ride: req.params.rideId, user: req.user._id });
    if (!member) return res.status(404).json({ success: false, message: 'Membership not found' });
    if (member.role === 'captain') {
      return res.status(400).json({ success: false, message: 'Captain cannot leave ride. Cancel or delete instead.' });
    }
    await member.deleteOne();
    res.json({ success: true, message: 'Left the ride' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
