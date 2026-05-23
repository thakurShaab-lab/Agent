const lighthouse = require('lighthouse');
const chromeLauncher = require('chrome-launcher');

class LighthouseAudit {
  async runAudit(url) {
    try {
      const chrome = await chromeLauncher.launch({
        chromeFlags: ['--headless', '--no-sandbox', '--disable-gpu']
      });

      const options = {
        logLevel: 'info',
        output: 'json',
        onlyCategories: [
          'performance',
          'accessibility',
          'best-practices',
          'seo'
        ],
        port: chrome.port
      };

      const runnerResult = await lighthouse(url, options);

      await chrome.kill();

      const report = runnerResult.report;
      const categories = runnerResult.lhr.categories;

      return {
        lighthouseScores: {
          performance: Math.round(categories.performance.score * 100),
          accessibility: Math.round(categories.accessibility.score * 100),
          bestPractices: Math.round(categories['best-practices'].score * 100),
          seo: Math.round(categories.seo.score * 100)
        },
        performanceMetrics: this.extractMetrics(runnerResult.lhr.audits),
        issues: this.extractIssues(runnerResult.lhr.audits),
        overallScore: Math.round(
          (categories.performance.score + 
           categories.accessibility.score + 
           categories['best-practices'].score + 
           categories.seo.score) / 4 * 100
        )
      };
    } catch (error) {
      console.error('Lighthouse audit error:', error);
      throw error;
    }
  }

  extractMetrics(audits) {
    return {
      lcp: audits['largest-contentful-paint']?.numericValue || 0,
      fcp: audits['first-contentful-paint']?.numericValue || 0,
      cls: audits['cumulative-layout-shift']?.numericValue || 0,
      tti: audits['interactive']?.numericValue || 0,
      speedIndex: audits['speed-index']?.numericValue || 0
    };
  }

  extractIssues(audits) {
    const issues = {
      uiIssues: [],
      seoIssues: [],
      accessibilityIssues: [],
      mobileIssues: [],
      securityIssues: []
    };

    // Extract SEO issues
    if (audits['meta-description']?.score < 100) {
      issues.seoIssues.push({
        type: 'Missing Meta Description',
        severity: 'high',
        description: 'Meta description is missing or too short'
      });
    }

    if (audits['http-status-code']?.details?.items?.[0]?.statusCode !== 200) {
      issues.seoIssues.push({
        type: 'HTTP Status Error',
        severity: 'critical',
        description: 'Page returns non-200 status code'
      });
    }

    // Extract accessibility issues
    if (audits['aria-valid-attr-value']?.score < 100) {
      issues.accessibilityIssues.push({
        type: 'Invalid ARIA Attributes',
        severity: 'medium',
        description: 'Some ARIA attributes have invalid values'
      });
    }

    if (audits['color-contrast']?.score < 100) {
      issues.accessibilityIssues.push({
        type: 'Poor Color Contrast',
        severity: 'high',
        description: 'Text has insufficient color contrast'
      });
    }

    // Extract performance/UI issues
    if (audits['render-blocking-resources']?.score < 100) {
      issues.uiIssues.push({
        type: 'Render-Blocking Resources',
        severity: 'medium',
        description: 'Some resources block page rendering'
      });
    }

    if (audits['unused-css-rules']?.score < 100) {
      issues.uiIssues.push({
        type: 'Unused CSS',
        severity: 'low',
        description: 'Page contains unused CSS rules'
      });
    }

    // Security issues
    if (audits['is-on-https']?.score < 100) {
      issues.securityIssues.push({
        type: 'Not Using HTTPS',
        severity: 'critical',
        description: 'Website is not using HTTPS'
      });
    }

    return issues;
  }
}

module.exports = LighthouseAudit;
