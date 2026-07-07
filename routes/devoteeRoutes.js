const express = require('express');
const router = express.Router();
const { 
  getProfile, 
  upsertProfile, 
  getDikshaGurus, 
  getCenters 
} = require('../controllers/devoteeController');
const { protect } = require('../middleware/auth');
const { uploadFields, handleUploadError } = require('../middleware/upload');

// Public routes (no authentication required)
router.get('/centers', getCenters);
router.get('/diksha-gurus', getDikshaGurus);

// Protected routes (authentication required)
router.get('/profile', protect, getProfile);
router.post('/profile', protect, uploadFields, handleUploadError, upsertProfile);

module.exports = router;

