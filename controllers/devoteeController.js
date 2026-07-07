const db = require('../config/database');

// @desc    Get devotee profile info
// @route   GET /api/devotee/profile
// @access  Private
const getProfile = async (req, res) => {
  try {
    const devoteeId = req.user.id;

    // Get devotee info with address
    const [devoteeInfo] = await db.query(
      `SELECT di.*, a.house_no, a.street, a.town_city, a.district, a.state, a.country, a.pincode,
              dg.name as diksha_guru_name
       FROM devotee_info di
       LEFT JOIN address a ON di.address_id = a.id
       LEFT JOIN diksha_guru dg ON di.diksha_guru_id = dg.id
       WHERE di.devotee_id = ? AND di.deleted_at IS NULL`,
      [devoteeId]
    );

    if (devoteeInfo.length === 0) {
      return res.json({
        success: true,
        data: null,
        message: 'Profile not completed yet'
      });
    }

    res.json({
      success: true,
      data: devoteeInfo[0]
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Create/Update devotee profile
// @route   POST /api/devotee/profile
// @access  Private
const upsertProfile = async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    await connection.beginTransaction();

    const devoteeId = req.user.id;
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

    // Helper function to convert empty strings to NULL
    const emptyToNull = (value) => (value && value !== '' ? value : null);
    
    // Convert empty strings to NULL for all optional fields
    const typeValue = emptyToNull(type);
    const dikshaGuruIdValue = emptyToNull(diksha_guru_id);
    const initiatedNameValue = emptyToNull(initiated_name);
    const townCityValue = emptyToNull(town_city);
    const aadharNoValue = emptyToNull(aadhar_no);
    const panCardNoValue = emptyToNull(pan_card_no);
    const occupationValue = emptyToNull(occupation);
    const educationBackgroundValue = emptyToNull(education_background);

    // Handle file uploads
    const photo_url = req.files?.photo ? `/uploads/${req.files.photo[0].filename}` : null;
    const aadhar_front_url = req.files?.aadhar_front ? `/uploads/${req.files.aadhar_front[0].filename}` : null;
    const aadhar_back_url = req.files?.aadhar_back ? `/uploads/${req.files.aadhar_back[0].filename}` : null;
    const pan_card_front_url = req.files?.pan_card_front ? `/uploads/${req.files.pan_card_front[0].filename}` : null;

    // Check if address exists for this devotee
    const [existingAddresses] = await connection.query(
      'SELECT id FROM address WHERE devotee_id = ?',
      [devoteeId]
    );

    let addressId;

    if (existingAddresses.length > 0) {
      // Update existing address
      addressId = existingAddresses[0].id;
      await connection.query(
        `UPDATE address SET house_no = ?, street = ?, town_city = ?, district = ?, state = ?, country = ?, pincode = ?
         WHERE id = ?`,
        [house_no, street, townCityValue, district, state, country, pincode, addressId]
      );
    } else {
      // Insert new address
      const [addressResult] = await connection.query(
        `INSERT INTO address (devotee_id, house_no, street, town_city, district, state, country, pincode)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [devoteeId, house_no, street, townCityValue, district, state, country, pincode]
      );
      addressId = addressResult.insertId;
    }

    // Check if devotee_info exists
    const [existingInfo] = await connection.query(
      'SELECT id FROM devotee_info WHERE devotee_id = ?',
      [devoteeId]
    );

    if (existingInfo.length > 0) {
      // Update existing devotee_info
      const updateFields = [];
      const updateValues = [];

      updateFields.push('full_legal_name = ?', 'initiated_name = ?', 'type = ?', 'diksha_guru_id = ?', 
                       'dob = ?', 'contact_no = ?', 'whatsapp_no = ?', 'email = ?', 
                       'aadhar_no = ?', 'pan_card_no = ?', 'occupation = ?', 
                       'education_background = ?', 'emergency_contact_details = ?', 'address_id = ?');
      
      updateValues.push(full_legal_name, initiatedNameValue, typeValue, dikshaGuruIdValue, 
                       dob, contact_no, whatsapp_no, email, 
                       aadharNoValue, panCardNoValue, occupationValue, 
                       educationBackgroundValue, JSON.stringify(emergency_contact_details), addressId);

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
      // Insert new devotee_info
      await connection.query(
        `INSERT INTO devotee_info 
         (devotee_id, full_legal_name, initiated_name, type, diksha_guru_id, dob, photo_url, 
          contact_no, whatsapp_no, email, address_id, aadhar_no, aadhar_front_url, aadhar_back_url, 
          pan_card_no, pan_card_front_url, occupation, education_background, emergency_contact_details)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [devoteeId, full_legal_name, initiatedNameValue, typeValue, dikshaGuruIdValue, dob, photo_url,
         contact_no, whatsapp_no, email, addressId, aadharNoValue, aadhar_front_url, aadhar_back_url,
         panCardNoValue, pan_card_front_url, occupationValue, educationBackgroundValue, JSON.stringify(emergency_contact_details)]
      );
    }

    await connection.commit();

    res.json({
      success: true,
      message: 'Profile updated successfully'
    });
  } catch (error) {
    await connection.rollback();
    console.error('Upsert profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating profile'
    });
  } finally {
    connection.release();
  }
};

// @desc    Get all diksha gurus
// @route   GET /api/devotee/diksha-gurus
// @access  Private
const getDikshaGurus = async (req, res) => {
  try {
    const [gurus] = await db.query('SELECT * FROM diksha_guru ORDER BY name');
    
    res.json({
      success: true,
      data: gurus
    });
  } catch (error) {
    console.error('Get diksha gurus error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Get all centers
// @route   GET /api/devotee/centers
// @access  Private
const getCenters = async (req, res) => {
  try {
    const [centers] = await db.query('SELECT * FROM center ORDER BY name');
    
    res.json({
      success: true,
      data: centers
    });
  } catch (error) {
    console.error('Get centers error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

module.exports = {
  getProfile,
  upsertProfile,
  getDikshaGurus,
  getCenters
};

