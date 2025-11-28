const express = require('express');
const router = express.Router();
const {
  getStats,
  getAchievements,
  getTopAuthors,
  getReadingProgress,
  getCurrentlyReading
} = require('../controllers/statsController');

// Routes for /api/stats
router.get('/', getStats);
router.get('/achievements', getAchievements);
router.get('/top-authors', getTopAuthors);
router.get('/reading-progress', getReadingProgress);
router.get('/currently-reading', getCurrentlyReading);

module.exports = router;
