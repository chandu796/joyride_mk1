const express = require('express');
const router = express.Router();
const { createAlert, getAlerts, acknowledgeAlert, resolveAlert } = require('../controllers/emergencyController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/:rideId', createAlert);
router.get('/:rideId', getAlerts);
router.put('/:alertId/acknowledge', acknowledgeAlert);
router.put('/:alertId/resolve', resolveAlert);

module.exports = router;
