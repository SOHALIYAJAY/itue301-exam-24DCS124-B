const express = require('express');
const {
  createParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus,
  getAllParcels,
  trackParcel,
} = require('../controllers/parcel.controller');
const authGuard = require('../middleware/authGuard.middleware');
const authorize = require('../middleware/authorize.middleware');
const validateParcel = require('../middleware/validateParcel.middleware');

const router = express.Router();

router.get('/track/:trackingId', trackParcel);
router.get('/my', authGuard, getMyParcels);
router.post('/', authGuard, validateParcel, createParcel);
router.patch('/:id/cancel', authGuard, cancelParcel);

router.get('/', authGuard, authorize('agent', 'admin'), getAllParcels);
router.patch('/:id/status', authGuard, authorize('agent', 'admin'), updateParcelStatus);

module.exports = router;
