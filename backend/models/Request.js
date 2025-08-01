const mongoose = require('mongoose');

const RequestSchema = new mongoose.Schema({
  itemID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Item',
    required: true
  },
  ngoID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  donorID: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'completed'],
    default: 'pending'
  },
  message: {
    type: String,
    trim: true,
    maxlength: 500
  },
  urgencyLevel: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  requestedQuantity: {
    type: Number,
    default: 1,
    min: 1
  },
  pickupDate: {
    type: Date
  },
  completedDate: {
    type: Date
  },
  donorResponse: {
    type: String,
    trim: true,
    maxlength: 500
  },
  beneficiaryCount: {
    type: Number,
    default: 0
  },
  feedback: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: {
      type: String,
      maxlength: 500
    }
  }
}, {
  timestamps: true
});

// Indexes for better performance
RequestSchema.index({ ngoID: 1 });
RequestSchema.index({ donorID: 1 });
RequestSchema.index({ itemID: 1 });
RequestSchema.index({ status: 1 });

module.exports = mongoose.model('Request', RequestSchema);