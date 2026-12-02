const crypto = require('crypto');
const Ride = require('../models/Ride');
const RideMember = require('../models/RideMember');

const generateRideCode = () => {
  return 'JR-' + crypto.randomBytes(3).toString('hex').toUpperCase();
};

exports.createRide = async (req, res) => {
  try {
    const {
      name,
      startLocation,
      destination,
      plannedDate,
      plannedTime,
      vehicleCategory,
      vehicleType,
      description,
      preferences
    } = req.body;

    if (!name || !startLocation || !destination || !plannedDate || !plannedTime) {
      return res.status(400).json({
        success: false,
        message: 'Name, startLocation, destination, date, and time are required'
      });
    }

    const rideCode = generateRideCode();
    const ride = await Ride.create({
      name,
      rideCode,
      captain: req.user._id,
      startLocation,
      destination,
      plannedDate,
      plannedTime,
      vehicleCategory: vehicleCategory || req.user.vehicleCategory || 'Car',
      vehicleType: vehicleType || req.user.vehicleType || 'Sedan',
      description: description || '',
      preferences: preferences || [],
      status: 'upcoming'
    });

    // Automatically make the creator the captain member
    await RideMember.create({
      ride: ride._id,
      user: req.user._id,
      role: 'captain',
      isReady: true,
      vehicleType: ride.vehicleType
    });

    res.status(201).json({ success: true, ride });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getRideById = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id).populate('captain', 'name email vehicleType country');
    if (!ride) return res.status(404).json({ success: false, message: 'Ride not found' });
    
    // Check if requester is authorized member
    const membership = await RideMember.findOne({ ride: ride._id, user: req.user._id });
    if (!membership && String(ride.captain._id) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Unauthorized. This ride is private.' });
    }

    const members = await RideMember.find({ ride: ride._id }).populate('user', 'name email vehicleType vehicleCategory country');

    res.json({ success: true, ride, members, userRole: membership ? membership.role : 'captain' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getRideByCode = async (req, res) => {
  try {
    const code = req.params.code.toUpperCase().trim();
    const ride = await Ride.findOne({ rideCode: code }).populate('captain', 'name vehicleType country');
    if (!ride) return res.status(404).json({ success: false, message: 'Ride code not found' });
    
    const memberCount = await RideMember.countDocuments({ ride: ride._id });

    res.json({
      success: true,
      ride: {
        id: ride._id,
        name: ride.name,
        rideCode: ride.rideCode,
        startLocation: ride.startLocation,
        destination: ride.destination,
        plannedDate: ride.plannedDate,
        plannedTime: ride.plannedTime,
        status: ride.status,
        captainName: ride.captain ? ride.captain.name : 'Unknown',
        memberCount
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.startRide = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    if (!ride) return res.status(404).json({ success: false, message: 'Ride not found' });
    if (String(ride.captain) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Only the captain can start the ride' });
    }
    ride.status = 'active';
    ride.startedAt = new Date();
    await ride.save();
    res.json({ success: true, ride, message: 'Ride started successfully!' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.endRide = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    if (!ride) return res.status(404).json({ success: false, message: 'Ride not found' });
    if (String(ride.captain) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Only the captain can end the ride' });
    }
    ride.status = 'completed';
    ride.endedAt = new Date();
    await ride.save();
    res.json({ success: true, ride, message: 'Ride ended and saved to history.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.cancelRide = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    if (!ride) return res.status(404).json({ success: false, message: 'Ride not found' });
    if (String(ride.captain) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Only captain can cancel this ride' });
    }
    ride.status = 'cancelled';
    await ride.save();
    res.json({ success: true, message: 'Ride cancelled.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getMyUpcoming = async (req, res) => {
  try {
    const memberships = await RideMember.find({ user: req.user._id });
    const rideIds = memberships.map(m => m.ride);
    const rides = await Ride.find({
      _id: { $in: rideIds },
      status: { $in: ['upcoming', 'waiting'] }
    }).populate('captain', 'name').sort({ createdAt: -1 });
    res.json({ success: true, rides });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getMyActive = async (req, res) => {
  try {
    const memberships = await RideMember.find({ user: req.user._id });
    const rideIds = memberships.map(m => m.ride);
    const rides = await Ride.find({
      _id: { $in: rideIds },
      status: 'active'
    }).populate('captain', 'name');
    res.json({ success: true, rides });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getMyHistory = async (req, res) => {
  try {
    const memberships = await RideMember.find({ user: req.user._id });
    const rideIds = memberships.map(m => m.ride);
    const rides = await Ride.find({
      _id: { $in: rideIds },
      status: { $in: ['completed', 'cancelled'] }
    }).populate('captain', 'name').sort({ updatedAt: -1 });
    res.json({ success: true, rides });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateRide = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    if (!ride) return res.status(404).json({ success: false, message: 'Ride not found' });
    if (String(ride.captain) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Only captain can modify ride details' });
    }
    const updated = await Ride.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, ride: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteRide = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    if (!ride) return res.status(404).json({ success: false, message: 'Ride not found' });
    if (String(ride.captain) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Only captain can delete this ride' });
    }
    await RideMember.deleteMany({ ride: ride._id });
    await Ride.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Ride permanently removed.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
