const ChatMessage = require('../models/ChatMessage');

exports.getMessages = async (req, res) => {
  try {
    const messages = await ChatMessage.find({ ride: req.params.rideId })
      .sort({ createdAt: 1 })
      .limit(200);
    res.json({ success: true, messages });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Message text required' });
    }
    const msg = await ChatMessage.create({
      ride: req.params.rideId,
      user: req.user._id,
      senderName: req.user.name,
      message: message.trim()
    });
    res.status(201).json({ success: true, message: msg });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
