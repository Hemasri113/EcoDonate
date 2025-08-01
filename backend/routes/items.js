const express = require('express');
const multer = require('multer');
const path = require('path');
const { body, validationResult } = require('express-validator');
const Item = require('../models/Item');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'item-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Get all items with filters
router.get('/', async (req, res) => {
  try {
    const { 
      category, 
      condition, 
      location, 
      search, 
      page = 1, 
      limit = 12,
      available = true 
    } = req.query;

    const query = {};
    
    if (available === 'true') {
      query.isAvailable = true;
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (condition && condition !== 'All') {
      query.condition = condition;
    }

    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const items = await Item.find(query)
      .populate('donorID', 'name email phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalItems = await Item.countDocuments(query);
    const totalPages = Math.ceil(totalItems / parseInt(limit));

    res.json({
      items,
      currentPage: parseInt(page),
      totalPages,
      totalItems,
      hasMore: page < totalPages
    });
  } catch (error) {
    console.error('Get items error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single item
router.get('/:id', async (req, res) => {
  try {
    const item = await Item.findById(req.params.id)
      .populate('donorID', 'name email phone address')
      .populate('requestedBy.ngoID', 'name email phone');

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    res.json(item);
  } catch (error) {
    console.error('Get item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new item (donors only)
router.post('/', auth, requireRole(['donor']), upload.single('image'), [
  body('title').trim().isLength({ min: 3 }).withMessage('Title must be at least 3 characters'),
  body('description').trim().isLength({ min: 10 }).withMessage('Description must be at least 10 characters'),
  body('category').isIn(['Clothing', 'Books', 'Toys', 'Electronics', 'Furniture', 'Food', 'Medical', 'Other']).withMessage('Invalid category'),
  body('condition').isIn(['New', 'Excellent', 'Good', 'Fair']).withMessage('Invalid condition'),
  body('location').trim().notEmpty().withMessage('Location is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, category, condition, location, tags, quantity, urgency } = req.body;

    const item = new Item({
      title,
      description,
      category,
      condition,
      location,
      donorID: req.user._id,
      imageURL: req.file ? `/uploads/${req.file.filename}` : '',
      tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
      quantity: quantity || 1,
      urgency: urgency || 'medium'
    });

    await item.save();
    
    const populatedItem = await Item.findById(item._id)
      .populate('donorID', 'name email phone');

    res.status(201).json({
      message: 'Item created successfully',
      item: populatedItem
    });
  } catch (error) {
    console.error('Create item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update item (donor only, own items)
router.put('/:id', auth, requireRole(['donor']), upload.single('image'), async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (item.donorID.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied. You can only update your own items.' });
    }

    const updateData = { ...req.body };
    
    if (req.file) {
      updateData.imageURL = `/uploads/${req.file.filename}`;
    }

    if (updateData.tags && typeof updateData.tags === 'string') {
      updateData.tags = updateData.tags.split(',').map(tag => tag.trim());
    }

    const updatedItem = await Item.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('donorID', 'name email phone');

    res.json({
      message: 'Item updated successfully',
      item: updatedItem
    });
  } catch (error) {
    console.error('Update item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete item (donor only, own items)
router.delete('/:id', auth, requireRole(['donor']), async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    if (item.donorID.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied. You can only delete your own items.' });
    }

    await Item.findByIdAndDelete(req.params.id);

    res.json({ message: 'Item deleted successfully' });
  } catch (error) {
    console.error('Delete item error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get items by donor
router.get('/donor/:donorId', async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const items = await Item.find({ donorID: req.params.donorId })
      .populate('donorID', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalItems = await Item.countDocuments({ donorID: req.params.donorId });

    res.json({
      items,
      currentPage: parseInt(page),
      totalPages: Math.ceil(totalItems / parseInt(limit)),
      totalItems
    });
  } catch (error) {
    console.error('Get donor items error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get my items (authenticated donor)
router.get('/my/items', auth, requireRole(['donor']), async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const items = await Item.find({ donorID: req.user._id })
      .populate('requestedBy.ngoID', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalItems = await Item.countDocuments({ donorID: req.user._id });

    res.json({
      items,
      currentPage: parseInt(page),
      totalPages: Math.ceil(totalItems / parseInt(limit)),
      totalItems
    });
  } catch (error) {
    console.error('Get my items error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get categories with counts
router.get('/stats/categories', async (req, res) => {
  try {
    const categories = await Item.aggregate([
      { $match: { isAvailable: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json(categories);
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
