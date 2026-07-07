const db = require('../config/database');
const { ROLE } = require('../utils/enums');

// @desc    Get all mentors with their mentee count
// @route   GET /api/admin/mentors
// @access  Private (Admin only)
const getAllMentors = async (req, res) => {
  try {
    const [mentors] = await db.query(
      `SELECT 
        d.id, 
        d.uuid, 
        d.name, 
        d.email, 
        d.gender_id,
        d.community_type_id,
        d.center_id,
        d.temple_id,
        d.created_at,
        di.full_legal_name,
        di.contact_no,
        di.photo_url,
        (SELECT COUNT(*) FROM devotee WHERE mentor_id = d.id AND deleted_at IS NULL) as mentee_count,
        CASE WHEN di.id IS NOT NULL THEN 1 ELSE 0 END as profile_completed
       FROM devotee d
       LEFT JOIN devotee_info di ON d.id = di.devotee_id AND di.deleted_at IS NULL
       WHERE d.role = ? AND d.deleted_at IS NULL
       ORDER BY d.name`,
      [ROLE.MENTOR]
    );

    res.json({
      success: true,
      data: mentors
    });
  } catch (error) {
    console.error('Get all mentors error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get mentor's mentees with profile completion status
// @route   GET /api/admin/mentors/:id/mentees
// @access  Private (Admin only)
const getMentorMentees = async (req, res) => {
  try {
    const mentorId = req.params.id;

    // Verify mentor exists
    const [mentors] = await db.query(
      'SELECT id, name FROM devotee WHERE id = ? AND role = ? AND deleted_at IS NULL',
      [mentorId, ROLE.MENTOR]
    );

    if (mentors.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Mentor not found'
      });
    }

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
        di.contact_no,
        di.photo_url,
        di.type,
        CASE WHEN di.id IS NOT NULL THEN 1 ELSE 0 END as profile_completed
       FROM devotee d
       LEFT JOIN devotee_info di ON d.id = di.devotee_id AND di.deleted_at IS NULL
       WHERE d.mentor_id = ? AND d.deleted_at IS NULL
       ORDER BY d.name`,
      [mentorId]
    );

    res.json({
      success: true,
      data: {
        mentor: mentors[0],
        mentees: mentees
      }
    });
  } catch (error) {
    console.error('Get mentor mentees error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get all unassigned devotees (no mentor assigned)
// @route   GET /api/admin/unassigned-devotees
// @access  Private (Admin only)
const getUnassignedDevotees = async (req, res) => {
  try {
    const [devotees] = await db.query(
      `SELECT 
        d.id,
        d.uuid,
        d.name,
        d.email,
        d.gender_id,
        d.community_type_id,
        d.center_id,
        d.temple_id,
        d.created_at,
        di.full_legal_name,
        di.contact_no,
        di.photo_url,
        di.type,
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

// @desc    Get all users with profile completion status
// @route   GET /api/admin/users
// @access  Private (Admin only)
const getAllUsers = async (req, res) => {
  try {
    const { role, profileCompleted } = req.query;
    
    let whereConditions = ['d.deleted_at IS NULL'];
    let params = [];

    if (role) {
      whereConditions.push('d.role = ?');
      params.push(parseInt(role));
    }

    if (profileCompleted !== undefined) {
      if (profileCompleted === 'true') {
        whereConditions.push('di.id IS NOT NULL');
      } else {
        whereConditions.push('di.id IS NULL');
      }
    }

    const whereClause = whereConditions.join(' AND ');

    const [users] = await db.query(
      `SELECT 
        d.id,
        d.uuid,
        d.name,
        d.email,
        d.gender_id,
        d.role,
        d.mentor_id,
        d.community_type_id,
        d.center_id,
        d.temple_id,
        d.created_at,
        di.full_legal_name,
        di.contact_no,
        di.photo_url,
        CASE WHEN di.id IS NOT NULL THEN 1 ELSE 0 END as profile_completed,
        mentor.name as mentor_name
       FROM devotee d
       LEFT JOIN devotee_info di ON d.id = di.devotee_id AND di.deleted_at IS NULL
       LEFT JOIN devotee mentor ON d.mentor_id = mentor.id
       WHERE ${whereClause}
       ORDER BY d.created_at DESC`,
      params
    );

    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get user full details (basic + profile info)
// @route   GET /api/admin/users/:id
// @access  Private (Admin only)
const getUserDetails = async (req, res) => {
  try {
    const userId = req.params.id;

    // Get basic user info
    const [users] = await db.query(
      `SELECT 
        d.*,
        mentor.name as mentor_name
       FROM devotee d
       LEFT JOIN devotee mentor ON d.mentor_id = mentor.id
       WHERE d.id = ? AND d.deleted_at IS NULL`,
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const user = users[0];
    delete user.password; // Remove password from response

    // Get full profile info if exists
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
      [userId]
    );

    // Get mentees if user is a mentor
    let mentees = [];
    if (user.role === ROLE.MENTOR || user.role === ROLE.ADMIN) {
      const [menteesData] = await db.query(
        `SELECT 
          d.id,
          d.name,
          d.email,
          di.full_legal_name,
          di.contact_no,
          CASE WHEN di.id IS NOT NULL THEN 1 ELSE 0 END as profile_completed
         FROM devotee d
         LEFT JOIN devotee_info di ON d.id = di.devotee_id AND di.deleted_at IS NULL
         WHERE d.mentor_id = ? AND d.deleted_at IS NULL`,
        [userId]
      );
      mentees = menteesData;
    }

    res.json({
      success: true,
      data: {
        ...user,
        profile: profileInfo.length > 0 ? profileInfo[0] : null,
        mentees: mentees,
        profile_completed: profileInfo.length > 0
      }
    });
  } catch (error) {
    console.error('Get user details error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Update user role (assign/unassign mentor)
// @route   PUT /api/admin/users/:id/role
// @access  Private (Admin only)
const updateUserRole = async (req, res) => {
  try {
    const userId = req.params.id;
    const { role } = req.body;

    // Validate role
    if (![ROLE.DEVOTEE, ROLE.MENTOR, ROLE.ADMIN].includes(parseInt(role))) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role'
      });
    }

    // Check if user exists
    const [users] = await db.query(
      'SELECT id, name FROM devotee WHERE id = ? AND deleted_at IS NULL',
      [userId]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Update role
    await db.query(
      'UPDATE devotee SET role = ? WHERE id = ?',
      [role, userId]
    );

    res.json({
      success: true,
      message: `User role updated successfully to ${role === ROLE.MENTOR ? 'Mentor' : role === ROLE.ADMIN ? 'Admin' : 'Devotee'}`
    });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Assign mentor to devotee
// @route   PUT /api/admin/users/:id/assign-mentor
// @access  Private (Admin only)
const assignMentor = async (req, res) => {
  try {
    const devoteeId = req.params.id;
    const { mentorId } = req.body;

    // Verify devotee exists
    const [devotees] = await db.query(
      'SELECT id FROM devotee WHERE id = ? AND role = ? AND deleted_at IS NULL',
      [devoteeId, ROLE.DEVOTEE]
    );

    if (devotees.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Devotee not found'
      });
    }

    // Verify mentor exists if mentorId provided
    if (mentorId) {
      const [mentors] = await db.query(
        'SELECT id FROM devotee WHERE id = ? AND (role = ? OR role = ?) AND deleted_at IS NULL',
        [mentorId, ROLE.MENTOR, ROLE.ADMIN]
      );

      if (mentors.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Mentor not found'
        });
      }
    }

    // Assign or unassign mentor
    await db.query(
      'UPDATE devotee SET mentor_id = ? WHERE id = ?',
      [mentorId || null, devoteeId]
    );

    res.json({
      success: true,
      message: mentorId ? 'Mentor assigned successfully' : 'Mentor unassigned successfully'
    });
  } catch (error) {
    console.error('Assign mentor error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get dashboard statistics
// @route   GET /api/admin/stats
// @access  Private (Admin only)
const getDashboardStats = async (req, res) => {
  try {
    // Total counts (includes all roles: devotees, mentors, admins)
    const [totalDevotees] = await db.query(
      'SELECT COUNT(*) as count FROM devotee WHERE deleted_at IS NULL'
    );

    const [totalMentors] = await db.query(
      'SELECT COUNT(*) as count FROM devotee WHERE role = ? AND deleted_at IS NULL',
      [ROLE.MENTOR]
    );

    const [unassignedDevotees] = await db.query(
      'SELECT COUNT(*) as count FROM devotee WHERE mentor_id IS NULL AND role = ? AND deleted_at IS NULL',
      [ROLE.DEVOTEE]
    );

    const [incompleteProfiles] = await db.query(
      `SELECT COUNT(*) as count 
       FROM devotee d
       LEFT JOIN devotee_info di ON d.id = di.devotee_id AND di.deleted_at IS NULL
       WHERE di.id IS NULL AND d.deleted_at IS NULL`
    );

    const [completedProfiles] = await db.query(
      `SELECT COUNT(*) as count 
       FROM devotee d
       INNER JOIN devotee_info di ON d.id = di.devotee_id AND di.deleted_at IS NULL
       WHERE d.deleted_at IS NULL`
    );

    res.json({
      success: true,
      data: {
        totalDevotees: totalDevotees[0].count,
        totalMentors: totalMentors[0].count,
        unassignedDevotees: unassignedDevotees[0].count,
        incompleteProfiles: incompleteProfiles[0].count,
        completedProfiles: completedProfiles[0].count
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

module.exports = {
  getAllMentors,
  getMentorMentees,
  getUnassignedDevotees,
  getAllUsers,
  getUserDetails,
  updateUserRole,
  assignMentor,
  getDashboardStats
};

