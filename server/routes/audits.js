const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const {
  getAudits,
  getAudit,
  getAuditStats
} = require('../controllers/auditController');

router.get('/', auth, getAudits);
router.get('/stats', auth, getAuditStats);
router.get('/:id', auth, getAudit);

module.exports = router;
