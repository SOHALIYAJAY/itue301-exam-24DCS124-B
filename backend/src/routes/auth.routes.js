const express = require('express');
const { register, login, getMe } = require('../controllers/auth.controller');
const authGuard = require('../middleware/authGuard.middleware');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', authGuard, getMe);

module.exports = router;
