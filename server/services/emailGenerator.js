class EmailGenerator {
  generateOutreachEmail(audit, contact, website, customMessage = '') {
    const businessName = website.businessName || 'your business';
    const primaryEmail = contact.emails[0]?.address || '';
    const issues = this.summarizeIssues(audit);
    const score = audit.overallScore || 0;

    const subject = `Website Audit Report for ${businessName} - ${score}/100 Score`;

    const body = `
Hi${businessName !== 'your business' ? ` ${businessName}` : ''},

I hope this email finds you well. I recently analyzed your website (${website.url}) and wanted to share some important findings that could significantly impact your online presence.

📊 **Your Website Score: ${score}/100**

${issues}

${customMessage}

**Why This Matters:**
${audit.aiSummary?.impact || 'Poor website performance can lead to lost customers, lower search engine rankings, and reduced conversions.'}

**How I Can Help:**
As a web development professional, I specialize in:
- Performance optimization
- Modern, responsive design
- SEO improvements
- Accessibility enhancements
- Mobile optimization

I've attached a detailed audit report with specific recommendations for improving your website.

Would you be open to a quick call to discuss how we can improve your website's performance and user experience?

Best regards,
[Your Name]
Web Developer & UX Specialist

P.S. This audit is completely free with no obligation. I'm passionate about helping businesses succeed online.
    `.trim();

    return {
      subject,
      body,
      recipient: primaryEmail
    };
  }

  summarizeIssues(audit) {
    const issues = [];
    
    if (audit.lighthouseScores.performance < 50) {
      issues.push('⚠️ Your website has poor performance scores, which means slow loading times for visitors.');
    }
    
    if (audit.lighthouseScores.seo < 50) {
      issues.push('🔍 Your SEO score is low, making it difficult for customers to find you on search engines.');
    }
    
    if (audit.lighthouseScores.accessibility < 50) {
      issues.push('♿ Your website has accessibility issues that may prevent some users from accessing your content.');
    }
    
    if (audit.uiIssues.some(i => i.severity === 'critical')) {
      issues.push('🎨 Your website has critical UI/UX problems that could be driving away potential customers.');
    }
    
    if (audit.securityIssues.some(i => i.severity === 'critical')) {
      issues.push('🔒 Your website has security vulnerabilities that could put your business at risk.');
    }

    if (issues.length === 0) {
      issues.push('Your website has some room for improvement to reach its full potential.');
    }

    return issues.join('\n\n');
  }

  generateFollowUpEmail(website, daysSinceContact = 7) {
    return {
      subject: `Following up: Website improvements for ${website.businessName || 'your business'}`,
      body: `
Hi,

I wanted to follow up on the website audit I sent you ${daysSinceContact} days ago. Have you had a chance to review the report?

I noticed several opportunities to improve your website's performance and user experience that could help you:
- Attract more visitors
- Increase conversions
- Improve search engine rankings
- Provide a better mobile experience

If you're interested, I'd be happy to:
- Walk you through the findings
- Provide a quick estimate for improvements
- Answer any questions you might have

Let me know if you'd like to schedule a brief call.

Best regards,
[Your Name]
      `.trim()
    };
  }

  generateTemplate(templateType, data) {
    const templates = {
      'performance-focused': {
        subject: `Speed up your website - ${data.website.url}`,
        body: `
Hi,

Your website is losing customers due to slow loading times. I analyzed ${data.website.url} and found it takes ${data.metrics.lcp} seconds to load - that's ${data.metrics.lcp > 2.5 ? 'much slower than recommended' : 'slower than ideal'}.

Slow websites:
- Lose 40% of visitors after 3 seconds
- Rank lower on Google
- Have lower conversion rates

I can help optimize your website to load in under 2 seconds. Interested in learning more?

Best,
[Your Name]
        `.trim()
      },
      'seo-focused': {
        subject: `Get found on Google - ${data.website.url}`,
        body: `
Hi,

Your website is missing key SEO opportunities. After analyzing ${data.website.url}, I found several issues preventing you from ranking higher in search results.

Common problems I found:
- Missing meta tags
- Poor heading structure
- No sitemap
- Missing alt tags

I can help fix these issues and improve your search engine visibility. Would you like to discuss?

Best,
[Your Name]
        `.trim()
      },
      'mobile-focused': {
        subject: `Fix your mobile website - ${data.website.url}`,
        body: `
Hi,

Over 60% of web traffic comes from mobile devices, but your website isn't optimized for mobile users.

I analyzed ${data.website.url} and found:
- Poor mobile responsiveness
- Touch elements too close together
- Slow mobile loading times

This means you're losing potential customers who browse on their phones. I can help create a mobile-friendly version of your site.

Interested in learning more?

Best,
[Your Name]
        `.trim()
      }
    };

    return templates[templateType] || this.generateOutreachEmail(data.audit, data.contact, data.website);
  }
}

module.exports = EmailGenerator;
