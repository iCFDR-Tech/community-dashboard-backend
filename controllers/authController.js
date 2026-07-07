const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');
const { generateToken, getCookieOptions } = require('../config/jwt');
const { ROLE } = require('../utils/enums');

// @desc    Sign up new devotee
// @route   POST /api/auth/signup
// @access  Public
const signUp = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      gender_id,
      center_id,
      temple_id,
      community_type_id
    } = req.body;

    // Check if user already exists
    const [existingUsers] = await db.query(
      'SELECT id FROM devotee WHERE email = ?',
      [email]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Generate UUID
    const uuid = uuidv4();

    // Insert devotee (default role is DEVOTEE)
    const [result] = await db.query(
      `INSERT INTO devotee (uuid, name, email, password, gender_id, center_id, temple_id, community_type_id, role)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [uuid, name, email, hashedPassword, gender_id, center_id, temple_id, community_type_id, ROLE.DEVOTEE]
    );

    // Generate token
    const token = generateToken({ id: result.insertId, email });

    // Set cookie
    res.cookie('token', token, getCookieOptions());

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        id: result.insertId,
        uuid,
        name,
        email,
        gender_id,
        center_id,
        temple_id,
        community_type_id,
        role: ROLE.DEVOTEE
      }
    });
  } catch (error) {
    console.error('Sign up error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during sign up'
    });
  }
};

// @desc    Sign in devotee
// @route   POST /api/auth/signin
// @access  Public
const signIn = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Get user from database
    const [users] = await db.query(
      'SELECT * FROM devotee WHERE email = ? AND deleted_at IS NULL',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    const user = users[0];

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Generate token
    const token = generateToken({ id: user.id, email: user.email });

    // Set cookie
    res.cookie('token', token, getCookieOptions());

    // Remove password from response
    delete user.password;

    res.json({
      success: true,
      message: 'Signed in successfully',
      data: user
    });
  } catch (error) {
    console.error('Sign in error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during sign in'
    });
  }
};

// @desc    Sign out devotee
// @route   POST /api/auth/signout
// @access  Private
const signOut = (req, res) => {
  res.cookie('token', '', {
    httpOnly: true,
    expires: new Date(0)
  });

  res.json({
    success: true,
    message: 'Signed out successfully'
  });
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const [users] = await db.query(
      'SELECT id, uuid, name, email, gender_id, mentor_id, center_id, temple_id, role, community_type_id, created_at FROM devotee WHERE id = ? AND deleted_at IS NULL',
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: users[0]
    });
  } catch (error) {
    console.error('Get me error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

module.exports = {
  signUp,
  signIn,
  signOut,
  getMe
};

