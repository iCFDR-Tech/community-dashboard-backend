const express = require('express');
const router = express.Router();
const { signUp, signIn, signOut, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { signUpValidation, signInValidation, validate } = require('../middleware/validation');

// Public routes
router.post('/signup', signUpValidation, validate, signUp);
router.post('/signin', signInValidation, validate, signIn);

// Protected routes
router.post('/signout', protect, signOut);
router.get('/me', protect, getMe);

module.exports = router;

