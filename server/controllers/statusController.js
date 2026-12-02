const RideStatus = require('../models/RideStatus');

exports.updateStatus = async (req, res) => {
  try {
    const { status, note } = req.body;
    const s = await RideStatus.create({
      ride: req.params.rideId,
      user: req.user._id,
      status,
      note: note || ''
    });
    res.status(201).json({ success: true, rideStatus: s });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getStatuses = async (req, res) => {
  try {
    const statuses = await RideStatus.find({ ride: req.params.rideId })
      .populate('user', 'name vehicleType')
      .sort({ createdAt: -1 })
      .limit(30);
    res.json({ success: true, statuses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
