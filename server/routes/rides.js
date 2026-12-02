const express = require('express');
const router = express.Router();
const {
  createRide,
  getRideById,
  getRideByCode,
  startRide,
  endRide,
  cancelRide,
  getMyUpcoming,
  getMyActive,
  getMyHistory,
  updateRide,
  deleteRide
} = require('../controllers/rideController');
const { protect } = require('../middleware/auth');

// Allow public preview of ride details via code before joining/logging in
router.get('/code/:code', getRideByCode);

router.use(protect);

router.post('/', createRide);
router.get('/my/upcoming', getMyUpcoming);
router.get('/my/active', getMyActive);
router.get('/my/history', getMyHistory);
router.get('/:id', getRideById);
router.put('/:id', updateRide);
router.delete('/:id', deleteRide);
router.post('/:id/start', startRide);
router.post('/:id/end', endRide);
router.post('/:id/cancel', cancelRide);

module.exports = router;
