const { body, validationResult } = require('express-validator');

// Validation middleware
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// Sign up validation rules
const signUpValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).withMessage('Password must contain at least 1 uppercase, 1 lowercase, and 1 number'),
  body('gender_id').isInt({ min: 1, max: 3 }).withMessage('Valid gender is required'),
  body('center_id').isInt({ min: 1 }).withMessage('Valid center is required'),
  body('temple_id').isInt({ min: 1, max: 3 }).withMessage('Valid temple is required'),
  body('community_type_id').isInt({ min: 1, max: 6 }).withMessage('Valid community type is required')
];

// Sign in validation rules
const signInValidation = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
];

// Profile update validation
const profileValidation = [
  body('full_legal_name').trim().notEmpty().withMessage('Full legal name is required'),
  body('dob').isDate().withMessage('Valid date of birth is required'),
  body('contact_no').matches(/^[0-9]{10}$/).withMessage('Valid 10-digit contact number is required'),
  body('whatsapp_no').matches(/^[0-9]{10}$/).withMessage('Valid 10-digit WhatsApp number is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('education_background').notEmpty().withMessage('Education background is required'),
  body('emergency_contact_details').isObject().withMessage('Emergency contact details are required')
];

module.exports = {
  validate,
  signUpValidation,
  signInValidation,
  profileValidation
};

