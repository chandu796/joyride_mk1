const EmergencyAlert = require('../models/EmergencyAlert');

exports.createAlert = async (req, res) => {
  try {
    const { lat, lng, message, type } = req.body;
    const alert = await EmergencyAlert.create({
      ride: req.params.rideId,
      user: req.user._id,
      userName: req.user.name,
      lat: lat || 0,
      lng: lng || 0,
      type: type || 'SOS Emergency',
      message: message || 'Rider pressed SOS button. Needs group assistance!',
      status: 'active'
    });
    res.status(201).json({ success: true, alert });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getAlerts = async (req, res) => {
  try {
    const alerts = await EmergencyAlert.find({ ride: req.params.rideId })
      .sort({ createdAt: -1 });
    res.json({ success: true, alerts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.acknowledgeAlert = async (req, res) => {
  try {
    const alert = await EmergencyAlert.findById(req.params.alertId);
    if (!alert) return res.status(404).json({ success: false, message: 'Alert not found' });
    if (!alert.acknowledgedBy.includes(req.user._id)) {
      alert.acknowledgedBy.push(req.user._id);
    }
    alert.status = 'acknowledged';
    await alert.save();
    res.json({ success: true, alert });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.resolveAlert = async (req, res) => {
  try {
    const alert = await EmergencyAlert.findById(req.params.alertId);
    if (!alert) return res.status(404).json({ success: false, message: 'Alert not found' });
    alert.status = 'resolved';
    await alert.save();
    res.json({ success: true, alert });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
