const puppeteer = require('puppeteer');
const cheerio = require('cheerio');

class UIAnalyzer {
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

  async analyzeUI(url) {
    try {
      const page = await this.browser.newPage();
      await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');
      
      await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
      
      // Take screenshot
      const screenshot = await page.screenshot({ encoding: 'base64' });
      
      // Get page content
      const content = await page.content();
      const $ = cheerio.load(content);
      
      // Analyze UI elements
      const uiIssues = [];
      
      // Check for outdated design patterns
      if ($('table').length > 3) {
        uiIssues.push({
          type: 'Table-Based Layout',
          severity: 'high',
          description: 'Website uses table-based layout which is outdated',
          location: 'Multiple tables detected'
        });
      }
      
      // Check for font usage
      const fontTags = $('font').length;
      if (fontTags > 0) {
        uiIssues.push({
          type: 'Deprecated Font Tags',
          severity: 'medium',
          description: 'Website uses deprecated <font> tags',
          location: `${fontTags} font tags found`
        });
      }
      
      // Check for inline styles
      const inlineStyles = $('[style]').length;
      if (inlineStyles > 20) {
        uiIssues.push({
          type: 'Excessive Inline Styles',
          severity: 'medium',
          description: 'Website has too many inline styles',
          location: `${inlineStyles} elements with inline styles`
        });
      }
      
      // Check for responsive design
      const viewportMeta = $('meta[name="viewport"]').attr('content');
      if (!viewportMeta) {
        uiIssues.push({
          type: 'Missing Viewport Meta Tag',
          severity: 'critical',
          description: 'No viewport meta tag found - website may not be mobile-friendly',
          location: '<head> section'
        });
      }
      
      // Check navigation
      const navLinks = $('nav a, .nav a, #nav a').length;
      if (navLinks === 0) {
        uiIssues.push({
          type: 'Poor Navigation',
          severity: 'high',
          description: 'No clear navigation structure found',
          location: 'Navigation area'
        });
      }
      
      // Check CTA buttons
      const buttons = $('button, .btn, [class*="button"], [class*="cta"]').length;
      if (buttons === 0) {
        uiIssues.push({
          type: 'Missing CTA Buttons',
          severity: 'high',
          description: 'No clear call-to-action buttons found',
          location: 'Page content'
        });
      }
      
      // Check for broken images
      const images = $('img').length;
      const imagesWithoutAlt = $('img:not([alt])').length;
      if (imagesWithoutAlt > 0) {
        uiIssues.push({
          type: 'Images Without Alt Text',
          severity: 'medium',
          description: `${imagesWithoutAlt} out of ${images} images missing alt text`,
          location: 'Multiple images'
        });
      }
      
      // Check heading structure
      const headings = $('h1, h2, h3, h4, h5, h6').length;
      const h1Count = $('h1').length;
      if (h1Count === 0) {
        uiIssues.push({
          type: 'Missing H1 Tag',
          severity: 'high',
          description: 'No H1 heading found on the page',
          location: 'Page content'
        });
      } else if (h1Count > 1) {
        uiIssues.push({
          type: 'Multiple H1 Tags',
          severity: 'medium',
          description: `Found ${h1Count} H1 tags - should have only one`,
          location: 'Page content'
        });
      }
      
      // Check for Flash
      if ($('embed, object[type*="flash"]').length > 0) {
        uiIssues.push({
          type: 'Deprecated Flash Content',
          severity: 'critical',
          description: 'Website contains Flash content which is obsolete',
          location: 'Embedded content'
        });
      }
      
      // Check for frames
      if ($('frame, iframe').length > 2) {
        uiIssues.push({
          type: 'Excessive Frames/IFrames',
          severity: 'medium',
          description: 'Website uses too many frames',
          location: 'Page structure'
        });
      }
      
      await page.close();
      
      return {
        screenshot: `data:image/png;base64,${screenshot}`,
        uiIssues,
        totalImages: images,
        totalHeadings: headings,
        hasNavigation: navLinks > 0,
        hasCTA: buttons > 0
      };
    } catch (error) {
      console.error('UI analysis error:', error);
      return {
        screenshot: null,
        uiIssues: [],
        totalImages: 0,
        totalHeadings: 0,
        hasNavigation: false,
        hasCTA: false
      };
    }
  }
}

module.exports = UIAnalyzer;
