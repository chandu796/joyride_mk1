const express = require('express');
const router = express.Router();
const { joinRide, getRideMembers, toggleReady, leaveRide } = require('../controllers/memberController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/join', joinRide);
router.get('/:rideId', getRideMembers);
router.put('/:rideId/ready', toggleReady);
router.delete('/:rideId/leave', leaveRide);

module.exports = router;
