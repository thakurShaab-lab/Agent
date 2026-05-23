const searchService = require('../services/searchService');

/**
 * GET /api/search/web?q=query&num=10
 * Performs a Google organic search via SerpAPI.
 */
exports.webSearch = async (req, res) => {
  try {
    const { q, num, location } = req.query;

    if (!q) {
      return res.status(400).json({ success: false, message: 'Query parameter "q" is required' });
    }

    const results = await searchService.googleSearch(q, {
      num: parseInt(num) || 10,
      location: location || undefined
    });

    res.json({
      success: true,
      query: q,
      count: results.length,
      results
    });
  } catch (error) {
    console.error('Web search error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/search/local?q=query
 * Performs a Google Maps local search via SerpAPI.
 */
exports.localSearch = async (req, res) => {
  try {
    const { q, ll } = req.query;

    if (!q) {
      return res.status(400).json({ success: false, message: 'Query parameter "q" is required' });
    }

    const results = await searchService.googleMapsSearch(q, { ll });

    res.json({
      success: true,
      query: q,
      count: results.length,
      results
    });
  } catch (error) {
    console.error('Local search error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/search/news?q=query
 * Performs a Google News search via SerpAPI.
 */
exports.newsSearch = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({ success: false, message: 'Query parameter "q" is required' });
    }

    const results = await searchService.googleNewsSearch(q);

    res.json({
      success: true,
      query: q,
      count: results.length,
      results
    });
  } catch (error) {
    console.error('News search error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};
