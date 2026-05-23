const Website = require('../models/Website');
const Audit = require('../models/Audit');
const Contact = require('../models/Contact');
const Email = require('../models/Email');

const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user._id;
    
    const [
      totalWebsites,
      auditedWebsites,
      totalContacts,
      totalEmails,
      avgScore
    ] = await Promise.all([
      Website.countDocuments({ userId }),
      Website.countDocuments({ userId, status: 'completed' }),
      Contact.countDocuments(),
      Email.countDocuments({ userId }),
      Audit.aggregate([
        {
          $lookup: {
            from: 'websites',
            localField: 'websiteId',
            foreignField: '_id',
            as: 'website'
          }
        },
        {
          $match: { 'website.userId': userId }
        },
        {
          $group: {
            _id: null,
            avgScore: { $avg: '$overallScore' }
          }
        }
      ])
    ]);
    
    // Get recent activity
    const recentWebsites = await Website.find({ userId })
      .sort({ discoveredAt: -1 })
      .limit(5)
      .populate('userId', 'name');
    
    const recentAudits = await Audit.find()
      .sort({ auditedAt: -1 })
      .limit(5)
      .populate('websiteId', 'url businessName');
    
    res.json({
      success: true,
      stats: {
        totalWebsites,
        auditedWebsites,
        totalContacts,
        totalEmails,
        avgScore: avgScore[0]?.avgScore || 0
      },
      recentWebsites,
      recentAudits
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getPerformanceTrends = async (req, res) => {
  try {
    const userId = req.user._id;
    const days = parseInt(req.query.days) || 30;
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    const trends = await Audit.aggregate([
      {
        $lookup: {
          from: 'websites',
          localField: 'websiteId',
          foreignField: '_id',
          as: 'website'
        }
      },
      {
        $match: {
          'website.userId': userId,
          auditedAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$auditedAt' }
          },
          avgPerformance: { $avg: '$lighthouseScores.performance' },
          avgSEO: { $avg: '$lighthouseScores.seo' },
          avgAccessibility: { $avg: '$lighthouseScores.accessibility' },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);
    
    res.json({ success: true, trends });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getIndustryBreakdown = async (req, res) => {
  try {
    const userId = req.user._id;
    
    const breakdown = await Website.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: '$industry',
          count: { $sum: 1 },
          avgScore: {
            $avg: '$overallScore'
          }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);
    
    res.json({ success: true, breakdown });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getScoreDistribution = async (req, res) => {
  try {
    const userId = req.user._id;
    
    const distribution = await Audit.aggregate([
      {
        $lookup: {
          from: 'websites',
          localField: 'websiteId',
          foreignField: '_id',
          as: 'website'
        }
      },
      {
        $match: { 'website.userId': userId }
      },
      {
        $bucket: {
          groupBy: '$overallScore',
          boundaries: [0, 25, 50, 75, 100],
          default: 'other',
          output: {
            count: { $sum: 1 },
            websites: { $push: '$websiteId' }
          }
        }
      }
    ]);
    
    res.json({ success: true, distribution });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getEmailAnalytics = async (req, res) => {
  try {
    const userId = req.user._id;
    
    const analytics = await Email.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: null,
          sent: { $sum: { $cond: [{ $eq: ['$status', 'sent'] }, 1, 0] } },
          opened: { $sum: { $cond: [{ $eq: ['$status', 'opened'] }, 1, 0] } },
          clicked: { $sum: { $cond: [{ $eq: ['$status', 'clicked'] }, 1, 0] } },
          failed: { $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] } },
          total: { $sum: 1 }
        }
      }
    ]);
    
    const openRate = analytics[0] ? (analytics[0].opened / analytics[0].sent * 100).toFixed(2) : 0;
    const clickRate = analytics[0] ? (analytics[0].clicked / analytics[0].opened * 100).toFixed(2) : 0;
    
    res.json({
      success: true,
      analytics: analytics[0] || { sent: 0, opened: 0, clicked: 0, failed: 0, total: 0 },
      openRate,
      clickRate
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getDashboardStats,
  getPerformanceTrends,
  getIndustryBreakdown,
  getScoreDistribution,
  getEmailAnalytics
};
