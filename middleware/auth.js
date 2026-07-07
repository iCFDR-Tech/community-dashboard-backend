const { verifyToken } = require('../config/jwt');
const db = require('../config/database');
const { ROLE } = require('../utils/enums');

// Protect routes - verify JWT from cookie
const protect = async (req, res, next) => {
  try {
    // Get token from cookie
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, no token'
      });
    }

    // Verify token
    const decoded = verifyToken(token);

    if (!decoded) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized, invalid token'
      });
    }

    // Get user from database (without password)
    const [users] = await db.query(
      'SELECT id, uuid, name, email, gender_id, mentor_id, center_id, temple_id, role, community_type_id FROM devotee WHERE id = ? AND deleted_at IS NULL',
      [decoded.id]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'User not found'
      });
    }

    // Attach user to request
    req.user = users[0];
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(401).json({
      success: false,
      message: 'Not authorized'
    });
  }
};

// Check if user is a mentor
const isMentor = (req, res, next) => {
  if (req.user.role !== ROLE.MENTOR && req.user.role !== ROLE.ADMIN) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Only mentors can access this resource.'
    });
  }
  next();
};

// Check if user is an admin
const isAdmin = (req, res, next) => {
  if (req.user.role !== ROLE.ADMIN) {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Only admins can access this resource.'
    });
  }
  next();
};

module.exports = { protect, isMentor, isAdmin };

