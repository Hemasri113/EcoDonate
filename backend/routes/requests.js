const express = require('express');
const { body, validationResult } = require('express-validator');
const Request = require('../models/Request');
const Item = require('../models/Item');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Create a request (NGO only)
router.post('/', auth, requireRole(['ngo']), [
  body('itemID').isMongoId().withMessage('Invalid item ID'),
  body('message').optional().isLength({ max: 500 }).withMessage('Message must be less than 500 characters'),
  body('urgencyLevel').optional().isIn(['low', 'medium', 'high']).withMessage('Invalid urgency level'),
  body('requestedQuantity').optional().isInt({ min: 1 }).withMessage('Quantity must be at least 1')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    if (!req.user.verified) {
      return res.status(403).json({ message: 'Your NGO account needs to be verified before making requests' });
    }

    const { itemID, message, urgencyLevel, requestedQuantity, beneficiaryCount } = req.body;

    // Check if item exists and is available
    const item = await Item.findById(itemID);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (!item.isAvailable) {
      return res.status(400).json({ message: 'Item is no longer available' });
    }

    // Check if NGO already requested this item
    const existingRequest = await Request.findOne({
      itemID,
      ngoID: req.user._id,
      status: { $in: ['pending', 'approved'] }
    });

    if (existingRequest) {
      return res.status(400).json({ message: 'You have already requested this item' });
    }

    // Create request
    const request = new Request({
      itemID,
      ngoID: req.user._id,
      donorID: item.donorID,
      message,
      urgencyLevel: urgencyLevel || 'medium',
      requestedQuantity: requestedQuantity || 1,
      beneficiaryCount: beneficiaryCount || 0
    });

    await request.save();

    // Add request to item's requestedBy array
    item.requestedBy.push({
      ngoID: req.user._id,
      requestDate: new Date(),
      status: 'pending'
    });
    await item.save();

    const populatedRequest = await Request.findById(request._id)
      .populate('itemID', 'title description category imageURL')
      .populate('ngoID', 'name email phone')
      .populate('donorID', 'name email phone');

    res.status(201).json({
      message: 'Request created successfully',
      request: populatedRequest
    });
  } catch (error) {
    console.error('Create request error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get requests for donor (donor only)
router.get('/donor/received', auth, requireRole(['donor']), async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const query = { donorID: req.user._id };
    if (status && status !== 'all') {
      query.status = status;
    }

    const requests = await Request.find(query)
      .populate('itemID', 'title description category imageURL')
      .populate('ngoID', 'name email phone description')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalRequests = await Request.countDocuments(query);

    res.json({
      requests,
      currentPage: parseInt(page),
      totalPages: Math.ceil(totalRequests / parseInt(limit)),
      totalRequests
    });
  } catch (error) {
    console.error('Get donor requests error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get requests made by NGO (NGO only)
router.get('/ngo/made', auth, requireRole(['ngo']), async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const query = { ngoID: req.user._id };
    if (status && status !== 'all') {
      query.status = status;
    }

    const requests = await Request.find(query)
      .populate('itemID', 'title description category imageURL location')
      .populate('donorID', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalRequests = await Request.countDocuments(query);

    res.json({
      requests,
      currentPage: parseInt(page),
      totalPages: Math.ceil(totalRequests / parseInt(limit)),
      totalRequests
    });
  } catch (error) {
    console.error('Get NGO requests error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update request status (donor only)
router.put('/:id/status', auth, requireRole(['donor']), [
  body('status').isIn(['approved', 'rejected']).withMessage('Status must be approved or rejected'),
  body('donorResponse').optional().isLength({ max: 500 }).withMessage('Response must be less than 500 characters'),
  body('pickupDate').optional().isISO8601().withMessage('Invalid pickup date')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { status, donorResponse, pickupDate } = req.body;

    const request = await Request.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (request.donorID.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied. You can only update requests for your items.' });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({ message: 'Request has already been processed' });
    }

    // Update request
    request.status = status;
    request.donorResponse = donorResponse;
    if (pickupDate) {
      request.pickupDate = new Date(pickupDate);
    }

    await request.save();

    // Update item's requestedBy array
    const item = await Item.findById(request.itemID);
    if (item) {
      const requestIndex = item.requestedBy.findIndex(
        req => req.ngoID.toString() === request.ngoID.toString()
      );
      if (requestIndex !== -1) {
        item.requestedBy[requestIndex].status = status;
      }

      // If approved, mark item as unavailable
      if (status === 'approved') {
        item.isAvailable = false;
      }

      await item.save();
    }

    const populatedRequest = await Request.findById(request._id)
      .populate('itemID', 'title description category imageURL')
      .populate('ngoID', 'name email phone')
      .populate('donorID', 'name email phone');

    res.json({
      message: `Request ${status} successfully`,
      request: populatedRequest
    });
  } catch (error) {
    console.error('Update request status error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Mark request as completed (NGO only)
router.put('/:id/complete', auth, requireRole(['ngo']), [
  body('beneficiaryCount').optional().isInt({ min: 0 }).withMessage('Beneficiary count must be a positive number'),
  body('feedback.rating').optional().isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('feedback.comment').optional().isLength({ max: 500 }).withMessage('Feedback must be less than 500 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { beneficiaryCount, feedback } = req.body;

    const request = await Request.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (request.ngoID.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied. You can only complete your own requests.' });
    }

    if (request.status !== 'approved') {
      return res.status(400).json({ message: 'Request must be approved before completion' });
    }

    // Update request
    request.status = 'completed';
    request.completedDate = new Date();
    if (beneficiaryCount !== undefined) {
      request.beneficiaryCount = beneficiaryCount;
    }
    if (feedback) {
      request.feedback = feedback;
    }

    await request.save();

    const populatedRequest = await Request.findById(request._id)
      .populate('itemID', 'title description category imageURL')
      .populate('ngoID', 'name email phone')
      .populate('donorID', 'name email phone');

    res.json({
      message: 'Request marked as completed successfully',
      request: populatedRequest
    });
  } catch (error) {
    console.error('Complete request error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get request by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const request = await Request.findById(req.params.id)
      .populate('itemID', 'title description category imageURL location')
      .populate('ngoID', 'name email phone description')
      .populate('donorID', 'name email phone');

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    // Check if user has permission to view this request
    if (request.ngoID._id.toString() !== req.user._id.toString() && 
        request.donorID._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(request);
  } catch (error) {
    console.error('Get request error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Cancel request (NGO only)
router.delete('/:id', auth, requireRole(['ngo']), async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (request.ngoID.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied. You can only cancel your own requests.' });
    }

    if (request.status === 'completed') {
      return res.status(400).json({ message: 'Cannot cancel completed request' });
    }

    // Remove request from item's requestedBy array
    const item = await Item.findById(request.itemID);
    if (item) {
      item.requestedBy = item.requestedBy.filter(
        req => req.ngoID.toString() !== request.ngoID.toString()
      );
      await item.save();
    }

    await Request.findByIdAndDelete(req.params.id);

    res.json({ message: 'Request cancelled successfully' });
  } catch (error) {
    console.error('Cancel request error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get request statistics
router.get('/stats/overview', auth, async (req, res) => {
  try {
    let query = {};
    
    if (req.user.role === 'donor') {
      query.donorID = req.user._id;
    } else if (req.user.role === 'ngo') {
      query.ngoID = req.user._id;
    }

    const stats = await Request.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const totalBeneficiaries = await Request.aggregate([
      { $match: { ...query, status: 'completed' } },
      {
        $group: {
          _id: null,
          total: { $sum: '$beneficiaryCount' }
        }
      }
    ]);

    const formattedStats = {
      pending: 0,
      approved: 0,
      rejected: 0,
      completed: 0,
      totalBeneficiaries: totalBeneficiaries[0]?.total || 0
    };

    stats.forEach(stat => {
      formattedStats[stat._id] = stat.count;
    });

    res.json(formattedStats);
  } catch (error) {
    console.error('Get request stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;