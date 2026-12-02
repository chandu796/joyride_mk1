const mongoose = require('mongoose');

const RideMemberSchema = new mongoose.Schema({
  ride: { type: mongoose.Schema.Types.ObjectId, ref: 'Ride', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  role: { type: String, enum: ['captain', 'member'], default: 'member' },
  isReady: { type: Boolean, default: false },
  vehicleType: { type: String, default: '' },
  joinedAt: { type: Date, default: Date.now }
}, { timestamps: true });

RideMemberSchema.index({ ride: 1, user: 1 }, { unique: true });

module.exports = mongoose.model('RideMember', RideMemberSchema);
