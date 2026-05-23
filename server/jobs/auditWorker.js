const { auditQueue } = require('./auditQueue');
const Website = require('../models/Website');
const LighthouseAudit = require('../services/lighthouseAudit');
const UIAnalyzer = require('../services/uiAnalyzer');
const ContactExtractor = require('../services/contactExtractor');
const ReportGenerator = require('../services/reportGenerator');
const Contact = require('../models/Contact');
const Audit = require('../models/Audit');
const Report = require('../models/Report');

const lighthouseAudit = new LighthouseAudit();
const uiAnalyzer = new UIAnalyzer();
const contactExtractor = new ContactExtractor();
const reportGenerator = new ReportGenerator();

async function processAuditJob(job) {
  const { websiteId } = job.data;

  try {
    const website = await Website.findById(websiteId);
    if (!website) {
      throw new Error('Website not found');
    }

    // Update status
    website.status = 'auditing';
    await website.save();

    // Initialize services
    await uiAnalyzer.init();
    await contactExtractor.init();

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
    await reportGenerator.generatePDFReport(audit, contacts, website);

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
    await uiAnalyzer.close();
    await contactExtractor.close();

    console.log(`Audit job ${job.id} completed`);
    return { success: true, auditId: audit._id };
  } catch (error) {
    console.error(`Audit job ${job.id} failed:`, error.message);

    try {
      const website = await Website.findById(websiteId);
      if (website) {
        website.status = 'failed';
        await website.save();
      }
    } catch (e) {}

    throw error;
  }
}

// Listen for jobs on the audit queue
auditQueue.on('job', (job) => {
  processAuditJob(job).catch((err) =>
    console.error('Unhandled audit job error:', err.message)
  );
});

// Helper functions
function generateAISummary(lighthouseResults, uiResults) {
  const issues = [];
  if (lighthouseResults.lighthouseScores.performance < 50) issues.push('poor performance');
  if (lighthouseResults.lighthouseScores.seo < 50) issues.push('SEO problems');
  if (lighthouseResults.lighthouseScores.accessibility < 50) issues.push('accessibility issues');
  if (uiResults.uiIssues.length > 5) issues.push('outdated UI design');
  return `The website has ${issues.length > 0 ? issues.join(', ') : 'minor issues'} that need attention.`;
}

function generateImpactAnalysis(lighthouseResults) {
  const impacts = [];
  if (lighthouseResults.lighthouseScores.performance < 50)
    impacts.push('Slow loading times can cause 40% of visitors to leave');
  if (lighthouseResults.lighthouseScores.seo < 50)
    impacts.push('Poor SEO means lower search engine rankings');
  if (lighthouseResults.lighthouseScores.accessibility < 50)
    impacts.push('Accessibility issues exclude potential customers');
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

module.exports = { processAuditJob };
