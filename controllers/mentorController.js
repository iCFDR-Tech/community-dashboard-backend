const db = require('../config/database');

// @desc    Get all mentees for a mentor
// @route   GET /api/mentor/mentees
// @access  Private (Mentor only)
const getMentees = async (req, res) => {
  try {
    const mentorId = req.user.id;

    const [mentees] = await db.query(
      `SELECT 
        d.id, 
        d.uuid, 
        d.name, 
        d.email, 
        d.gender_id,
        d.community_type_id,
        d.created_at,
        di.full_legal_name, 
        di.type, 
        di.contact_no,
        di.photo_url,
        CASE WHEN di.id IS NOT NULL THEN 1 ELSE 0 END as profile_completed
       FROM devotee d
       LEFT JOIN devotee_info di ON d.id = di.devotee_id AND di.deleted_at IS NULL
       WHERE d.mentor_id = ? AND d.deleted_at IS NULL
       ORDER BY d.name`,
      [mentorId]
    );

    res.json({
      success: true,
      data: mentees
    });
  } catch (error) {
    console.error('Get mentees error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get single mentee details
// @route   GET /api/mentor/mentees/:id
// @access  Private (Mentor only)
const getMenteeDetails = async (req, res) => {
  try {
    const mentorId = req.user.id;
    const menteeId = req.params.id;

    // Verify mentee belongs to this mentor
    const [devotees] = await db.query(
      'SELECT * FROM devotee WHERE id = ? AND mentor_id = ? AND deleted_at IS NULL',
      [menteeId, mentorId]
    );

    if (devotees.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Mentee not found or not authorized'
      });
    }

    const devotee = devotees[0];
    delete devotee.password; // Remove password

    // Get full mentee info with address
    const [profileInfo] = await db.query(
      `SELECT 
        di.*, 
        a.house_no, 
        a.street, 
        a.town_city, 
        a.district, 
        a.state, 
        a.country, 
        a.pincode,
        dg.name as diksha_guru_name
       FROM devotee_info di
       LEFT JOIN address a ON di.address_id = a.id
       LEFT JOIN diksha_guru dg ON di.diksha_guru_id = dg.id
       WHERE di.devotee_id = ? AND di.deleted_at IS NULL`,
      [menteeId]
    );

    res.json({
      success: true,
      data: {
        ...devotee,
        profile: profileInfo.length > 0 ? profileInfo[0] : null,
        profile_completed: profileInfo.length > 0
      }
    });
  } catch (error) {
    console.error('Get mentee details error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Update mentee profile (by mentor)
// @route   PUT /api/mentor/mentees/:id
// @access  Private (Mentor only)
const updateMentee = async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    await connection.beginTransaction();

    const mentorId = req.user.id;
    const menteeId = req.params.id;

    // Verify mentee belongs to this mentor
    const [devotees] = await connection.query(
      'SELECT id FROM devotee WHERE id = ? AND mentor_id = ? AND deleted_at IS NULL',
      [menteeId, mentorId]
    );

    if (devotees.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: 'Mentee not found or not authorized'
      });
    }

    const {
      full_legal_name,
      initiated_name,
      type,
      diksha_guru_id,
      dob,
      contact_no,
      whatsapp_no,
      email,
      aadhar_no,
      pan_card_no,
      occupation,
      education_background,
      emergency_contact_details,
      // Address fields
      house_no,
      street,
      town_city,
      district,
      state,
      country,
      pincode
    } = req.body;

    // Convert empty strings to NULL for integer fields
    const typeValue = type && type !== '' ? type : null;
    const dikshaGuruIdValue = diksha_guru_id && diksha_guru_id !== '' ? diksha_guru_id : null;

    // Handle file uploads (if any)
    const photo_url = req.files?.photo ? `/uploads/${req.files.photo[0].filename}` : null;
    const aadhar_front_url = req.files?.aadhar_front ? `/uploads/${req.files.aadhar_front[0].filename}` : null;
    const aadhar_back_url = req.files?.aadhar_back ? `/uploads/${req.files.aadhar_back[0].filename}` : null;
    const pan_card_front_url = req.files?.pan_card_front ? `/uploads/${req.files.pan_card_front[0].filename}` : null;

    // Update or insert address
    const [existingAddresses] = await connection.query(
      'SELECT id FROM address WHERE devotee_id = ?',
      [menteeId]
    );

    let addressId;

    if (existingAddresses.length > 0) {
      addressId = existingAddresses[0].id;
      await connection.query(
        `UPDATE address SET house_no = ?, street = ?, town_city = ?, district = ?, state = ?, country = ?, pincode = ?
         WHERE id = ?`,
        [house_no, street, town_city, district, state, country, pincode, addressId]
      );
    } else {
      const [addressResult] = await connection.query(
        `INSERT INTO address (devotee_id, house_no, street, town_city, district, state, country, pincode)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [menteeId, house_no, street, town_city, district, state, country, pincode]
      );
      addressId = addressResult.insertId;
    }

    // Update or insert devotee_info
    const [existingInfo] = await connection.query(
      'SELECT id FROM devotee_info WHERE devotee_id = ?',
      [menteeId]
    );

    if (existingInfo.length > 0) {
      const updateFields = [];
      const updateValues = [];

      updateFields.push('full_legal_name = ?', 'initiated_name = ?', 'type = ?', 'diksha_guru_id = ?', 
                       'dob = ?', 'contact_no = ?', 'whatsapp_no = ?', 'email = ?', 
                       'aadhar_no = ?', 'pan_card_no = ?', 'occupation = ?', 
                       'education_background = ?', 'emergency_contact_details = ?', 'address_id = ?');
      
      updateValues.push(full_legal_name, initiated_name, typeValue, dikshaGuruIdValue, 
                       dob, contact_no, whatsapp_no, email, 
                       aadhar_no, pan_card_no, occupation, 
                       education_background, JSON.stringify(emergency_contact_details), addressId);

      if (photo_url) {
        updateFields.push('photo_url = ?');
        updateValues.push(photo_url);
      }
      if (aadhar_front_url) {
        updateFields.push('aadhar_front_url = ?');
        updateValues.push(aadhar_front_url);
      }
      if (aadhar_back_url) {
        updateFields.push('aadhar_back_url = ?');
        updateValues.push(aadhar_back_url);
      }
      if (pan_card_front_url) {
        updateFields.push('pan_card_front_url = ?');
        updateValues.push(pan_card_front_url);
      }

      updateValues.push(existingInfo[0].id);

      await connection.query(
        `UPDATE devotee_info SET ${updateFields.join(', ')} WHERE id = ?`,
        updateValues
      );
    } else {
      await connection.query(
        `INSERT INTO devotee_info 
         (devotee_id, full_legal_name, initiated_name, type, diksha_guru_id, dob, photo_url, 
          contact_no, whatsapp_no, email, address_id, aadhar_no, aadhar_front_url, aadhar_back_url, 
          pan_card_no, pan_card_front_url, occupation, education_background, emergency_contact_details)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [menteeId, full_legal_name, initiated_name, typeValue, dikshaGuruIdValue, dob, photo_url,
         contact_no, whatsapp_no, email, addressId, aadhar_no, aadhar_front_url, aadhar_back_url,
         pan_card_no, pan_card_front_url, occupation, education_background, JSON.stringify(emergency_contact_details)]
      );
    }

    await connection.commit();

    res.json({
      success: true,
      message: 'Mentee profile updated successfully'
    });
  } catch (error) {
    await connection.rollback();
    console.error('Update mentee error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating mentee'
    });
  } finally {
    connection.release();
  }
};

