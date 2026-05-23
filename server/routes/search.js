const express = require('express');
const router = express.Router();
const { webSearch, localSearch, newsSearch } = require('../controllers/searchController');
const {auth} = require('../middleware/auth');

// All search routes require authentication
router.get('/web', auth, webSearch);
router.get('/local', auth, localSearch);
router.get('/news', auth, newsSearch);

module.exports = router;
