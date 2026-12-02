const mongoose = require('mongoose');

const LocationSubSchema = new mongoose.Schema({
  name: { type: String, required: true },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true }
}, { _id: false });

const RideSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  rideCode: { type: String, required: true, unique: true, uppercase: true },
  captain: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  startLocation: { type: LocationSubSchema, required: true },
  destination: { type: LocationSubSchema, required: true },
  plannedDate: { type: String, required: true },
  plannedTime: { type: String, required: true },
  vehicleCategory: { type: String, default: 'Car' },
  vehicleType: { type: String, default: 'Sedan' },
  description: { type: String, default: '' },
  preferences: { type: [String], default: [] },
  status: { 
    type: String, 
    enum: ['upcoming', 'waiting', 'active', 'completed', 'cancelled'], 
    default: 'upcoming' 
  },
  startedAt: { type: Date },
  endedAt: { type: Date },
  distanceKm: { type: Number, default: 0 },
  durationMin: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Ride', RideSchema);
