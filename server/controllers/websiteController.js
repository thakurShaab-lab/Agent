const Website = require('../models/Website');
const Contact = require('../models/Contact');
const Audit = require('../models/Audit');
const Report = require('../models/Report');
const WebsiteDiscovery = require('../services/websiteDiscovery');
const ContactExtractor = require('../services/contactExtractor');
const LighthouseAudit = require('../services/lighthouseAudit');
const UIAnalyzer = require('../services/uiAnalyzer');
const ReportGenerator = require('../services/reportGenerator');

const discovery = new WebsiteDiscovery();
const contactExtractor = new ContactExtractor();
const lighthouseAudit = new LighthouseAudit();
const uiAnalyzer = new UIAnalyzer();
const reportGenerator = new ReportGenerator();

// Initialize services
const initServices = async () => {
  await discovery.init();
  await contactExtractor.init();
  await uiAnalyzer.init();
};

const discoverWebsites = async (req, res) => {
  try {
    const { keyword, location, source = 'google', limit = 20 } = req.body;
    
    await initServices();
    
    let websites = [];
    
    if (source === 'google') {
      websites = await discovery.discoverFromGoogle(keyword, location, limit);
    } else if (source === 'directory') {
      websites = await discovery.discoverFromDirectories(keyword, location, limit);
    }
    
    // Save discovered websites
    const savedWebsites = [];
    for (const website of websites) {
      try {
        const existing = await Website.findOne({ url: website.url });
        if (!existing) {
          const newWebsite = new Website({
            ...website,
            userId: req.user._id,
            keywords: [keyword, location].filter(Boolean)
          });
          await newWebsite.save();
          savedWebsites.push(newWebsite);
        }
      } catch (err) {
        console.error(`Failed saving website ${website.url}:`, err && err.message ? err.message : err);
      }
    }
    
    // Close services
    await discovery.close();
    await contactExtractor.close();
    await uiAnalyzer.close();
    
    res.json({
      success: true,
      websites: savedWebsites,
      total: savedWebsites.length
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const addWebsite = async (req, res) => {
  try {
    const { url, businessName, industry, location } = req.body;
    
    const existing = await Website.findOne({ url });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Website already exists' });
    }
    
    const website = new Website({
      url,
      businessName,
      industry,
      location,
      userId: req.user._id,
      source: 'manual'
    });
    
    await website.save();
    
    res.status(201).json({ success: true, website });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getWebsites = async (req, res) => {
  try {
    const { status, industry, location, page = 1, limit = 20 } = req.query;
    
    const filter = { userId: req.user._id };
    if (status) filter.status = status;
    if (industry) filter.industry = industry;
    if (location) filter.location = location;
    
    const websites = await Website.find(filter)
      .sort({ discoveredAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('userId', 'name email');
    
    const total = await Website.countDocuments(filter);
    
    res.json({
      success: true,
      websites,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit)
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getWebsite = async (req, res) => {
  try {
    const website = await Website.findById(req.params.id)
      .populate('userId', 'name email');
    
    if (!website) {
      return res.status(404).json({ success: false, message: 'Website not found' });
    }
    
    res.json({ success: true, website });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const runAudit = async (req, res) => {
  try {
    const { id } = req.params;
    const website = await Website.findById(id);
    
    if (!website) {
      return res.status(404).json({ success: false, message: 'Website not found' });
    }
    
    // Update status
    website.status = 'auditing';
    await website.save();
    
    await initServices();
    
    // Run Lighthouse audit
    const lighthouseResults = await lighthouseAudit.runAudit(website.url);
    
    // Run UI analysis
    const uiResults = await uiAnalyzer.analyzeUI(website.url);
    
    // Extract contacts
    const contacts = await contactExtractor.extractContacts(website.url);
    
    // Save contacts
    const contactDoc = new Contact({
      websiteId: website._id,
      ...contacts
    });
    await contactDoc.save();
    
    // Combine results
    const auditData = {
      websiteId: website._id,
      ...lighthouseResults,
      screenshot: uiResults.screenshot,
      uiIssues: [...lighthouseResults.issues.uiIssues, ...uiResults.uiIssues],
      aiSummary: {
        problems: generateAISummary(lighthouseResults, uiResults),
        impact: generateImpactAnalysis(lighthouseResults),
        recommendations: generateRecommendations(lighthouseResults, uiResults)
      }
    };
    
    const audit = new Audit(auditData);
    await audit.save();
    
    // Generate report
    const htmlReport = reportGenerator.generateHTMLReport(audit, contacts, website);
    const pdfBuffer = await reportGenerator.generatePDFReport(audit, contacts, website);
    
    const report = new Report({
      websiteId: website._id,
      auditId: audit._id,
      htmlContent: htmlReport,
      type: 'html'
    });
    await report.save();
    
    // Update website status
    website.status = 'completed';
    website.lastAuditedAt = Date.now();
    await website.save();
    
    // Close services
    await discovery.close();
    await contactExtractor.close();
    await uiAnalyzer.close();
    
    res.json({
      success: true,
      audit,
      contact: contactDoc,
      report
    });
  } catch (error) {
    console.error('Audit error:', error);
    
    // Update website status to failed
    try {
      const website = await Website.findById(req.params.id);
      if (website) {
        website.status = 'failed';
        await website.save();
      }
    } catch (e) {}
    
    res.status(500).json({ success: false, message: error.message });
  }
};

const bulkAudit = async (req, res) => {
  try {
    const { websiteIds } = req.body;
    
    res.json({
      success: true,
      message: 'Bulk audit started',
      total: websiteIds.length
    });
    
    // Run audits in background
    for (const id of websiteIds) {
      try {
        await runAudit({ params: { id }, user: req.user }, { json: () => {} });
      } catch (error) {
        console.error(`Audit failed for website ${id}:`, error);
      }
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteWebsite = async (req, res) => {
  try {
    const website = await Website.findByIdAndDelete(req.params.id);
    
    if (!website) {
      return res.status(404).json({ success: false, message: 'Website not found' });
    }
    
    // Delete related documents
    await Contact.deleteOne({ websiteId: req.params.id });
    await Audit.deleteOne({ websiteId: req.params.id });
    await Report.deleteMany({ websiteId: req.params.id });
    
    res.json({ success: true, message: 'Website deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Helper functions for AI summaries
function generateAISummary(lighthouseResults, uiResults) {
  const issues = [];
  if (lighthouseResults.lighthouseScores.performance < 50) {
    issues.push('poor performance');
  }
  if (lighthouseResults.lighthouseScores.seo < 50) {
    issues.push('SEO problems');
  }
  if (lighthouseResults.lighthouseScores.accessibility < 50) {
    issues.push('accessibility issues');
  }
  if (uiResults.uiIssues.length > 5) {
    issues.push('outdated UI design');
  }
  
  return `The website has ${issues.length > 0 ? issues.join(', ') : 'minor issues'} that need attention.`;
}

function generateImpactAnalysis(lighthouseResults) {
  const impacts = [];
  if (lighthouseResults.lighthouseScores.performance < 50) {
    impacts.push('Slow loading times can cause 40% of visitors to leave');
  }
  if (lighthouseResults.lighthouseScores.seo < 50) {
    impacts.push('Poor SEO means lower search engine rankings');
  }
  if (lighthouseResults.lighthouseScores.accessibility < 50) {
    impacts.push('Accessibility issues exclude potential customers');
  }
  
  return impacts.join('. ') || 'These issues may affect user experience and business growth.';
}

function generateRecommendations(lighthouseResults, uiResults) {
  const recommendations = [];
  
  if (lighthouseResults.lighthouseScores.performance < 50) {
    recommendations.push('Optimize images and compress assets');
    recommendations.push('Minimize JavaScript and CSS bundles');
    recommendations.push('Implement lazy loading');
  }
  if (lighthouseResults.lighthouseScores.seo < 50) {
    recommendations.push('Add meta descriptions and title tags');
    recommendations.push('Improve heading structure');
    recommendations.push('Add alt text to images');
  }
  if (uiResults.uiIssues.length > 0) {
    recommendations.push('Update to modern, responsive design');
    recommendations.push('Improve navigation and CTAs');
  }
  
  return recommendations.join('\n') || 'Continue monitoring and optimizing website performance.';
}

module.exports = {
  discoverWebsites,
  addWebsite,
  getWebsites,
  getWebsite,
  runAudit,
  bulkAudit,
  deleteWebsite
};
