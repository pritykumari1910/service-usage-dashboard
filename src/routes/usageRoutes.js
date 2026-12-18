const express = require('express');
const {
  getUsage,
  getServices,
  getSummary,
} = require('../controllers/usageController');

const router = express.Router();

router.get('/usage/summary', getSummary);
router.get('/usage', getUsage);
router.get('/services', getServices);

module.exports = router;
