const express = require('express');
const router = express.Router();
const { updateStatus, getStatuses } = require('../controllers/statusController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/:rideId', updateStatus);
router.get('/:rideId', getStatuses);

module.exports = router;
