const Book = require('../models/Book');

// @desc    Get library statistics
// @route   GET /api/stats
exports.getStats = async (req, res) => {
  try {
    const totalBooks = await Book.countDocuments();
    const readBooks = await Book.countDocuments({ status: 'read' });
    const readingBooks = await Book.countDocuments({ status: 'reading' });
    const unreadBooks = await Book.countDocuments({ status: 'unread' });
    const favorites = await Book.countDocuments({ isFavorite: true });
    
    // Get total pages and pages read
    const books = await Book.find({ pages: { $exists: true, $ne: null } });
    const totalPages = books.reduce((sum, book) => sum + (book.pages || 0), 0);
    const pagesRead = books.reduce((sum, book) => {
      if (book.pages && book.progress) {
        return sum + Math.round((book.progress / 100) * book.pages);
      }
      return sum;
    }, 0);
    
    // Get category counts
    const categoryStats = await Book.aggregate([
      { $match: { category: { $ne: '' } } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    res.status(200).json({
      success: true,
      data: {
        totalBooks,
        readBooks,
        readingBooks,
        unreadBooks,
        favorites,
        totalPages,
        pagesRead,
        categoryStats
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics',
      error: error.message
    });
  }
};

// @desc    Get achievements data
// @route   GET /api/stats/achievements
exports.getAchievements = async (req, res) => {
  try {
    const totalBooks = await Book.countDocuments();
    const readBooks = await Book.countDocuments({ status: 'read' });
    
    // Get unique categories
    const uniqueCategories = await Book.distinct('category', { category: { $ne: '' } });
    const categoriesCount = uniqueCategories.length;
    
    // Get total pages read
    const books = await Book.find({ pages: { $exists: true, $ne: null } });
    const pagesRead = books.reduce((sum, book) => {
      if (book.pages && book.progress) {
        return sum + Math.round((book.progress / 100) * book.pages);
      }
      return sum;
    }, 0);
    
    // Calculate streaks (books read in consecutive months)
    const readBooksWithDate = await Book.find({ status: 'read' }).select('updatedAt');
    let currentStreak = 0;
    if (readBooksWithDate.length > 0) {
      // Simple streak calculation based on recent reads
      const now = new Date();
      const thirtyDaysAgo = new Date(now.setDate(now.getDate() - 30));
      const recentReads = readBooksWithDate.filter(b => b.updatedAt >= thirtyDaysAgo);
      currentStreak = Math.min(recentReads.length, 30);
    }
    
    // Define achievements
    const achievements = [
      {
        id: 'first-book',
        name: 'First Book',
        description: 'Add your first book to the library',
        icon: 'fa-book',
        progress: Math.min(totalBooks, 1),
        target: 1,
        unlocked: totalBooks >= 1
      },
      {
        id: 'bookworm',
        name: 'Bookworm',
        description: 'Read 5 books',
        icon: 'fa-book-open-reader',
        progress: Math.min(readBooks, 5),
        target: 5,
        unlocked: readBooks >= 5
      },
      {
        id: 'library-builder',
        name: 'Library Builder',
        description: 'Add 10 books to your library',
        icon: 'fa-building-columns',
        progress: Math.min(totalBooks, 10),
        target: 10,
        unlocked: totalBooks >= 10
      },
      {
        id: 'genre-explorer',
        name: 'Genre Explorer',
        description: 'Read books from 3 different categories',
        icon: 'fa-compass',
        progress: Math.min(categoriesCount, 3),
        target: 3,
        unlocked: categoriesCount >= 3
      },
      {
        id: 'century-reader',
        name: 'Century Reader',
        description: 'Read 100 pages',
        icon: 'fa-scroll',
        progress: Math.min(pagesRead, 100),
        target: 100,
        unlocked: pagesRead >= 100
      },
      {
        id: 'dedicated-reader',
        name: 'Dedicated Reader',
        description: 'Maintain a 7-day reading streak',
        icon: 'fa-fire',
        progress: Math.min(currentStreak, 7),
        target: 7,
        unlocked: currentStreak >= 7
      },
      {
        id: 'bibliophile',
        name: 'Bibliophile',
        description: 'Read 25 books',
        icon: 'fa-crown',
        progress: Math.min(readBooks, 25),
        target: 25,
        unlocked: readBooks >= 25
      },
      {
        id: 'master-collector',
        name: 'Master Collector',
        description: 'Add 50 books to your library',
        icon: 'fa-trophy',
        progress: Math.min(totalBooks, 50),
        target: 50,
        unlocked: totalBooks >= 50
      }
    ];
    
    const unlockedCount = achievements.filter(a => a.unlocked).length;
    
    res.status(200).json({
      success: true,
      data: {
        achievements,
        unlockedCount,
        totalAchievements: achievements.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching achievements',
      error: error.message
    });
  }
};

// @desc    Get top authors
// @route   GET /api/stats/top-authors
exports.getTopAuthors = async (req, res) => {
  try {
    const { limit = 5 } = req.query;
    
    const topAuthors = await Book.aggregate([
      { $group: { 
        _id: '$author', 
        bookCount: { $sum: 1 },
        readCount: { $sum: { $cond: [{ $eq: ['$status', 'read'] }, 1, 0] } }
      }},
      { $sort: { bookCount: -1 } },
      { $limit: parseInt(limit) },
      { $project: {
        author: '$_id',
        bookCount: 1,
        readCount: 1,
        _id: 0
      }}
    ]);
    
    res.status(200).json({
      success: true,
      data: topAuthors
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching top authors',
      error: error.message
    });
  }
};

// @desc    Get reading progress over time
// @route   GET /api/stats/reading-progress
exports.getReadingProgress = async (req, res) => {
  try {
    const { period = 'month' } = req.query;
    
    let dateFormat;
    let groupBy;
    
    switch (period) {
      case 'week':
        dateFormat = '%Y-%U'; // Year-Week
        break;
      case 'month':
        dateFormat = '%Y-%m'; // Year-Month
        break;
      case 'year':
        dateFormat = '%Y'; // Year
        break;
      default:
        dateFormat = '%Y-%m';
    }
    
    const readingProgress = await Book.aggregate([
      { $match: { status: 'read' } },
      { $group: {
        _id: { $dateToString: { format: dateFormat, date: '$updatedAt' } },
        booksRead: { $sum: 1 },
        pagesRead: { $sum: '$pages' }
      }},
      { $sort: { _id: 1 } },
      { $limit: 12 }
    ]);
    
    res.status(200).json({
      success: true,
      data: readingProgress
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching reading progress',
      error: error.message
    });
  }
};

// @desc    Get currently reading books
// @route   GET /api/stats/currently-reading
exports.getCurrentlyReading = async (req, res) => {
  try {
    const currentlyReading = await Book.find({ status: 'reading' })
      .sort({ updatedAt: -1 })
      .limit(5);
    
    res.status(200).json({
      success: true,
      count: currentlyReading.length,
      data: currentlyReading
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching currently reading books',
      error: error.message
    });
  }
};
