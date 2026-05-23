const { emailQueue } = require('./auditQueue');
const Email = require('../models/Email');
const EmailService = require('../services/emailService');
const Audit = require('../models/Audit');
const Contact = require('../models/Contact');
const Website = require('../models/Website');
const EmailGenerator = require('../services/emailGenerator');

const emailService = new EmailService();
const emailGenerator = new EmailGenerator();

async function processEmailJob(job) {
  const { websiteId, customMessage } = job.data;

  try {
    const website = await Website.findById(websiteId);
    if (!website) throw new Error('Website not found');

    const audit = await Audit.findOne({ websiteId });
    const contact = await Contact.findOne({ websiteId });

    if (!contact || contact.emails.length === 0) {
      throw new Error('No email address found');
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
      userId: website.userId,
      status: 'pending'
    });
    await emailRecord.save();

    // Send email
    const result = await emailService.sendAuditReport(website, audit, contact);

    if (result.success) {
      emailRecord.status = 'sent';
      emailRecord.sentAt = Date.now();
      await emailRecord.save();
      console.log(`Email job ${job.id} completed`);
      return { success: true, emailId: emailRecord._id };
    } else {
      emailRecord.status = 'failed';
      emailRecord.errorMessage = result.error;
      await emailRecord.save();
      throw new Error(result.error);
    }
  } catch (error) {
    console.error(`Email job ${job.id} failed:`, error.message);
    throw error;
  }
}

// Listen for jobs on the email queue
emailQueue.on('job', (job) => {
  processEmailJob(job).catch((err) =>
    console.error('Unhandled email job error:', err.message)
  );
});

module.exports = { processEmailJob };
