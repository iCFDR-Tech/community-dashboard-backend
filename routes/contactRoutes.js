const express = require('express');
const router = express.Router();
const { submitContact } = require('../controllers/contactController');

// Public route - no authentication required
router.post('/', submitContact);

module.exports = router;

