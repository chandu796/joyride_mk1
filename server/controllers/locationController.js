const Location = require('../models/Location');

exports.updateLocation = async (req, res) => {
  try {
    const { lat, lng, speed, heading, isSimulated } = req.body;
    if (lat === undefined || lng === undefined) {
      return res.status(400).json({ success: false, message: 'Latitude and Longitude required' });
    }
    const loc = await Location.create({
      ride: req.params.rideId,
      user: req.user._id,
      lat,
      lng,
      speed: speed || 0,
      heading: heading || 0,
      isSimulated: !!isSimulated
    });
    res.json({ success: true, location: loc });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getLatestLocations = async (req, res) => {
  try {
    const locations = await Location.find({ ride: req.params.rideId })
      .populate('user', 'name vehicleType')
      .sort({ createdAt: -1 })
      .limit(50);
    
    // Distinct per user
    const userMap = {};
    for (const l of locations) {
      const uId = String(l.user._id || l.user);
      if (!userMap[uId]) {
        userMap[uId] = l;
      }
    }
    res.json({ success: true, locations: Object.values(userMap) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
