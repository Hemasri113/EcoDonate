const express = require('express');
const router = express.Router();
const User = require('../models/User');
const {auth} = require('../middleware/auth');

// Middleware to check if user is admin
const isAdmin = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }
    next();
  } catch (error) {
    res.status(401).json({ message: 'Access denied' });
  }
};

// Get all pending NGO verifications
router.get('/pending-ngos', auth, isAdmin, async (req, res) => {
  try {
    const pendingNGOs = await User.find({ 
      role: 'ngo', 
      verified: false 
    }).select('-password');
    
    res.json(pendingNGOs);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all NGOs (verified and unverified)
router.get('/all-ngos', auth, isAdmin, async (req, res) => {
  try {
    const allNGOs = await User.find({ role: 'ngo' })
      .select('-password')
      .sort({ createdAt: -1 });
    
    res.json(allNGOs);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Verify an NGO
router.put('/verify-ngo/:id', auth, isAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { action, reason } = req.body; // action: 'approve' or 'reject'
    
    const ngo = await User.findById(id);
    if (!ngo) {
      return res.status(404).json({ message: 'NGO not found' });
    }

    if (ngo.role !== 'ngo') {
      return res.status(400).json({ message: 'User is not an NGO' });
    }

    if (action === 'approve') {
      ngo.verified = true;
      ngo.verificationDate = new Date();
      ngo.verifiedBy = req.user._id;
      await ngo.save();

      // Here you would typically send an approval email
      // await sendVerificationEmail(ngo.email, 'approved');

      res.json({ 
        message: 'NGO verified successfully',
        ngo: {
          _id: ngo._id,
          name: ngo.name,
          organizationName: ngo.organizationName,
          verified: ngo.verified
        }
      });
    } else if (action === 'reject') {
      ngo.verificationStatus = 'rejected';
      ngo.rejectionReason = reason;
      ngo.rejectionDate = new Date();
      await ngo.save();

      // Here you would typically send a rejection email
      // await sendVerificationEmail(ngo.email, 'rejected', reason);

      res.json({ 
        message: 'NGO verification rejected',
        ngo: {
          _id: ngo._id,
          name: ngo.name,
          organizationName: ngo.organizationName,
          verificationStatus: ngo.verificationStatus
        }
      });
    } else {
      res.status(400).json({ message: 'Invalid action. Use "approve" or "reject"' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});
// Get admin dashboard stats
router.get('/stats', auth, isAdmin, async (req, res) => {
  try {
    const stats = {
      totalUsers: await User.countDocuments(),
      totalDonors: await User.countDocuments({ role: 'donor' }),
      totalNGOs: await User.countDocuments({ role: 'ngo' }),
      verifiedNGOs: await User.countDocuments({ role: 'ngo', verified: true }),
      pendingNGOs: await User.countDocuments({ role: 'ngo', verified: false }),
      rejectedNGOs: await User.countDocuments({ role: 'ngo', verificationStatus: 'rejected' })
    };
    
    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get detailed NGO information for verification
router.get('/ngo-details/:id', auth, isAdmin, async (req, res) => {
  try {
    const ngo = await User.findById(req.params.id).select('-password');
    if (!ngo || ngo.role !== 'ngo') {
      return res.status(404).json({ message: 'NGO not found' });
    }
    
    res.json(ngo);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create default admin user (run once)
router.post('/create-admin', async (req, res) => {
  try {
    const { email, password, secretKey } = req.body;
    
    // Check secret key for security
    if (secretKey !== process.env.ADMIN_SECRET_KEY) {
      return res.status(403).json({ message: 'Invalid secret key' });
    }

    const existingAdmin = await User.findOne({ role: 'admin' });
    if (existingAdmin) {
      return res.status(400).json({ message: 'Admin already exists' });
    }

    const admin = new User({
      name: 'Admin',
      email,
      password,
      role: 'admin',
      verified: true
    });

    await admin.save();
    res.json({ message: 'Admin created successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;