const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const {
  getContacts,
  getContact,
  getLeads
} = require('../controllers/contactController');

router.get('/', auth, getContacts);
router.get('/leads', auth, getLeads);
router.get('/:id', auth, getContact);

module.exports = router;
