const express = require('express');
const router = express.Router();
const { updateLocation, getLatestLocations } = require('../controllers/locationController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/:rideId', updateLocation);
router.get('/:rideId/latest', getLatestLocations);

module.exports = router;
