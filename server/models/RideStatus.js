const mongoose = require('mongoose');

const RideStatusSchema = new mongoose.Schema({
  ride: { type: mongoose.Schema.Types.ObjectId, ref: 'Ride', required: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: {
    type: String,
    enum: [
      'on_route',
      'taking_break',
      'fuel_stop',
      'separated_from_group',
      'breakdown',
      'hazard_ahead',
      'diversion',
      'emergency',
      'back_on_route',
      'reached_destination'
    ],
    default: 'on_route'
  },
  note: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('RideStatus', RideStatusSchema);
