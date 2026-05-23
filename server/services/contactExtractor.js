const puppeteer = require('puppeteer');
const cheerio = require('cheerio');
const validator = require('validator');

class ContactExtractor {
  constructor() {
    this.browser = null;
  }

  async init() {
    this.browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
    }
  }

  async extractContacts(url) {
    try {
      const page = await this.browser.newPage();
      await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');
      
      // Visit main pages to extract contacts
      const pagesToVisit = [
        url,
        `${url}/contact`,
        `${url}/about`,
        `${url}/contact-us`
      ];

      const contacts = {
        emails: [],
        phones: [],
        socialLinks: [],
        contactPageUrl: '',
        contactFormUrl: ''
      };

      for (const pageUrl of pagesToVisit) {
        try {
          await page.goto(pageUrl, { waitUntil: 'networkidle2', timeout: 15000 });
          const content = await page.content();
          const $ = cheerio.load(content);

          // Extract emails
          const pageEmails = this.extractEmails(content, pageUrl);
          contacts.emails.push(...pageEmails);

          // Extract phone numbers
          const pagePhones = this.extractPhones(content);
          contacts.phones.push(...pagePhones);

          // Extract social links
          const pageSocial = this.extractSocialLinks($, url);
          contacts.socialLinks.push(...pageSocial);

          // Check for contact form
          if ($('form').length > 0) {
            contacts.contactFormUrl = pageUrl;
          }

          // If this is a contact page, save it
          if (pageUrl.includes('contact')) {
            contacts.contactPageUrl = pageUrl;
          }
        } catch (error) {
          // Page might not exist, continue
          continue;
        }
      }

      await page.close();

      // Deduplicate and clean
      contacts.emails = this.deduplicate(contacts.emails);
      contacts.phones = this.deduplicate(contacts.phones);
      contacts.socialLinks = this.deduplicate(contacts.socialLinks);

      return contacts;
    } catch (error) {
      console.error('Contact extraction error:', error);
      return {
        emails: [],
        phones: [],
        socialLinks: [],
        contactPageUrl: '',
        contactFormUrl: ''
      };
    }
  }

  extractEmails(html, sourceUrl) {
    const emails = [];
    
    // Email regex patterns
    const emailPatterns = [
      /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
      /[a-zA-Z0-9._%+-]+\s*\[at\]\s*[a-zA-Z0-9.-]+\s*\[dot\]\s*[a-zA-Z]{2,}/gi,
      /[a-zA-Z0-9._%+-]+\s*\(at\)\s*[a-zA-Z0-9.-]+\s*\(dot\)\s*[a-zA-Z]{2,}/gi
    ];

    for (const pattern of emailPatterns) {
      const matches = html.match(pattern);
      if (matches) {
        for (const match of matches) {
          // Clean obfuscated emails
          let cleanEmail = match
            .replace(/\[at\]/gi, '@')
            .replace(/\(at\)/gi, '@')
            .replace(/\[dot\]/gi, '.')
            .replace(/\(dot\)/gi, '.')
            .replace(/\s+/g, '');

          if (validator.isEmail(cleanEmail)) {
            // Determine email type
            let type = 'general';
            if (cleanEmail.includes('support')) type = 'support';
            else if (cleanEmail.includes('sales')) type = 'sales';
            else if (cleanEmail.includes('contact')) type = 'contact';
            else if (cleanEmail.includes('info')) type = 'general';

            emails.push({
              address: cleanEmail,
              type,
              isValid: true,
              source: sourceUrl
            });
          }
        }
      }
    }

    return emails;
  }

  extractPhones(html) {
    const phones = [];
    
    // Phone regex patterns
    const phonePatterns = [
      /\+?1?[-.\s]?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g,
      /\+?\d{1,3}[-.\s]?\d{3}[-.\s]?\d{3}[-.\s]?\d{4}/g
    ];

    for (const pattern of phonePatterns) {
      const matches = html.match(pattern);
      if (matches) {
        for (const match of matches) {
          const cleanPhone = match.replace(/[^+\d]/g, '');
          if (cleanPhone.length >= 10) {
            phones.push({
              number: cleanPhone,
              type: cleanPhone.startsWith('+') ? 'landline' : 'mobile'
            });
          }
        }
      }
    }

    return phones;
  }

  extractSocialLinks($, baseUrl) {
    const socialLinks = [];
    const platforms = {
      facebook: /facebook\.com/i,
      twitter: /twitter\.com/i,
      linkedin: /linkedin\.com/i,
      instagram: /instagram\.com/i,
      youtube: /youtube\.com/i
    };

    $('a').each((_, element) => {
      const href = $(element).attr('href');
      if (!href) return;

      for (const [platform, pattern] of Object.entries(platforms)) {
        if (pattern.test(href)) {
          socialLinks.push({
            platform,
            url: href
          });
        }
      }
    });

    return socialLinks;
  }

  deduplicate(array) {
    const seen = new Set();
    return array.filter(item => {
      const key = JSON.stringify(item);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }
}

module.exports = ContactExtractor;
