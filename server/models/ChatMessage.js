const mongoose = require('mongoose');

const ChatMessageSchema = new mongoose.Schema({
  ride: { type: mongoose.Schema.Types.ObjectId, ref: 'Ride', required: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  senderName: { type: String, required: true },
  message: { type: String, required: true, maxlength: 1000 },
  isAnnouncement: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('ChatMessage', ChatMessageSchema);
