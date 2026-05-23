const mongoose = require('mongoose');

const auditSchema = new mongoose.Schema({
  websiteId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Website',
    required: true
  },
  lighthouseScores: {
    performance: Number,
    accessibility: Number,
    bestPractices: Number,
    seo: Number
  },
  performanceMetrics: {
    lcp: Number, // Largest Contentful Paint
    fcp: Number, // First Contentful Paint
    cls: Number, // Cumulative Layout Shift
    tti: Number, // Time to Interactive
    speedIndex: Number
  },
  uiIssues: [{
    type: String,
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical']
    },
    description: String,
    location: String
  }],
  seoIssues: [{
    type: String,
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical']
    },
    description: String
  }],
  accessibilityIssues: [{
    type: String,
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical']
    },
    description: String
  }],
  mobileIssues: [{
    type: String,
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical']
    },
    description: String
  }],
  securityIssues: [{
    type: String,
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical']
    },
    description: String
  }],
  overallScore: {
    type: Number,
    min: 0,
    max: 100
  },
  screenshot: String,
  aiSummary: {
    problems: String,
    impact: String,
    recommendations: String
  },
  auditedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Audit', auditSchema);
