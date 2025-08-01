const express = require('express');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Item = require('../models/Item');
const Request = require('../models/Request');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Get user profile (public route with limited info)
router.get('/profile/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('name email role verified description website createdAt profileImage');

    if (!user) {
      return res.status(404).json({ 
        message: 'User not found' 
      });
    }

    // Only show verified NGOs or any donor (for privacy)
    if (user.role === 'ngo' && !user.verified) {
      return res.status(404).json({ 
        message: 'User not found' 
      });
    }

    // Add some stats for the profile
    let stats = {};
    
    if (user.role === 'donor') {
      const itemCount = await Item.countDocuments({ donorID: user._id });
      const completedDonations = await Request.countDocuments({ 
        donorID: user._id, 
        status: 'completed' 
      });
      
      stats = {
        itemsListed: itemCount,
        completedDonations,
        joinedDate: user.createdAt
      };
    } else if (user.role === 'ngo') {
      const requestCount = await Request.countDocuments({ ngoID: user._id });
      const completedRequests = await Request.countDocuments({ 
        ngoID: user._id, 
        status: 'completed' 
      });
      
      const completedRequestsWithBeneficiaries = await Request.find({ 
        ngoID: user._id, 
        status: 'completed' 
      });
      
      const totalBeneficiaries = completedRequestsWithBeneficiaries.reduce(
        (sum, req) => sum + (req.beneficiaryCount || 0), 0
      );
      
      stats = {
        totalRequests: requestCount,
        completedRequests,
        peopleHelped: totalBeneficiaries,
        joinedDate: user.createdAt
      };
    }

    res.json({
      ...user.toObject(),
      stats
    });

  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({ 
      message: 'Server error while fetching profile' 
    });
  }
});

// Update current user profile
router.put('/profile', auth, [
  body('name').optional().trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('phone').optional().trim().isLength({ min: 10 }).withMessage('Phone number must be at least 10 digits'),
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
      if (req.body[field] !== undefined && req.body[field] !== null) {
        updateData[field] = req.body[field].toString().trim();
      }
    });

    // If NGO is updating critical information, require re-verification
    if (req.user.role === 'ngo' && (updateData.name || updateData.registrationNumber)) {
      updateData.verified = false;
      updateData.verifiedAt = null;
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { ...updateData, updatedAt: new Date() },
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      message: 'Profile updated successfully',
      user,
      requiresVerification: req.user.role === 'ngo' && !user.verified
    });

  } catch (error) {
    console.error('Update profile error:', error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: Object.values(error.errors).map(err => ({ 
          field: err.path, 
          message: err.message 
        }))
      });
    }
    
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

