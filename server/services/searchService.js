const axios = require('axios');

/**
 * SerpAPI Search Service
 * Wraps the SerpAPI REST endpoint for Google organic and Google Maps searches.
 * Set SERP_API_KEY in your .env file.
 */
class SearchService {
  constructor() {
    this.apiKey = process.env.SERP_API_KEY;
    this.baseUrl = 'https://serpapi.com/search';
  }

  /**
   * Run a Google organic search.
   * @param {string} query - Search query
   * @param {object} options - Optional params: num, hl, gl, location
   * @returns {Array} organic_results array
   */
  async googleSearch(query, options = {}) {
    this._checkKey();
    const response = await axios.get(this.baseUrl, {
      params: {
        engine: 'google',
        q: query,
        num: options.num || 10,
        hl: options.hl || 'en',
        gl: options.gl || 'us',
        location: options.location || undefined,
        api_key: this.apiKey
      },
      timeout: 15000
    });
    return response.data.organic_results || [];
  }

  /**
   * Run a Google Maps local search.
   * @param {string} query - Search query
   * @param {object} options - Optional params: ll (lat/lng string)
   * @returns {Array} local_results array
   */
  async googleMapsSearch(query, options = {}) {
    this._checkKey();
    const response = await axios.get(this.baseUrl, {
      params: {
        engine: 'google_maps',
        q: query,
        ll: options.ll || undefined,
        api_key: this.apiKey
      },
      timeout: 15000
    });
    return response.data.local_results || [];
  }

  /**
   * Search news results via Google News engine.
   * @param {string} query
   * @returns {Array} news_results array
   */
  async googleNewsSearch(query) {
    this._checkKey();
    const response = await axios.get(this.baseUrl, {
      params: {
        engine: 'google_news',
        q: query,
        api_key: this.apiKey
      },
      timeout: 15000
    });
    return response.data.news_results || [];
  }

  _checkKey() {
    if (!this.apiKey) {
      throw new Error('SERP_API_KEY is not set in environment variables');
    }
  }
}

module.exports = new SearchService();
