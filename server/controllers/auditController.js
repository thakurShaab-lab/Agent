const Audit = require('../models/Audit');
const Website = require('../models/Website');
const Contact = require('../models/Contact');
const Report = require('../models/Report');

const getAudits = async (req, res) => {
  try {
    const { websiteId, page = 1, limit = 20 } = req.query;
    
    const filter = {};
    if (websiteId) filter.websiteId = websiteId;
    
    const audits = await Audit.find(filter)
      .sort({ auditedAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('websiteId', 'url businessName');
    
    const total = await Audit.countDocuments(filter);
    
    res.json({
      success: true,
      audits,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAudit = async (req, res) => {
  try {
    const audit = await Audit.findById(req.params.id)
      .populate('websiteId', 'url businessName industry');
    
    if (!audit) {
      return res.status(404).json({ success: false, message: 'Audit not found' });
    }
    
    // Get related contact and report
    const contact = await Contact.findOne({ websiteId: audit.websiteId._id });
    const report = await Report.findOne({ auditId: audit._id });
    
    res.json({
      success: true,
      audit,
      contact,
      report
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAuditStats = async (req, res) => {
  try {
    const stats = await Audit.aggregate([
      {
        $group: {
          _id: null,
          avgPerformance: { $avg: '$lighthouseScores.performance' },
          avgAccessibility: { $avg: '$lighthouseScores.accessibility' },
          avgSEO: { $avg: '$lighthouseScores.seo' },
          avgBestPractices: { $avg: '$lighthouseScores.bestPractices' },
          avgOverall: { $avg: '$overallScore' },
          totalAudits: { $sum: 1 }
        }
      }
    ]);
    
    const scoreDistribution = await Audit.aggregate([
      {
        $bucket: {
          groupBy: '$overallScore',
          boundaries: [0, 25, 50, 75, 100],
          default: 'other',
          output: {
            count: { $sum: 1 }
          }
        }
      }
    ]);
    
    res.json({
      success: true,
      stats: stats[0] || {},
      scoreDistribution
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAudits,
  getAudit,
  getAuditStats
};
