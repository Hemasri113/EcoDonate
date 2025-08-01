const express = require('express');
const Impact = require('../models/Impact');
const User = require('../models/User');
const Item = require('../models/Item');
const Request = require('../models/Request');

const router = express.Router();

// Get impact statistics (public)
router.get('/stats', async (req, res) => {
  try {
    // Try to get existing impact data
    let impact = await Impact.findOne({});
    
    // If no impact data exists or it's older than 1 hour, update it
    const oneHourAgo = new Date();
    oneHourAgo.setHours(oneHourAgo.getHours() - 1);
    
    if (!impact || impact.lastUpdated < oneHourAgo) {
      impact = await Impact.updateStats();
    }

    res.json(impact);
  } catch (error) {
    console.error('Get impact stats error:', error);
    
    // Fallback: calculate basic stats on the fly
    try {
      const totalDonors = await User.countDocuments({ role: 'donor' });
      const totalNGOs = await User.countDocuments({ role: 'ngo', verified: true });
      const totalItems = await Item.countDocuments({});
      const completedRequests = await Request.find({ status: 'completed' });
      const totalFamilies = completedRequests.reduce((sum, req) => sum + (req.beneficiaryCount || 0), 0);
      const cities = await Item.distinct('location');
      
      const fallbackStats = {
        totalItems,
        totalFamilies,
        totalCities: cities.length,
        totalDonors,
        totalNGOs,
        categoryBreakdown: {
          clothing: await Item.countDocuments({ category: 'Clothing' }),
          books: await Item.countDocuments({ category: 'Books' }),
          toys: await Item.countDocuments({ category: 'Toys' }),
          electronics: await Item.countDocuments({ category: 'Electronics' }),
          furniture: await Item.countDocuments({ category: 'Furniture' }),
          food: await Item.countDocuments({ category: 'Food' }),
          medical: await Item.countDocuments({ category: 'Medical' }),
          other: await Item.countDocuments({ category: 'Other' })
        },
        lastUpdated: new Date()
      };
      
      res.json(fallbackStats);
    } catch (fallbackError) {
      console.error('Fallback stats error:', fallbackError);
      res.status(500).json({ message: 'Server error' });
    }
  }
});

