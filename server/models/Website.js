const mongoose = require('mongoose');

const websiteSchema = new mongoose.Schema({
  url: {
    type: String,
    required: true,
    unique: true
  },
  businessName: {
    type: String,
    trim: true
  },
  industry: {
    type: String,
    trim: true
  },
  location: {
    type: String,
    trim: true
  },
  discoveredAt: {
    type: Date,
    default: Date.now
  },
  lastAuditedAt: {
    type: Date
  },
  status: {
    type: String,
    enum: ['pending', 'auditing', 'completed', 'failed'],
    default: 'pending'
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  keywords: [{
    type: String
  }],
  source: {
    type: String,
    enum: ['google', 'directory', 'csv', 'manual'],
    default: 'manual'
  }
});

module.exports = mongoose.model('Website', websiteSchema);