// Get all verified NGOs (public)
router.get('/ngos', async (req, res) => {
  try {
    const { page = 1, limit = 12, search, city } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const query = { role: 'ngo', verified: true };
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (city) {
      query.address = { $regex: city, $options: 'i' };
    }

    const ngos = await User.find(query)
      .select('name email description website address profileImage createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Add stats for each NGO
    const ngosWithStats = await Promise.all(
      ngos.map(async (ngo) => {
        const requestCount = await Request.countDocuments({ ngoID: ngo._id });
        const completedRequests = await Request.countDocuments({ 
          ngoID: ngo._id, 
          status: 'completed' 
        });
        
        const completedRequestsWithBeneficiaries = await Request.find({ 
          ngoID: ngo._id, 
          status: 'completed' 
        });
        
        const totalBeneficiaries = completedRequestsWithBeneficiaries.reduce(
          (sum, req) => sum + (req.beneficiaryCount || 0), 0
        );

        return {
          ...ngo.toObject(),
          stats: {
            totalRequests: requestCount,
            completedRequests,
            peopleHelped: totalBeneficiaries
          }
        };
      })
    );

    const totalNGOs = await User.countDocuments(query);

    res.json({
      ngos: ngosWithStats,
      currentPage: parseInt(page),
      totalPages: Math.ceil(totalNGOs / parseInt(limit)),
      totalNGOs
    });

  } catch (error) {
    console.error('Get NGOs error:', error);
    res.status(500).json({ 
      message: 'Server error while fetching NGOs' 
    });
  }
});

// Get all donors (public, limited info)
router.get('/donors', async (req, res) => {
  try {
    const { page = 1, limit = 12, search } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const query = { role: 'donor' };
    
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const donors = await User.find(query)
      .select('name email createdAt profileImage')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Add stats for each donor
    const donorsWithStats = await Promise.all(
      donors.map(async (donor) => {
        const itemCount = await Item.countDocuments({ donorID: donor._id });
        const completedDonations = await Request.countDocuments({ 
          donorID: donor._id, 
          status: 'completed' 
        });

        return {
          ...donor.toObject(),
          stats: {
            itemsListed: itemCount,
            completedDonations
          }
        };
      })
    );

    const totalDonors = await User.countDocuments(query);

    res.json({
      donors: donorsWithStats,
      currentPage: parseInt(page),
      totalPages: Math.ceil(totalDonors / parseInt(limit)),
      totalDonors
    });

  } catch (error) {
    console.error('Get donors error:', error);
    res.status(500).json({ 
      message: 'Server error while fetching donors' 
    });
  }
});

// Get user by ID (public, limited info)
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('name email role verified description website createdAt profileImage address');

    if (!user) {
      return res.status(404).json({ 
        message: 'User not found' 
      });
    }

    // Only show verified NGOs or any donor
    if (user.role === 'ngo' && !user.verified) {
      return res.status(404).json({ 
        message: 'User not found' 
      });
    }

    // Get user statistics
    let stats = {};
    
    if (user.role === 'donor') {
      const [itemCount, completedCount, totalRequests] = await Promise.all([
        Item.countDocuments({ donorID: user._id }),
        Request.countDocuments({ donorID: user._id, status: 'completed' }),
        Request.countDocuments({ donorID: user._id })
      ]);

      const completedRequests = await Request.find({ 
        donorID: user._id, 
        status: 'completed' 
      });
      
      const totalBeneficiaries = completedRequests.reduce(
        (sum, req) => sum + (req.beneficiaryCount || 0), 0
      );

      stats = {
        itemsListed: itemCount,
        totalRequests,
        completedDonations: completedCount,
        peopleHelped: totalBeneficiaries
      };
    } else if (user.role === 'ngo') {
      const [requestCount, completedCount, approvedCount] = await Promise.all([
        Request.countDocuments({ ngoID: user._id }),
        Request.countDocuments({ ngoID: user._id, status: 'completed' }),
        Request.countDocuments({ ngoID: user._id, status: 'approved' })
      ]);

      const completedRequests = await Request.find({ 
        ngoID: user._id, 
        status: 'completed' 
      });
      
      const totalBeneficiaries = completedRequests.reduce(
        (sum, req) => sum + (req.beneficiaryCount || 0), 0
      );

      stats = {
        totalRequests: requestCount,
        approvedRequests: approvedCount,
        completedRequests: completedCount,
        peopleHelped: totalBeneficiaries
      };
    }

    res.json({
      ...user.toObject(),
      stats
    });

  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ 
      message: 'Server error while fetching user' 
    });
  }
});

// Delete current user account
router.delete('/account', auth, [
  body('password').notEmpty().withMessage('Password is required to delete account'),
  body('confirmation').equals('DELETE').withMessage('Please type DELETE to confirm account deletion')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Confirmation required',
        errors: errors.array() 
      });
    }

    const { password } = req.body;

    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      return res.status(404).json({ 
        message: 'User not found' 
      });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ 
        message: 'Incorrect password' 
      });
    }

    // TODO: Handle related data cleanup
    // - Mark items as deleted/unavailable
    // - Cancel pending requests
    // - Notify related users
    
    // For now, we'll do basic cleanup
    if (user.role === 'donor') {
      // Mark all donor's items as unavailable
      await Item.updateMany(
        { donorID: user._id },
        { isAvailable: false, deletedAt: new Date() }
      );
      
      // Cancel all pending requests for donor's items
      await Request.updateMany(
        { donorID: user._id, status: 'pending' },
        { status: 'cancelled', updatedAt: new Date() }
      );
    } else if (user.role === 'ngo') {
      // Cancel all pending requests made by NGO
      await Request.updateMany(
        { ngoID: user._id, status: 'pending' },
        { status: 'cancelled', updatedAt: new Date() }
      );
    }

    // Soft delete user (mark as deleted instead of removing)
    user.isDeleted = true;
    user.deletedAt = new Date();
    user.email = `${user.email}.deleted.${Date.now()}`; // Prevent email conflicts
    await user.save();

    res.json({ 
      message: 'Account deleted successfully' 
    });

  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({ 
      message: 'Server error while deleting account' 
    });
  }
});

