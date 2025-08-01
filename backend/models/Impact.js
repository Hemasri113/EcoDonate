const mongoose = require('mongoose');

const ImpactSchema = new mongoose.Schema({
  totalItems: {
    type: Number,
    default: 0
  },
  totalFamilies: {
    type: Number,
    default: 0
  },
  totalCities: {
    type: Number,
    default: 0
  },
  totalDonors: {
    type: Number,
    default: 0
  },
  totalNGOs: {
    type: Number,
    default: 0
  },
  categoryBreakdown: {
    clothing: { type: Number, default: 0 },
    books: { type: Number, default: 0 },
    toys: { type: Number, default: 0 },
    electronics: { type: Number, default: 0 },
    furniture: { type: Number, default: 0 },
    food: { type: Number, default: 0 },
    medical: { type: Number, default: 0 },
    other: { type: Number, default: 0 }
  },
  monthlyStats: [{
    month: String,
    year: Number,
    itemsDonated: Number,
    familiesHelped: Number,
    newDonors: Number,
    newNGOs: Number
  }],
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Static method to update impact stats
ImpactSchema.statics.updateStats = async function() {
  const User = require('./User');
  const Item = require('./Item');
  const Request = require('./Request');

  try {
    const totalDonors = await User.countDocuments({ role: 'donor' });
    const totalNGOs = await User.countDocuments({ role: 'ngo', verified: true });
    const totalItems = await Item.countDocuments({});
    
    // Calculate families helped from completed requests
    const completedRequests = await Request.find({ status: 'completed' });
    const totalFamilies = completedRequests.reduce((sum, req) => sum + (req.beneficiaryCount || 0), 0);
    
    // Get unique cities from items
    const cities = await Item.distinct('location');
    const totalCities = cities.length;

    // Category breakdown
    const categoryBreakdown = {
      clothing: await Item.countDocuments({ category: 'Clothing' }),
      books: await Item.countDocuments({ category: 'Books' }),
      toys: await Item.countDocuments({ category: 'Toys' }),
      electronics: await Item.countDocuments({ category: 'Electronics' }),
      furniture: await Item.countDocuments({ category: 'Furniture' }),
      food: await Item.countDocuments({ category: 'Food' }),
      medical: await Item.countDocuments({ category: 'Medical' }),
      other: await Item.countDocuments({ category: 'Other' })
    };

    // Update or create impact record
    const impact = await this.findOneAndUpdate(
      {},
      {
        totalItems,
        totalFamilies,
        totalCities,
        totalDonors,
        totalNGOs,
        categoryBreakdown,
        lastUpdated: new Date()
      },
      { upsert: true, new: true }
    );

    return impact;
  } catch (error) {
    console.error('Error updating impact stats:', error);
    throw error;
  }
};

module.exports = mongoose.model('Impact', ImpactSchema);