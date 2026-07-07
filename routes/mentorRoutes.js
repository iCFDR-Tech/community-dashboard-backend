const express = require('express');
const router = express.Router();
const {
  getMentees,
  getMenteeDetails,
  updateMentee,
  updateMenteeBasics,
  addMentee,
  getUnassignedDevotees,
  assignDevoteeToSelf
} = require('../controllers/mentorController');
const { protect, isMentor } = require('../middleware/auth');
const { uploadFields, handleUploadError } = require('../middleware/upload');

// All routes require authentication and mentor role
router.get('/mentees', protect, isMentor, getMentees);
router.get('/mentees/:id', protect, isMentor, getMenteeDetails);
router.put('/mentees/:id', protect, isMentor, uploadFields, handleUploadError, updateMentee);
router.put('/mentees/:id/basics', protect, isMentor, updateMenteeBasics);
router.post('/mentees', protect, isMentor, addMentee);

// Unassigned devotees - for mentor to view and assign to self
router.get('/unassigned-devotees', protect, isMentor, getUnassignedDevotees);
router.put('/assign-devotee/:id', protect, isMentor, assignDevoteeToSelf);

module.exports = router;

