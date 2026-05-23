const axios = require('axios');
const puppeteer = require('puppeteer');
const cheerio = require('cheerio');

class WebsiteDiscovery {
  constructor() {
    this.serpApiKey = process.env.SERP_API_KEY;
    this.serpApiBase = 'https://serpapi.com/search';
    // Browser is kept for non-search tasks (e.g., extractBusinessInfo)
    this.browser = null;
  }

  async init() {
    // Browser only needed for extractBusinessInfo; lazy-init there if required
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }

  // Discover websites from Google via SerpAPI
  async discoverFromGoogle(keyword, location = '', limit = 20) {
    try {
      const query = location ? `${keyword} ${location}` : keyword;

      // Prefer SerpAPI when API key is available
      if (this.serpApiKey) {
        const response = await axios.get(this.serpApiBase, {
          params: {
            engine: 'google',
            q: query,
            num: Math.min(limit, 100), // SerpAPI max per page is 100
            api_key: this.serpApiKey
          },
          timeout: 15000
        });

        const organicResults = response.data.organic_results || [];

        const websites = organicResults.slice(0, limit).map((result) => ({
          url: result.link,
          businessName: result.title || '',
          description: result.snippet || '',
          source: 'google',
          keywords: [keyword, location].filter(Boolean)
        }));

        return websites;
      }

      // Fallback: scrape Bing search results to avoid hard dependency on SerpAPI
      console.warn('SERP_API_KEY not set - falling back to Bing scraping for discovery');
      const bingRes = await axios.get('https://www.bing.com/search', {
        params: { q: query },
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        timeout: 15000
      });

      const $ = cheerio.load(bingRes.data);
      const results = [];
      $('li.b_algo h2 a').each((_, el) => {
        const href = $(el).attr('href');
        const title = $(el).text().trim();
        if (href && this.isValidUrl(href)) {
          results.push({
            url: href,
            businessName: title || '',
            description: '',
            source: 'google',
            keywords: [keyword, location].filter(Boolean)
          });
        }
      });

      return results.slice(0, limit);
    } catch (error) {
      console.error('SerpAPI Google discovery error:', error.message);
      return [];
    }
  }

  // Discover from business directories using SerpAPI Google Maps engine
  async discoverFromDirectories(keyword, location = '', limit = 20) {
    try {
      if (!this.serpApiKey) {
        throw new Error('SERP_API_KEY environment variable is not set');
      }

      const query = location ? `${keyword} near ${location}` : keyword;

      const response = await axios.get(this.serpApiBase, {
        params: {
          engine: 'google_maps',
          q: query,
          api_key: this.serpApiKey
        },
        timeout: 15000
      });

      const localResults = response.data.local_results || [];

      // Google Maps results may include a website field directly
      const websites = localResults
        .slice(0, limit)
        .filter((r) => r.website)
        .map((result) => ({
          url: result.website,
          businessName: result.title || '',
          description: result.description || result.type || '',
          source: 'directory',
          keywords: [keyword, location].filter(Boolean)
        }));

      // If maps results are sparse, fall back to organic search
      if (websites.length < limit) {
        const organic = await this.discoverFromGoogle(keyword, location, limit - websites.length);
        const orgMapped = organic.map((w) => ({ ...w, source: 'directory' }));
        websites.push(...orgMapped);
      }

      return websites.slice(0, limit);
    } catch (error) {
      console.error('SerpAPI directory discovery error:', error.message);
      // Graceful fallback to organic search
      const fallback = await this.discoverFromGoogle(keyword, location, limit);
      return fallback.map((w) => ({ ...w, source: 'directory' }));
    }
  }

  // Process CSV upload (unchanged)
  async processFromCSV(csvData) {
    try {
      const lines = csvData.split('\n').filter((line) => line.trim());
      const websites = [];

      for (const line of lines) {
        const parts = line.split(',').map((p) => p.trim());
        if (parts.length > 0 && this.isValidUrl(parts[0])) {
          websites.push({
            url: parts[0],
            businessName: parts[1] || '',
            industry: parts[2] || '',
            location: parts[3] || '',
            source: 'csv'
          });
        }
      }

      return websites;
    } catch (error) {
      console.error('CSV processing error:', error);
      return [];
    }
  }

  isValidUrl(string) {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;
    }
  }

  // Extract business name from URL using Puppeteer (non-search task)
  async extractBusinessInfo(url) {
    try {
      if (!this.browser) {
        this.browser = await puppeteer.launch({
          headless: 'new',
          args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
      }

      const page = await this.browser.newPage();
      await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });

      const content = await page.content();
      const $ = cheerio.load(content);

      const businessName =
        $('meta[property="og:site_name"]').attr('content') ||
        $('title').text() ||
        $('h1').first().text() ||
        '';

      const industry =
        $('meta[name="keywords"]').attr('content') ||
        $('meta[name="description"]').attr('content') ||
        '';

      await page.close();

      return {
        businessName: businessName.trim(),
        industry: industry.trim()
      };
    } catch (error) {
      console.error('Business info extraction error:', error);
      return { businessName: '', industry: '' };
    }
  }
}

module.exports = WebsiteDiscovery;
