const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const {
  discoverWebsites,
  addWebsite,
  getWebsites,
  getWebsite,
  runAudit,
  bulkAudit,
  deleteWebsite
} = require('../controllers/websiteController');

router.post('/discover', auth, discoverWebsites);
router.post('/bulk-audit', auth, bulkAudit);
router.post('/', auth, addWebsite);
router.get('/', auth, getWebsites);
router.get('/:id', auth, getWebsite);
router.post('/:id/audit', auth, runAudit);
router.delete('/:id', auth, deleteWebsite);

module.exports = router;