// Get user activity/history
router.get('/activity/history', auth, async (req, res) => {
  try {
    const { page = 1, limit = 20, type } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    let activities = [];

    if (req.user.role === 'donor') {
      // Get donor activities: items created, requests received
      const itemsQuery = Item.find({ donorID: req.user._id })
        .select('title createdAt category')
        .sort({ createdAt: -1 });

      const requestsQuery = Request.find({ donorID: req.user._id })
        .populate('itemID', 'title')
        .populate('ngoID', 'name')
        .select('createdAt status updatedAt')
        .sort({ createdAt: -1 });

      const [items, requests] = await Promise.all([itemsQuery, requestsQuery]);

      // Format activities
      items.forEach(item => {
        activities.push({
          type: 'item_created',
          date: item.createdAt,
          description: `Listed "${item.title}" for donation`,
          details: { category: item.category }
        });
      });

      requests.forEach(request => {
        activities.push({
          type: 'request_received',
          date: request.createdAt,
          description: `Received request for "${request.itemID?.title}" from ${request.ngoID?.name}`,
          details: { status: request.status }
        });

        if (request.status !== 'pending' && request.updatedAt > request.createdAt) {
          activities.push({
            type: 'request_updated',
            date: request.updatedAt,
            description: `${request.status} request for "${request.itemID?.title}"`,
            details: { status: request.status }
          });
        }
      });
    } else if (req.user.role === 'ngo') {
      // Get NGO activities: requests made
      const requests = await Request.find({ ngoID: req.user._id })
        .populate('itemID', 'title')
        .populate('donorID', 'name')
        .select('createdAt status updatedAt message')
        .sort({ createdAt: -1 });

      requests.forEach(request => {
        activities.push({
          type: 'request_made',
          date: request.createdAt,
          description: `Requested "${request.itemID?.title}" from ${request.donorID?.name}`,
          details: { status: request.status }
        });

        if (request.status !== 'pending' && request.updatedAt > request.createdAt) {
          activities.push({
            type: 'request_status_changed',
            date: request.updatedAt,
            description: `Request for "${request.itemID?.title}" was ${request.status}`,
            details: { status: request.status }
          });
        }
      });
    }

    // Sort by date (newest first) and paginate
    activities.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // Filter by type if specified
    if (type) {
      activities = activities.filter(activity => activity.type === type);
    }

    const totalActivities = activities.length;
    const paginatedActivities = activities.slice(skip, skip + parseInt(limit));

    res.json({
      activities: paginatedActivities,
      currentPage: parseInt(page),
      totalPages: Math.ceil(totalActivities / parseInt(limit)),
      totalActivities
    });

  } catch (error) {
    console.error('Get activity history error:', error);
    res.status(500).json({ 
      message: 'Server error while fetching activity history' 
    });
  }
});

// Get user dashboard stats
router.get('/dashboard/stats', auth, async (req, res) => {
  try {
    let stats = {};

    if (req.user.role === 'donor') {
      const [
        totalItems,
        availableItems,
        totalRequests,
        pendingRequests,
        completedDonations
      ] = await Promise.all([
        Item.countDocuments({ donorID: req.user._id }),
        Item.countDocuments({ donorID: req.user._id, isAvailable: true }),
        Request.countDocuments({ donorID: req.user._id }),
        Request.countDocuments({ donorID: req.user._id, status: 'pending' }),
        Request.countDocuments({ donorID: req.user._id, status: 'completed' })
      ]);

      const completedRequests = await Request.find({ 
        donorID: req.user._id, 
        status: 'completed' 
      });
      
      const totalBeneficiaries = completedRequests.reduce(
        (sum, req) => sum + (req.beneficiaryCount || 0), 0
      );

      stats = {
        totalItems,
        availableItems,
        totalRequests,
        pendingRequests,
        completedDonations,
        totalBeneficiaries,
        impactScore: Math.round((completedDonations * 10) + (totalBeneficiaries * 5))
      };

    } else if (req.user.role === 'ngo') {
      const [
        totalRequests,
        pendingRequests,
        approvedRequests,
        completedRequests,
        rejectedRequests
      ] = await Promise.all([
        Request.countDocuments({ ngoID: req.user._id }),
        Request.countDocuments({ ngoID: req.user._id, status: 'pending' }),
        Request.countDocuments({ ngoID: req.user._id, status: 'approved' }),
        Request.countDocuments({ ngoID: req.user._id, status: 'completed' }),
        Request.countDocuments({ ngoID: req.user._id, status: 'rejected' })
      ]);

      const completedRequestsData = await Request.find({ 
        ngoID: req.user._id, 
        status: 'completed' 
      });
      
      const totalBeneficiaries = completedRequestsData.reduce(
        (sum, req) => sum + (req.beneficiaryCount || 0), 0
      );

      const approvalRate = totalRequests > 0 
        ? Math.round(((approvedRequests + completedRequests) / totalRequests) * 100) 
        : 0;

      stats = {
        totalRequests,
        pendingRequests,
        approvedRequests,
        completedRequests,
        rejectedRequests,
        totalBeneficiaries,
        approvalRate,
        impactScore: Math.round((completedRequests * 15) + (totalBeneficiaries * 3))
      };
    }

    res.json(stats);

  } catch(error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ 
      message: 'Server error while fetching dashboard statistics' 
    });
  }
});

