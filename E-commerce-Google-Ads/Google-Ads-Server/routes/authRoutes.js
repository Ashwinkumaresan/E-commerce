const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Line 6 is likely one of these. 
// If authController.getMe is undefined, Express throws the error.
router.get('/api/me', authController.getMe);
router.get('/auth/google-ads/start', authController.startAuth);
router.get('/auth/google-ads/callback', authController.callback);

module.exports = router;