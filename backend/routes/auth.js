const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Register
router.post('/register', [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').isIn(['donor', 'ngo']).withMessage('Role must be either donor or ngo')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array() 
      });
    }

    const { 
      name, 
      email, 
      password, 
      role, 
      phone, 
      address, 
      description, 
      registrationNumber, 
      website 
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ 
        message: 'User already exists with this email address' 
      });
    }

    // Validate NGO-specific fields
    if (role === 'ngo') {
      if (!description || description.trim().length < 10) {
        return res.status(400).json({ 
          message: 'NGO description must be at least 10 characters long' 
        });
      }
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create user
    const user = new User({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role,
      phone: phone?.trim(),
      address: address?.trim(),
      description: description?.trim(),
      registrationNumber: registrationNumber?.trim(),
      website: website?.trim(),
      verified: role === 'donor' ? true : false // Auto-verify donors, NGOs need manual verification
    });

    await user.save();

    // Generate JWT token
    const payload = {
      id: user._id,
      role: user.role,
      verified: user.verified
    };

    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '7d' }
    );

    // Send response (exclude password)
    const userResponse = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      verified: user.verified,
      phone: user.phone,
      address: user.address,
      description: user.description,
      registrationNumber: user.registrationNumber,
      website: user.website,
      createdAt: user.createdAt
    };

    res.status(201).json({
      message: role === 'ngo' 
        ? 'NGO registration successful! Your account is pending verification.' 
        : 'Registration successful! You can start donating immediately.',
      token,
      user: userResponse
    });

  } catch (error) {
    console.error('Registration error:', error);
    
    // Handle duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({ 
        message: 'An account with this email already exists' 
      });
    }
    
    res.status(500).json({ 
      message: 'Server error during registration. Please try again.' 
    });
  }
});

// Login
router.post('/login', [
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Invalid input',
        errors: errors.array() 
      });
    }

    const { email, password } = req.body;

    // Find user by email (case-insensitive)
    const user = await User.findOne({ 
      email: email.toLowerCase().trim() 
    }).select('+password');
    
    if (!user) {
      return res.status(400).json({ 
        message: 'Invalid email or password' 
      });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ 
        message: 'Invalid email or password' 
      });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate JWT token
    const payload = {
      id: user._id,
      role: user.role,
      verified: user.verified
    };

    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '7d' }
    );

    // Send response (exclude password)
    const userResponse = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      verified: user.verified,
      phone: user.phone,
      address: user.address,
      description: user.description,
      registrationNumber: user.registrationNumber,
      website: user.website,
      profileImage: user.profileImage,
      createdAt: user.createdAt,
      lastLogin: user.lastLogin
    };

    res.json({
      message: 'Login successful',
      token,
      user: userResponse
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      message: 'Server error during login. Please try again.' 
    });
  }
});

// Get current user
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    
    if (!user) {
      return res.status(404).json({ 
        message: 'User not found' 
      });
    }

    res.json(user);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ 
      message: 'Server error' 
    });
  }
});

// Update profile
router.put('/profile', auth, [
  body('name').optional().trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('phone').optional().trim().isMobilePhone().withMessage('Please enter a valid phone number'),
  body('address').optional().trim().isLength({ min: 5 }).withMessage('Address must be at least 5 characters'),
  body('description').optional().trim().isLength({ max: 1000 }).withMessage('Description must be less than 1000 characters'),
  body('website').optional().trim().isURL().withMessage('Please enter a valid website URL')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array() 
      });
    }

    const updateData = {};
    const allowedFields = ['name', 'phone', 'address', 'description', 'website'];
    
    if (req.user.role === 'ngo') {
      allowedFields.push('registrationNumber');
    }

    // Only update fields that are provided and allowed
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    // If updating critical NGO info, mark as unverified for re-verification
    if (req.user.role === 'ngo' && (updateData.name || updateData.registrationNumber)) {
      updateData.verified = false;
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      message: 'Profile updated successfully',
      user
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ 
      message: 'Server error while updating profile' 
    });
  }
});