// Admin routes

// Get all users (admin only)
router.get('/admin/all', auth, requireRole(['admin']), async (req, res) => {
  try {
    const { 
      role, 
      verified, 
      page = 1, 
      limit = 20, 
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;
    
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const query = { isDeleted: { $ne: true } };
    
    if (role && role !== 'all') {
      query.role = role;
    }
    
    if (verified !== undefined) {
      query.verified = verified === 'true';
    }
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const users = await User.find(query)
      .select('-password')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    const totalUsers = await User.countDocuments(query);

    res.json({
      users,
      currentPage: parseInt(page),
      totalPages: Math.ceil(totalUsers / parseInt(limit)),
      totalUsers
    });

  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ 
      message: 'Server error while fetching users' 
    });
  }
});

// Verify/Unverify user (admin only)
router.put('/admin/:id/verify', auth, requireRole(['admin']), async (req, res) => {
  try {
    const { verified, reason } = req.body;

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

    user.verified = verified;
    user.verifiedAt = verified ? new Date() : null;
    user.verifiedBy = verified ? req.user._id : null;
    user.verificationReason = reason || null;
    await user.save();

    res.json({
      message: `User ${verified ? 'verified' : 'unverified'} successfully`,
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
    console.error('Verify user error:', error);
    res.status(500).json({ 
      message: 'Server error while updating user verification' 
    });
  }
});

// Delete user (admin only)
router.delete('/admin/:id', auth, requireRole(['admin']), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ 
        message: 'User not found' 
      });
    }

    if (user.role === 'admin') {
      return res.status(400).json({ 
        message: 'Cannot delete admin user' 
      });
    }

    // Soft delete - mark as deleted
    user.isDeleted = true;
    user.deletedAt = new Date();
    user.deletedBy = req.user._id;
    user.email = `${user.email}.deleted.${Date.now()}`;
    await user.save();

    // TODO: Clean up related data
    // Mark items as unavailable, cancel requests, etc.

    res.json({ 
      message: 'User deleted successfully' 
    });

  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ 
      message: 'Server error while deleting user' 
    });
  }
});

// Get platform statistics (admin only)
router.get('/admin/statistics', auth, requireRole(['admin']), async (req, res) => {
  try {
    const [
      totalUsers,
      totalDonors,
      totalNGOs,
      verifiedNGOs,
      unverifiedNGOs,
      totalItems,
      totalRequests,
      completedRequests
    ] = await Promise.all([
      User.countDocuments({ isDeleted: { $ne: true } }),
      User.countDocuments({ role: 'donor', isDeleted: { $ne: true } }),
      User.countDocuments({ role: 'ngo', isDeleted: { $ne: true } }),
      User.countDocuments({ role: 'ngo', verified: true, isDeleted: { $ne: true } }),
      User.countDocuments({ role: 'ngo', verified: false, isDeleted: { $ne: true } }),
      Item.countDocuments(),
      Request.countDocuments(),
      Request.countDocuments({ status: 'completed' })
    ]);

    // Get recent registrations (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentRegistrations = await User.countDocuments({
      createdAt: { $gte: thirtyDaysAgo },
      isDeleted: { $ne: true }
    });

    // Get monthly registration trends (last 6 months)
    const monthlyTrends = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
      const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      
      const count = await User.countDocuments({
        createdAt: { $gte: startOfMonth, $lte: endOfMonth },
        isDeleted: { $ne: true }
      });
      
      monthlyTrends.push({
        month: startOfMonth.toISOString().substring(0, 7), // YYYY-MM format
        registrations: count
      });
    }

    res.json({
      totalUsers,
      totalDonors,
      totalNGOs,
      verifiedNGOs,
      unverifiedNGOs,
      totalItems,
      totalRequests,
      completedRequests,
      recentRegistrations,
      monthlyTrends,
      completionRate: totalRequests > 0 ? Math.round((completedRequests / totalRequests) * 100) : 0,
      verificationRate: totalNGOs > 0 ? Math.round((verifiedNGOs / totalNGOs) * 100) : 0
    });

  } catch (error) {
    console.error('Get statistics error:', error);
    res.status(500).json({ 
      message: 'Server error while fetching statistics' 
    });
  }
});

module.exports = router;