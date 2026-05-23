const Email = require('../models/Email');
const Website = require('../models/Website');
const Audit = require('../models/Audit');
const Contact = require('../models/Contact');
const Report = require('../models/Report');
const EmailService = require('../services/emailService');
const EmailGenerator = require('../services/emailGenerator');

const emailService = new EmailService();
const emailGenerator = new EmailGenerator();

const sendEmail = async (req, res) => {
  try {
    const { websiteId, customMessage } = req.body;
    
    const website = await Website.findById(websiteId);
    if (!website) {
      return res.status(404).json({ success: false, message: 'Website not found' });
    }
    
    const audit = await Audit.findOne({ websiteId });
    const contact = await Contact.findOne({ websiteId });
    const report = await Report.findOne({ websiteId });
    
    if (!contact || contact.emails.length === 0) {
      return res.status(400).json({ success: false, message: 'No email address found for this website' });
    }
    
    // Generate email
    const { subject, body, recipient } = emailGenerator.generateOutreachEmail(
      audit,
      contact,
      website,
      customMessage
    );
    
    // Save email record
    const emailRecord = new Email({
      websiteId,
      recipient,
      subject,
      body,
      reportId: report?._id,
      userId: req.user._id,
      status: 'pending'
    });
    await emailRecord.save();
    
    // Send email
    const result = await emailService.sendAuditReport(website, audit, contact);
    
    if (result.success) {
      emailRecord.status = 'sent';
      emailRecord.sentAt = Date.now();
      await emailRecord.save();
      
      res.json({
        success: true,
        message: 'Email sent successfully',
        email: emailRecord
      });
    } else {
      emailRecord.status = 'failed';
      emailRecord.errorMessage = result.error;
      await emailRecord.save();
      
      res.status(500).json({
        success: false,
        message: 'Failed to send email',
        error: result.error
      });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const sendBulkEmails = async (req, res) => {
  try {
    const { websiteIds, customMessage } = req.body;
    
    res.json({
      success: true,
      message: 'Bulk email sending started',
      total: websiteIds.length
    });
    
    // Send emails in background
    for (const websiteId of websiteIds) {
      try {
        await sendEmail({
          body: { websiteId, customMessage },
          user: req.user
        }, { json: () => {} });
        
        // Add delay between emails
        await new Promise(resolve => setTimeout(resolve, 2000));
      } catch (error) {
        console.error(`Email failed for website ${websiteId}:`, error);
      }
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getEmails = async (req, res) => {
  try {
    const { websiteId, status, page = 1, limit = 20 } = req.query;
    
    const filter = { userId: req.user._id };
    if (websiteId) filter.websiteId = websiteId;
    if (status) filter.status = status;
    
    const emails = await Email.find(filter)
      .sort({ sentAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('websiteId', 'url businessName')
      .populate('reportId');
    
    const total = await Email.countDocuments(filter);
    
    res.json({
      success: true,
      emails,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getEmailStats = async (req, res) => {
  try {
    const stats = await Email.aggregate([
      { $match: { userId: req.user._id } },
      {
        $group: {
          _id: null,
          totalSent: { $sum: { $cond: [{ $eq: ['$status', 'sent'] }, 1, 0] } },
          totalOpened: { $sum: { $cond: [{ $eq: ['$status', 'opened'] }, 1, 0] } },
          totalClicked: { $sum: { $cond: [{ $eq: ['$status', 'clicked'] }, 1, 0] } },
          totalFailed: { $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] } },
          totalEmails: { $sum: 1 }
        }
      }
    ]);
    
    res.json({
      success: true,
      stats: stats[0] || {
        totalSent: 0,
        totalOpened: 0,
        totalClicked: 0,
        totalFailed: 0,
        totalEmails: 0
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const testEmailConnection = async (req, res) => {
  try {
    const result = await emailService.testConnection();
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  sendEmail,
  sendBulkEmails,
  getEmails,
  getEmailStats,
  testEmailConnection
};
