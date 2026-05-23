const cron = require('node-cron');
const Website = require('../models/Website');
const { auditQueue, discoveryQueue } = require('./auditQueue');

// Schedule daily website discovery
cron.schedule('0 9 * * *', async () => {
  console.log('Running daily website discovery...');
  
  try {
    // Find users with active discovery settings
    // For now, this is a placeholder - in production, you'd query user settings
    const keywords = ['restaurants', 'lawyers', 'real estate', 'dentists'];
    const locations = ['Delhi', 'Mumbai', 'Bangalore', 'New York'];
    
    for (const keyword of keywords) {
      for (const location of locations) {
        await discoveryQueue.add('discover', {
          keyword,
          location,
          source: 'google'
        });
      }
    }
    
    console.log('Daily discovery jobs queued');
  } catch (error) {
    console.error('Daily discovery error:', error);
  }
});

// Schedule automatic audits for pending websites
cron.schedule('0 */4 * * *', async () => {
  console.log('Running automatic audits for pending websites...');
  
  try {
    const pendingWebsites = await Website.find({ status: 'pending' }).limit(10);
    
    for (const website of pendingWebsites) {
      await auditQueue.add('audit', {
        websiteId: website._id
      });
    }
    
    console.log(`Queued ${pendingWebsites.length} audit jobs`);
  } catch (error) {
    console.error('Auto audit error:', error);
  }
});

// Schedule re-audits every 30 days
cron.schedule('0 10 * * 0', async () => {
  console.log('Running weekly re-audit check...');
  
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const oldAudits = await Website.find({
      status: 'completed',
      lastAuditedAt: { $lt: thirtyDaysAgo }
    }).limit(20);
    
    for (const website of oldAudits) {
      await auditQueue.add('audit', {
        websiteId: website._id,
        isReAudit: true
      });
    }
    
    console.log(`Queued ${oldAudits.length} re-audit jobs`);
  } catch (error) {
    console.error('Re-audit error:', error);
  }
});

// Schedule email follow-ups
cron.schedule('0 11 * * *', async () => {
  console.log('Running email follow-up check...');
  
  try {
    const Email = require('../models/Email');
    const { emailQueue } = require('./auditQueue');
    
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const sentEmails = await Email.find({
      status: 'sent',
      sentAt: { $lt: sevenDaysAgo }
    }).limit(10);
    
    for (const email of sentEmails) {
      await emailQueue.add('follow-up', {
        websiteId: email.websiteId,
        daysSinceContact: 7
      });
    }
    
    console.log(`Queued ${sentEmails.length} follow-up email jobs`);
  } catch (error) {
    console.error('Follow-up email error:', error);
  }
});

console.log('Scheduled jobs initialized');
