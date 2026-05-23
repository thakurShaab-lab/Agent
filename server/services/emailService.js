const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

class EmailService {
  constructor() {
    this.transporter = null;
    this.init();
  }

  init() {
    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: process.env.EMAIL_PORT || 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    });
  }

  async sendEmail({ to, subject, body, attachments = [] }) {
    try {
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to,
        subject,
        html: body.replace(/\n/g, '<br>'),
        attachments
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log('Email sent:', info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error('Email sending error:', error);
      return { success: false, error: error.message };
    }
  }

  async sendAuditReport(website, audit, contact, reportPath) {
    try {
      const EmailGenerator = require('./emailGenerator');
      const emailGenerator = new EmailGenerator();
      
      const { subject, body, recipient } = emailGenerator.generateOutreachEmail(audit, contact, website);

      if (!recipient) {
        return { success: false, error: 'No email address found' };
      }

      const attachments = [];
      
      if (reportPath && fs.existsSync(reportPath)) {
        attachments.push({
          filename: `audit-report-${website.businessName || 'report'}.pdf`,
          path: reportPath
        });
      }

      return await this.sendEmail({
        to: recipient,
        subject,
        body,
        attachments
      });
    } catch (error) {
      console.error('Send audit report error:', error);
      return { success: false, error: error.message };
    }
  }

  async sendBulkEmails(emails) {
    const results = [];
    
    for (const emailData of emails) {
      const result = await this.sendEmail(emailData);
      results.push({
        ...emailData,
        ...result
      });
      
      // Add delay between emails to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    return results;
  }

  async testConnection() {
    try {
      await this.transporter.verify();
      return { success: true, message: 'Email server connection successful' };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

module.exports = EmailService;
