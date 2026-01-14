const express = require('express');
const router = express.Router();
const {
  getAllDetails,
  searchDetails,
  suggestDetail
} = require('../controllers/detailController');

// GET /details - List all details
router.get('/details', getAllDetails);

// GET /details/search - Search details
router.get('/details/search', searchDetails);

// POST /suggest-detail - Suggest detail based on context
router.post('/suggest-detail', suggestDetail);

module.exports = router;
