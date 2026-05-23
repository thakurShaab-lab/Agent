const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  websiteId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Website',
    required: true
  },
  auditId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Audit',
    required: true
  },
  pdfUrl: String,
  htmlContent: String,
  generatedAt: {
    type: Date,
    default: Date.now
  },
  type: {
    type: String,
    enum: ['pdf', 'html'],
    default: 'pdf'
  }
});

module.exports = mongoose.model('Report', reportSchema);
