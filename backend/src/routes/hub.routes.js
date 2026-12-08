const express = require('express');
const { getHubs, updateHub } = require('../controllers/hub.controller');
const authGuard = require('../middleware/authGuard.middleware');
const authorize = require('../middleware/authorize.middleware');

const router = express.Router();

router.get('/', getHubs);
router.patch('/:id', authGuard, authorize('agent', 'admin'), updateHub);

module.exports = router;
