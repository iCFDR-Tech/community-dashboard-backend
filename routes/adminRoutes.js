const express = require('express');
const router = express.Router();
const {
  getAllMentors,
  getMentorMentees,
  getUnassignedDevotees,
  getAllUsers,
  getUserDetails,
  updateUserRole,
  assignMentor,
  getDashboardStats
} = require('../controllers/adminController');
const { protect, isAdmin } = require('../middleware/auth');

// All routes require authentication and admin role
router.use(protect, isAdmin);

// Dashboard stats
router.get('/stats', getDashboardStats);

// Mentor management
router.get('/mentors', getAllMentors);
router.get('/mentors/:id/mentees', getMentorMentees);

// User management
router.get('/users', getAllUsers);
router.get('/users/:id', getUserDetails);
router.put('/users/:id/role', updateUserRole);
router.put('/users/:id/assign-mentor', assignMentor);

// Unassigned devotees
router.get('/unassigned-devotees', getUnassignedDevotees);

module.exports = router;

