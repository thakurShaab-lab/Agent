const Contact = require('../models/Contact');
const Website = require('../models/Website');

const getContacts = async (req, res) => {
  try {
    const { websiteId, hasEmail, page = 1, limit = 20 } = req.query;
    
    const filter = {};
    if (websiteId) filter.websiteId = websiteId;
    if (hasEmail === 'true') {
      filter['emails.0'] = { $exists: true };
    }
    
    const contacts = await Contact.find(filter)
      .sort({ extractedAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('websiteId', 'url businessName industry');
    
    const total = await Contact.countDocuments(filter);
    
    res.json({
      success: true,
      contacts,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getContact = async (req, res) => {
  try {
    const contact = await Contact.findById(req.params.id)
      .populate('websiteId', 'url businessName industry location');
    
    if (!contact) {
      return res.status(404).json({ success: false, message: 'Contact not found' });
    }
    
    res.json({ success: true, contact });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getLeads = async (req, res) => {
  try {
    const { status, industry, location, hasEmail, page = 1, limit = 20 } = req.query;
    
    const matchStage = { userId: req.user._id };
    if (status) matchStage.status = status;
    if (industry) matchStage.industry = industry;
    if (location) matchStage.location = location;
    
    const pipeline = [
      { $match: matchStage },
      {
        $lookup: {
          from: 'contacts',
          localField: '_id',
          foreignField: 'websiteId',
          as: 'contact'
        }
      },
      {
        $lookup: {
          from: 'audits',
          localField: '_id',
          foreignField: 'websiteId',
          as: 'audit'
        }
      },
      {
        $addFields: {
          contact: { $arrayElemAt: ['$contact', 0] },
          audit: { $arrayElemAt: ['$audit', 0] }
        }
      }
    ];
    
    if (hasEmail === 'true') {
      pipeline.push({ $match: { 'contact.emails.0': { $exists: true } } });
    }
    
    const leads = await Website.aggregate(pipeline)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    
    const totalPipeline = [...pipeline];
    totalPipeline.pop();
    totalPipeline.push({ $count: 'total' });
    const totalResult = await Website.aggregate(totalPipeline);
    const total = totalResult[0]?.total || 0;
    
    res.json({
      success: true,
      leads,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getContacts,
  getContact,
  getLeads
};
