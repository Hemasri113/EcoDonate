const mongoose = require('mongoose');

const ItemSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    enum: ['Clothing', 'Books', 'Toys', 'Electronics', 'Furniture', 'Food', 'Medical', 'Other'],
    required: true
  },
  condition: {
    type: String,
    enum: ['New', 'Excellent', 'Good', 'Fair'],
    required: true
  },
  imageURL: {
    type: String,
    default: ''
  },
  donorID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  location: {
    type: String,
    required: true,
    trim: true
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  requestedBy: [{
    ngoID: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    requestDate: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'completed'],
      default: 'pending'
    }
  }],
  tags: [{
    type: String,
    trim: true
  }],
  quantity: {
    type: Number,
    default: 1,
    min: 1
  },
  urgency: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  }
}, {
  timestamps: true
});

// Indexes for better performance
ItemSchema.index({ category: 1 });
ItemSchema.index({ location: 1 });
ItemSchema.index({ isAvailable: 1 });
ItemSchema.index({ donorID: 1 });

module.exports = mongoose.model('Item', ItemSchema);