// Change password
router.put('/change-password', auth, [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.newPassword) {
      throw new Error('Password confirmation does not match new password');
    }
    return true;
  })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array() 
      });
    }

    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      return res.status(404).json({ 
        message: 'User not found' 
      });
    }

    // Check current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ 
        message: 'Current password is incorrect' 
      });
    }

    // Hash new password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
    
    user.password = hashedPassword;
    user.passwordChangedAt = new Date();
    await user.save();

    res.json({ 
      message: 'Password changed successfully' 
    });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ 
      message: 'Server error while changing password' 
    });
  }
});

// Verify NGO (admin only)
router.put('/verify-ngo/:id', auth, requireRole(['admin']), async (req, res) => {
  try {
    const { verified } = req.body;

    if (typeof verified !== 'boolean') {
      return res.status(400).json({ 
        message: 'Verified status must be true or false' 
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ 
        message: 'User not found' 
      });
    }

    if (user.role !== 'ngo') {
      return res.status(400).json({ 
        message: 'User is not an NGO' 
      });
    }

    user.verified = verified;
    user.verifiedAt = verified ? new Date() : null;
    user.verifiedBy = verified ? req.user._id : null;
    await user.save();

    res.json({
      message: `NGO ${verified ? 'verified' : 'unverified'} successfully`,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        verified: user.verified,
        verifiedAt: user.verifiedAt
      }
    });

  } catch (error) {
    console.error('Verify NGO error:', error);
    res.status(500).json({ 
      message: 'Server error while verifying NGO' 
    });
  }
});

// Get unverified NGOs (admin only)
router.get('/unverified-ngos', auth, requireRole(['admin']), async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const unverifiedNGOs = await User.find({ 
      role: 'ngo', 
      verified: false 
    })
    .select('-password')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));

    const totalCount = await User.countDocuments({ 
      role: 'ngo', 
      verified: false 
    });

    res.json({
      ngos: unverifiedNGOs,
      currentPage: parseInt(page),
      totalPages: Math.ceil(totalCount / parseInt(limit)),
      totalCount
    });

  } catch (error) {
    console.error('Get unverified NGOs error:', error);
    res.status(500).json({ 
      message: 'Server error while fetching unverified NGOs' 
    });
  }
});

// Refresh token
router.post('/refresh-token', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    
    if (!user) {
      return res.status(404).json({ 
        message: 'User not found' 
      });
    }

    // Generate new token
    const payload = {
      id: user._id,
      role: user.role,
      verified: user.verified
    };

    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Token refreshed successfully',
      token,
      user
    });

  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(500).json({ 
      message: 'Server error while refreshing token' 
    });
  }
});

// Logout (client-side token removal, but we can track it server-side)
router.post('/logout', auth, async (req, res) => {
  try {
    // Update last logout time
    await User.findByIdAndUpdate(req.user._id, {
      lastLogout: new Date()
    });

    res.json({ 
      message: 'Logged out successfully' 
    });

  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ 
      message: 'Server error during logout' 
    });
  }
});

// Request password reset (placeholder for future implementation)
router.post('/forgot-password', [
  body('email').isEmail().withMessage('Please enter a valid email')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Please enter a valid email address',
        errors: errors.array() 
      });
    }

    const { email } = req.body;
    
    const user = await User.findOne({ 
      email: email.toLowerCase().trim() 
    });

    // Always return success message for security (don't reveal if email exists)
    res.json({
      message: 'If an account with that email exists, a password reset link has been sent.'
    });

    // TODO: Implement actual password reset email functionality
    if (user) {
      console.log(`Password reset requested for user: ${user.email}`);
      // Generate reset token and send email
    }

  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ 
      message: 'Server error while processing password reset request' 
    });
  }
});

// Check if email exists (for registration validation)
router.post('/check-email', [
  body('email').isEmail().withMessage('Please enter a valid email')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        exists: false,
        message: 'Invalid email format' 
      });
    }

    const { email } = req.body;
    
    const user = await User.findOne({ 
      email: email.toLowerCase().trim() 
    });

    res.json({
      exists: !!user,
      message: user ? 'Email already registered' : 'Email available'
    });

  } catch (error) {
    console.error('Check email error:', error);
    res.status(500).json({ 
      exists: false,
      message: 'Server error while checking email' 
    });
  }
});

module.exports = router;