// @desc    Add new mentee (by mentor)
// @route   POST /api/mentor/mentees
// @access  Private (Mentor only)
const addMentee = async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    await connection.beginTransaction();

    const mentorId = req.user.id;
    const { v4: uuidv4 } = require('uuid');
    const bcrypt = require('bcryptjs');
    const { ROLE } = require('../utils/enums');

    const {
      name,
      email,
      password,
      gender_id,
      center_id,
      temple_id,
      community_type_id
    } = req.body;

    // Check if email already exists
    const [existingUsers] = await connection.query(
      'SELECT id FROM devotee WHERE email = ?',
      [email]
    );

    if (existingUsers.length > 0) {
      await connection.rollback();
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

    // Insert new mentee with this mentor (role = DEVOTEE)
    const [result] = await connection.query(
      `INSERT INTO devotee (uuid, name, email, password, gender_id, mentor_id, center_id, temple_id, community_type_id, role)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [uuid, name, email, hashedPassword, gender_id, mentorId, center_id, temple_id, community_type_id, ROLE.DEVOTEE]
    );

    await connection.commit();

    res.status(201).json({
      success: true,
      message: 'Mentee added successfully',
      data: {
        id: result.insertId,
        name,
        email
      }
    });
  } catch (error) {
    await connection.rollback();
    console.error('Add mentee error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error adding mentee'
    });
  } finally {
    connection.release();
  }
};

// @desc    Update mentee basic details only (by mentor)
// @route   PUT /api/mentor/mentees/:id/basics
// @access  Private (Mentor only)
const updateMenteeBasics = async (req, res) => {
  try {
    const mentorId = req.user.id;
    const menteeId = req.params.id;

    // Verify mentee belongs to this mentor
    const [devotees] = await db.query(
      'SELECT id FROM devotee WHERE id = ? AND mentor_id = ? AND deleted_at IS NULL',
      [menteeId, mentorId]
    );

    if (devotees.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Mentee not found or not authorized'
      });
    }

    const { center_id, temple_id, type } = req.body;

    // Convert empty string to NULL for type
    const typeValue = type && type !== '' ? type : null;

    // Update devotee table with center, temple
    await db.query(
      'UPDATE devotee SET center_id = ?, temple_id = ? WHERE id = ?',
      [center_id, temple_id, menteeId]
    );

    // Update devotee_info table with type (if exists)
    const [existingInfo] = await db.query(
      'SELECT id FROM devotee_info WHERE devotee_id = ?',
      [menteeId]
    );

    if (existingInfo.length > 0) {
      await db.query(
        'UPDATE devotee_info SET type = ? WHERE devotee_id = ?',
        [typeValue, menteeId]
      );
    }

    res.json({
      success: true,
      message: 'Mentee details updated successfully'
    });
  } catch (error) {
    console.error('Update mentee basics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating mentee'
    });
  }
};

// @desc    Get unassigned devotees (for mentor to choose from)
// @route   GET /api/mentor/unassigned-devotees
// @access  Private (Mentor only)
const getUnassignedDevotees = async (req, res) => {
  try {
    const { ROLE } = require('../utils/enums');
    
    const [devotees] = await db.query(
      `SELECT 
        d.id, 
        d.uuid, 
        d.name, 
        d.email, 
        d.gender_id,
        d.community_type_id,
        d.created_at,
        di.full_legal_name, 
        di.contact_no,
        di.photo_url,
        CASE WHEN di.id IS NOT NULL THEN 1 ELSE 0 END as profile_completed
       FROM devotee d
       LEFT JOIN devotee_info di ON d.id = di.devotee_id AND di.deleted_at IS NULL
       WHERE d.mentor_id IS NULL 
         AND d.role = ? 
         AND d.deleted_at IS NULL
       ORDER BY d.created_at DESC`,
      [ROLE.DEVOTEE]
    );

    res.json({
      success: true,
      data: devotees
    });
  } catch (error) {
    console.error('Get unassigned devotees error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Assign a devotee to self (mentor assigns devotee to themselves)
// @route   PUT /api/mentor/assign-devotee/:id
// @access  Private (Mentor only)
const assignDevoteeToSelf = async (req, res) => {
  try {
    const mentorId = req.user.id;
    const devoteeId = req.params.id;
    const { ROLE } = require('../utils/enums');

    // Verify the devotee exists and is unassigned
    const [devotees] = await db.query(
      'SELECT id, mentor_id, role FROM devotee WHERE id = ? AND deleted_at IS NULL',
      [devoteeId]
    );

    if (devotees.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Devotee not found'
      });
    }

    const devotee = devotees[0];

    // Check if devotee is not a regular devotee (must not be mentor or admin)
    if (devotee.role !== ROLE.DEVOTEE) {
      return res.status(400).json({
        success: false,
        message: 'Cannot assign mentors or admins as mentees'
      });
    }

    // Check if already assigned to a mentor
    if (devotee.mentor_id !== null) {
      return res.status(400).json({
        success: false,
        message: 'This devotee is already assigned to a mentor'
      });
    }

    // Assign devotee to this mentor
    await db.query(
      'UPDATE devotee SET mentor_id = ? WHERE id = ?',
      [mentorId, devoteeId]
    );

    res.json({
      success: true,
      message: 'Devotee assigned successfully'
    });
  } catch (error) {
    console.error('Assign devotee to self error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error assigning devotee'
    });
  }
};

module.exports = {
  getMentees,
  getMenteeDetails,
  updateMentee,
  updateMenteeBasics,
  addMentee,
  getUnassignedDevotees,
  assignDevoteeToSelf
};

