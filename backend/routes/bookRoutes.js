const express = require('express');
const router = express.Router();
const {
  getAllBooks,
  getBook,
  createBook,
  updateBook,
  updateProgress,
  toggleFavorite,
  deleteBook,
  deleteMultipleBooks
} = require('../controllers/bookController');

// Routes for /api/books
router.route('/')
  .get(getAllBooks)
  .post(createBook)
  .delete(deleteMultipleBooks);

router.route('/:id')
  .get(getBook)
  .put(updateBook)
  .delete(deleteBook);

router.patch('/:id/progress', updateProgress);
router.patch('/:id/favorite', toggleFavorite);

module.exports = router;
