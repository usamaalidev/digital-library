const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Book title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  author: {
    type: String,
    required: [true, 'Author name is required'],
    trim: true,
    maxlength: [100, 'Author name cannot exceed 100 characters']
  },
  isbn: {
    type: String,
    trim: true,
    default: ''
  },
  year: {
    type: Number,
    min: [1000, 'Year must be valid'],
    max: [new Date().getFullYear() + 1, 'Year cannot be in the future']
  },
  category: {
    type: String,
    trim: true,
    enum: {
      values: ['', 'Fiction', 'Non-Fiction', 'Science Fiction', 'Mystery', 'Biography', 'History', 'Romance', 'Self-Help', 'Fantasy', 'Horror'],
      message: '{VALUE} is not a valid category'
    },
    default: ''
  },
  pages: {
    type: Number,
    min: [1, 'Pages must be at least 1'],
    default: null
  },
  description: {
    type: String,
    trim: true,
    maxlength: [2000, 'Description cannot exceed 2000 characters'],
    default: ''
  },
  publisher: {
    type: String,
    trim: true,
    maxlength: [100, 'Publisher name cannot exceed 100 characters'],
    default: ''
  },
  language: {
    type: String,
    trim: true,
    default: 'English'
  },
  format: {
    type: String,
    enum: ['Hardcover', 'Paperback', 'E-book', 'Audiobook'],
    default: 'Hardcover'
  },
  status: {
    type: String,
    enum: ['unread', 'reading', 'read'],
    default: 'unread'
  },
  progress: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  isFavorite: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for search functionality
bookSchema.index({ title: 'text', author: 'text', category: 'text' });

// Virtual for calculating pages read
bookSchema.virtual('pagesRead').get(function() {
  if (this.pages && this.progress) {
    return Math.round((this.progress / 100) * this.pages);
  }
  return 0;
});

// Ensure virtuals are included in JSON output
bookSchema.set('toJSON', { virtuals: true });
bookSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Book', bookSchema);