// Get detailed analytics (admin only)
router.get('/analytics', async (req, res) => {
  try {
    const { timeframe = '30d' } = req.query;
    
    let dateFilter = {};
    const now = new Date();
    
    switch (timeframe) {
      case '7d':
        dateFilter = { $gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) };
        break;
      case '30d':
        dateFilter = { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) };
        break;
      case '90d':
        dateFilter = { $gte: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000) };
        break;
      case '1y':
        dateFilter = { $gte: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000) };
        break;
      default:
        dateFilter = { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) };
    }

    // Items created over time
    const itemsOverTime = await Item.aggregate([
      { $match: { createdAt: dateFilter } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    // Requests over time
    const requestsOverTime = await Request.aggregate([
      { $match: { createdAt: dateFilter } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    // Category distribution
    const categoryDistribution = await Item.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Status distribution of requests
    const requestStatusDistribution = await Request.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Top cities by items
    const topCities = await Item.aggregate([
      {
        $group: {
          _id: '$location',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // User registrations over time
    const userRegistrations = await User.aggregate([
      { $match: { createdAt: dateFilter } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' },
            role: '$role'
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    // Completion rate
    const totalRequests = await Request.countDocuments();
    const completedRequests = await Request.countDocuments({ status: 'completed' });
    const completionRate = totalRequests > 0 ? (completedRequests / totalRequests) * 100 : 0;

    // Average response time (in hours)
    const avgResponseTime = await Request.aggregate([
      {
        $match: {
          status: { $in: ['approved', 'rejected'] },
          updatedAt: { $exists: true }
        }
      },
      {
        $project: {
          responseTime: {
            $divide: [
              { $subtract: ['$updatedAt', '$createdAt'] },
              1000 * 60 * 60 // Convert to hours
            ]
          }
        }
      },
      {
        $group: {
          _id: null,
          avgResponseTime: { $avg: '$responseTime' }
        }
      }
    ]);

    res.json({
      itemsOverTime,
      requestsOverTime,
      categoryDistribution,
      requestStatusDistribution,
      topCities,
      userRegistrations,
      completionRate: Math.round(completionRate * 100) / 100,
      avgResponseTime: avgResponseTime.length > 0 ? Math.round(avgResponseTime[0].avgResponseTime * 100) / 100 : 0
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update impact statistics manually (admin only)
router.post('/update', async (req, res) => {
  try {
    const impact = await Impact.updateStats();
    res.json({
      message: 'Impact statistics updated successfully',
      impact
    });
  } catch (error) {
    console.error('Update impact stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get monthly impact report
router.get('/monthly-report', async (req, res) => {
  try {
    const { year = new Date().getFullYear(), month = new Date().getMonth() + 1 } = req.query;
    
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const monthlyStats = {
      itemsDonated: await Item.countDocuments({
        createdAt: { $gte: startDate, $lte: endDate }
      }),
      requestsCreated: await Request.countDocuments({
        createdAt: { $gte: startDate, $lte: endDate }
      }),
      requestsCompleted: await Request.countDocuments({
        status: 'completed',
        completedDate: { $gte: startDate, $lte: endDate }
      }),
      newDonors: await User.countDocuments({
        role: 'donor',
        createdAt: { $gte: startDate, $lte: endDate }
      }),
      newNGOs: await User.countDocuments({
        role: 'ngo',
        createdAt: { $gte: startDate, $lte: endDate }
      })
    };

    // Calculate families helped
    const completedRequests = await Request.find({
      status: 'completed',
      completedDate: { $gte: startDate, $lte: endDate }
    });
    
    monthlyStats.familiesHelped = completedRequests.reduce((sum, req) => sum + (req.beneficiaryCount || 0), 0);

    // Category breakdown for the month
    const categoryBreakdown = await Item.aggregate([
      { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.json({
      month: `${year}-${month.toString().padStart(2, '0')}`,
      ...monthlyStats,
      categoryBreakdown
    });
  } catch (error) {
    console.error('Get monthly report error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get impact by user (personal impact dashboard)
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    let userImpact = {};

    if (user.role === 'donor') {
      // Donor impact
      const itemsDonated = await Item.countDocuments({ donorID: userId });
      const itemsRequested = await Item.countDocuments({ 
        donorID: userId,
        'requestedBy.0': { $exists: true }
      });
      const itemsCompleted = await Request.countDocuments({
        donorID: userId,
        status: 'completed'
      });

      const completedRequests = await Request.find({
        donorID: userId,
        status: 'completed'
      });

      const totalFamiliesHelped = completedRequests.reduce((sum, req) => sum + (req.beneficiaryCount || 0), 0);

      userImpact = {
        itemsDonated,
        itemsRequested,
        itemsCompleted,
        familiesHelped: totalFamiliesHelped,
        completionRate: itemsRequested > 0 ? Math.round((itemsCompleted / itemsRequested) * 100) : 0
      };
    } else if (user.role === 'ngo') {
      // NGO impact
      const requestsMade = await Request.countDocuments({ ngoID: userId });
      const requestsApproved = await Request.countDocuments({
        ngoID: userId,
        status: 'approved'
      });
      const requestsCompleted = await Request.countDocuments({
        ngoID: userId,
        status: 'completed'
      });

      const completedRequests = await Request.find({
        ngoID: userId,
        status: 'completed'
      });

      const totalBeneficiaries = completedRequests.reduce((sum, req) => sum + (req.beneficiaryCount || 0), 0);

      userImpact = {
        requestsMade,
        requestsApproved,
        requestsCompleted,
        beneficiariesHelped: totalBeneficiaries,
        approvalRate: requestsMade > 0 ? Math.round((requestsApproved / requestsMade) * 100) : 0
      };
    }

    res.json({
      user: {
        id: user._id,
        name: user.name,
        role: user.role
      },
      impact: userImpact
    });
  } catch (error) {
    console.error('Get user impact error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;