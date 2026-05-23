const mongoose = require('mongoose');

const emailSchema = new mongoose.Schema({
  websiteId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Website',
    required: true
  },
  recipient: {
    type: String,
    required: true
  },
  subject: String,
  body: String,
  reportId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Report'
  },
  status: {
    type: String,
    enum: ['pending', 'sent', 'failed', 'opened', 'clicked'],
    default: 'pending'
  },
  sentAt: Date,
  openedAt: Date,
  clickedAt: Date,
  errorMessage: String,
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  trackingId: String
});

module.exports = mongoose.model('Email', emailSchema);
