const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  websiteId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Website',
    required: true
  },
  emails: [{
    address: String,
    type: {
      type: String,
      enum: ['general', 'support', 'sales', 'contact', 'other'],
      default: 'general'
    },
    isValid: {
      type: Boolean,
      default: true
    },
    source: String
  }],
  phones: [{
    number: String,
    type: {
      type: String,
      enum: ['mobile', 'landline', 'toll-free'],
      default: 'mobile'
    }
  }],
  socialLinks: [{
    platform: {
      type: String,
      enum: ['facebook', 'twitter', 'linkedin', 'instagram', 'youtube', 'other']
    },
    url: String
  }],
  contactPageUrl: String,
  contactFormUrl: String,
  extractedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Contact', contactSchema);
