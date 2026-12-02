const mongoose = require('mongoose');

const LocationSchema = new mongoose.Schema({
  ride: { type: mongoose.Schema.Types.ObjectId, ref: 'Ride', required: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  speed: { type: Number, default: 0 },
  heading: { type: Number, default: 0 },
  isSimulated: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Location', LocationSchema);
