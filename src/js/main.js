// Book Class
class Book {
  constructor(
    id,
    title,
    author,
    isbn = '',
    year = '',
    category = '',
    pages = '',
    description = '',
    publisher = '',
    language = 'English',
    format = 'Hardcover',
    status = 'unread',
    rating = 0,
    isFavorite = false,
    progress = 0
  ) {
    this.id = id;
    this.title = title;
    this.author = author;
    this.isbn = isbn;
    this.year = year;
    this.category = category;
    this.pages = pages;
    this.description = description;
    this.publisher = publisher;
    this.language = language;
    this.format = format;
    this.status = status; // 'unread', 'reading', 'read'
    this.rating = rating;
    this.isFavorite = isFavorite;
    this.progress = progress; // 0-100
    this.dateAdded = new Date().toISOString();
  }

  toggleFavorite() {
    this.isFavorite = !this.isFavorite;
  }

  setStatus(status) {
    this.status = status;
  }

  setRating(rating) {
    this.rating = Math.max(0, Math.min(5, rating));
  }

  setProgress(progress) {
    this.progress = Math.max(0, Math.min(100, progress));
  }
}

// Library Manager Class
class LibraryManager {
  constructor() {
    this.books = [];
    this.loadFromStorage();
  }

  loadFromStorage() {
    const stored = localStorage.getItem('libraryBooks');
    if (stored) {
      const data = JSON.parse(stored);
      this.books = data.map(
        (b) =>
          new Book(
            b.id,
            b.title,
            b.author,
            b.isbn,
            b.year,
            b.category,
            b.pages,
            b.description,
            b.publisher,
            b.language,
            b.format,
            b.status,
            b.rating,
            b.isFavorite,
            b.progress
          )
      );
    }
  }

  saveToStorage() {
    localStorage.setItem('libraryBooks', JSON.stringify(this.books));
  }

  addBook(bookData) {
    const id = Date.now().toString();
    const book = new Book(
      id,
      bookData.title,
      bookData.author,
      bookData.isbn,
      bookData.year,
      bookData.category,
      bookData.pages,
      bookData.description,
      bookData.publisher,
      bookData.language,
      bookData.format
    );
    this.books.push(book);
    this.saveToStorage();
    return book;
  }

  deleteBook(id) {
    this.books = this.books.filter((book) => book.id !== id);
    this.saveToStorage();
  }

  getBook(id) {
    return this.books.find((book) => book.id === id);
  }

  getAllBooks() {
    return this.books;
  }

  toggleFavorite(id) {
    const book = this.getBook(id);
    if (book) {
      book.toggleFavorite();
      this.saveToStorage();
    }
  }

  updateBookStatus(id, status) {
    const book = this.getBook(id);
    if (book) {
      book.setStatus(status);
      this.saveToStorage();
    }
  }

  getStatistics() {
    return {
      total: this.books.length,
      read: this.books.filter((b) => b.status === 'read').length,
      reading: this.books.filter((b) => b.status === 'reading').length,
      favorites: this.books.filter((b) => b.isFavorite).length,
    };
  }

  getTopAuthors(limit = 5) {
    const authorCounts = {};
    this.books.forEach((book) => {
      authorCounts[book.author] = (authorCounts[book.author] || 0) + 1;
    });

    return Object.entries(authorCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([author, count]) => ({ author, count }));
  }

  getCurrentlyReading() {
    return this.books.find((b) => b.status === 'reading');
  }

  getAchievements() {
    const stats = this.getStatistics();
    const categories = new Set(this.books.map(b => b.category).filter(c => c));
    const nonFictionBooks = this.books.filter(b => b.category === 'Non-Fiction' && b.status === 'read');
    
    return {
      bookWorm: { unlocked: stats.read >= 50, progress: stats.read, target: 50 },
      speedReader: { unlocked: stats.read >= 5, progress: stats.read, target: 5 },
      streakMaster: { unlocked: stats.total >= 30, progress: stats.total, target: 30 },
      scholar: { unlocked: nonFictionBooks.length >= 10, progress: nonFictionBooks.length, target: 10 },
      centuryClub: { unlocked: stats.read >= 100, progress: stats.read, target: 100 },
      genreExplorer: { unlocked: categories.size >= 10, progress: categories.size, target: 10 },
    };
  }

  searchBooks(query) {
    const lowerQuery = query.toLowerCase();
    return this.books.filter(
      (book) =>
        book.title.toLowerCase().includes(lowerQuery) ||
        book.author.toLowerCase().includes(lowerQuery) ||
        book.category.toLowerCase().includes(lowerQuery)
    );
  }

  filterByCategories(categories) {
    if (categories.length === 0) return this.books;
    return this.books.filter((book) => categories.includes(book.category));
  }
}

// UI Controller Class
class UIController {
  constructor(libraryManager) {
    this.library = libraryManager;
    this.currentView = 'all'; // 'all', 'favorites', 'reading'
    this.selectedCategories = [];
    this.currentSort = 'date'; // 'title', 'author', 'year', 'rating', 'date'
    this.viewMode = 'grid'; // 'grid', 'list'
    this.init();
  }

  init() {
    this.initDarkMode();
    this.initMobileSidebar();
    this.initModal();
    this.initSortFilter();
    this.initViewToggle();
    this.setupEventListeners();
    this.render();
  }

  // Dark Mode
  initDarkMode() {
    const darkModeToggle = document.getElementById('theme-toggle');
    const html = document.documentElement;
    const moonIcon = document.getElementById('theme-icon-moon');
    const sunIcon = document.getElementById('theme-icon-sun');
    
    // Load preference from localStorage
    const savedTheme = localStorage.getItem('theme');
    const isDark = savedTheme === 'dark' || 
                   (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches);
    
    // Apply initial theme
    if (isDark) {
      html.classList.add('dark');
      html.classList.remove('light');
      if (moonIcon) moonIcon.classList.add('hidden');
      if (sunIcon) sunIcon.classList.remove('hidden');
    } else {
      html.classList.add('light');
      html.classList.remove('dark');
      if (moonIcon) moonIcon.classList.remove('hidden');
      if (sunIcon) sunIcon.classList.add('hidden');
    }
    
    if (darkModeToggle) {
      darkModeToggle.addEventListener('click', () => {
        const isDarkNow = html.classList.contains('dark');
        
        if (isDarkNow) {
          // Switch to light
          html.classList.remove('dark');
          html.classList.add('light');
          localStorage.setItem('theme', 'light');
          if (moonIcon) moonIcon.classList.remove('hidden');
          if (sunIcon) sunIcon.classList.add('hidden');
        } else {
          // Switch to dark
          html.classList.remove('light');
          html.classList.add('dark');
          localStorage.setItem('theme', 'dark');
          if (moonIcon) moonIcon.classList.add('hidden');
          if (sunIcon) sunIcon.classList.remove('hidden');
        }
      });
    }
  }

  // Mobile Sidebar
  initMobileSidebar() {
    const sidebar = document.getElementById('sidebar');
    const mobileOverlay = document.getElementById('mobile-overlay');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');

    // Expose toggle function globally for onclick handlers
    window.toggleMobileMenu = () => {
      if (sidebar) {
        sidebar.classList.toggle('-translate-x-full');
        if (mobileOverlay) mobileOverlay.classList.toggle('hidden');
      }
    };

    if (mobileMenuBtn) {
      mobileMenuBtn.addEventListener('click', window.toggleMobileMenu);
    }
  }

  // Modal for Add Book
  initModal() {
    const addBookBtn = document.getElementById('add-book-btn');
    const modal = document.getElementById('add-book-modal');

    // Expose modal functions globally for onclick handlers
    window.openAddBookModal = () => {
      if (modal) {
        modal.classList.remove('hidden');
        // Reset form for new book
        const form = document.getElementById('add-book-form');
        if (form && !form.dataset.editingBookId) {
          form.reset();
          document.getElementById('modal-title').textContent = 'Add New Book';
          document.getElementById('submit-btn-text').textContent = 'Add Book';
        }
      }
    };

    window.closeAddBookModal = () => {
      if (modal) {
        modal.classList.add('hidden');
        // Reset form when closing
        const form = document.getElementById('add-book-form');
        if (form) {
          delete form.dataset.editingBookId;
          form.reset();
          document.getElementById('modal-title').textContent = 'Add New Book';
          document.getElementById('submit-btn-text').textContent = 'Add Book';
        }
      }
    };

    window.submitBookForm = () => {
      const form = document.getElementById('add-book-form');
      if (form) {
        // Create and dispatch submit event
        const event = new Event('submit', { bubbles: true, cancelable: true });
        form.dispatchEvent(event);
      }
    };

    if (addBookBtn) {
      addBookBtn.addEventListener('click', window.openAddBookModal);
    }

    // ESC key to close modal
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
        window.closeAddBookModal();
      }
    });
  }

  closeModal() {
    window.closeAddBookModal();
  }

  // Sort & Filter
  initSortFilter() {
    const sortBtn = document.getElementById('sort-btn');
    const sortDropdown = document.getElementById('sort-dropdown');
    const sortOptions = document.querySelectorAll('.sort-option');

    if (sortBtn && sortDropdown) {
      sortBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        sortDropdown.classList.toggle('hidden');
      });

      // Close dropdown when clicking outside
      document.addEventListener('click', () => {
        sortDropdown.classList.add('hidden');
      });
    }

    sortOptions.forEach((option) => {
      option.addEventListener('click', () => {
        this.currentSort = option.dataset.sort;
        sortDropdown?.classList.add('hidden');
        this.renderBooks();
      });
    });
  }

  sortBooks(books) {
    const sorted = [...books];
    switch (this.currentSort) {
      case 'title':
        return sorted.sort((a, b) => a.title.localeCompare(b.title));
      case 'title-desc':
        return sorted.sort((a, b) => b.title.localeCompare(a.title));
      case 'author':
        return sorted.sort((a, b) => a.author.localeCompare(b.author));
      case 'year':
        return sorted.sort((a, b) => (b.year || 0) - (a.year || 0));
      case 'rating':
        return sorted.sort((a, b) => b.rating - a.rating);
      case 'date':
      default:
        return sorted.sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded));
    }
  }

  // View Toggle (Grid/List)
  initViewToggle() {
    const gridBtn = document.getElementById('grid-view-btn');
    const listBtn = document.getElementById('list-view-btn');

    if (gridBtn) {
      gridBtn.addEventListener('click', () => {
        this.viewMode = 'grid';
        this.updateViewToggleUI();
        this.renderBooks();
      });
    }

    if (listBtn) {
      listBtn.addEventListener('click', () => {
        this.viewMode = 'list';
        this.updateViewToggleUI();
        this.renderBooks();
      });
    }

    // Set initial state
    this.updateViewToggleUI();
  }

  updateViewToggleUI() {
    const gridBtn = document.getElementById('grid-view-btn');
    const listBtn = document.getElementById('list-view-btn');
    const container = document.getElementById('book-list-items');

    if (gridBtn && listBtn) {
      if (this.viewMode === 'grid') {
        gridBtn.classList.add('bg-gray-100', 'dark:bg-gray-700');
        listBtn.classList.remove('bg-gray-100', 'dark:bg-gray-700');
        if (container) container.className = 'grid grid-cols-1 md:grid-cols-2 gap-4';
      } else {
        listBtn.classList.add('bg-gray-100', 'dark:bg-gray-700');
        gridBtn.classList.remove('bg-gray-100', 'dark:bg-gray-700');
        if (container) container.className = 'space-y-3';
      }
    }
  }

  setupEventListeners() {
    // Add book form
    const form = document.getElementById('add-book-form');
    if (form) {
      form.addEventListener('submit', (e) => this.handleAddBook(e));
      
      // Clear button
      const clearBtn = form.querySelector('button[type="button"]');
      if (clearBtn) {
        clearBtn.addEventListener('click', () => {
          form.reset();
          delete form.dataset.editingBookId;
          const submitBtn = form.querySelector('button[type="submit"]');
          submitBtn.innerHTML = '<i class="fa-solid fa-plus mr-2"></i>Add Book';
        });
      }
    }

    // Search with debounce
    const searchInput = document.querySelector('input[placeholder*="Search"]');
    if (searchInput) {
      let debounceTimer;
      searchInput.addEventListener('input', (e) => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => this.handleSearch(e.target.value), 300);
      });
    }

    // Sidebar navigation buttons
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const view = btn.dataset.view;
        this.handleSidebarNavigation(view);
      });
    });

    // Render category filters in sidebar
    this.renderCategoryFilters();

    // Sidebar quick actions
    const sidebarAddBook = document.getElementById('sidebar-add-book');
    if (sidebarAddBook) {
      sidebarAddBook.addEventListener('click', () => {
        window.openAddBookModal();
        window.toggleMobileMenu?.();
      });
    }

    const sidebarAchievements = document.getElementById('sidebar-achievements');
    if (sidebarAchievements) {
      sidebarAchievements.addEventListener('click', () => {
        document.getElementById('achievements-section')?.scrollIntoView({ behavior: 'smooth' });
        window.toggleMobileMenu?.();
      });
    }

    // Add book button in header - open modal
    const addBookBtn = document.querySelector('header button.bg-primary');
    if (addBookBtn) {
      addBookBtn.addEventListener('click', () => {
        const modal = document.getElementById('add-book-modal');
        if (modal) {
          modal.classList.remove('hidden');
        }
      });
    }

    // Empty state button - open modal
    const emptyStateBtn = document.querySelector('#empty-state button');
    if (emptyStateBtn) {
      emptyStateBtn.addEventListener('click', () => {
        const modal = document.getElementById('add-book-modal');
        if (modal) {
          modal.classList.remove('hidden');
        }
      });
    }
  }

  handleSidebarNavigation(view) {
    this.currentView = view;
    
    // Update active state
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      if (btn.dataset.view === view) {
        btn.classList.add('bg-primary', 'font-medium');
        btn.classList.remove('text-gray-300', 'hover:bg-gray-800');
      } else {
        btn.classList.remove('bg-primary', 'font-medium');
        btn.classList.add('text-gray-300', 'hover:bg-gray-800');
      }
    });

    // Close mobile menu if open
    const sidebar = document.getElementById('sidebar');
    const mobileOverlay = document.getElementById('mobile-overlay');
    if (sidebar && window.innerWidth < 1024) {
      sidebar.classList.add('-translate-x-full');
      mobileOverlay?.classList.add('hidden');
    }
    
    this.renderBooks();
  }

  renderCategoryFilters() {
    const container = document.getElementById('categories-filter');
    if (!container) return;

    const categories = [...new Set(this.library.getAllBooks().map(b => b.category).filter(c => c))];
    
    if (categories.length === 0) {
      container.innerHTML = '<p class="px-4 text-xs text-gray-500 italic">No categories yet</p>';
      return;
    }

    container.innerHTML = categories.map(category => `
      <label class="flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-gray-800 rounded-lg cursor-pointer transition">
        <input type="checkbox" class="category-checkbox mr-3 rounded border-gray-600 text-primary focus:ring-primary" data-category="${category}" />
        <span>${category}</span>
      </label>
    `).join('');

    // Add event listeners
    container.querySelectorAll('.category-checkbox').forEach((checkbox) => {
      checkbox.addEventListener('change', () => this.handleCategoryFilter());
    });
  }

  handleCategoryFilter() {
    const checkboxes = document.querySelectorAll('.category-checkbox:checked');
    this.selectedCategories = Array.from(checkboxes).map(cb => cb.dataset.category);
    this.renderBooks();
  }

  updateSidebarCounts() {
    const stats = this.library.getStatistics();
    const unreadCount = this.library.getAllBooks().filter(b => b.status === 'unread').length;
    
    const allEl = document.getElementById('nav-all-count');
    const readingEl = document.getElementById('nav-reading-count');
    const readEl = document.getElementById('nav-read-count');
    const unreadEl = document.getElementById('nav-unread-count');

    if (allEl) allEl.textContent = stats.total;
    if (readingEl) readingEl.textContent = stats.reading;
    if (readEl) readEl.textContent = stats.read;
    if (unreadEl) unreadEl.textContent = unreadCount;
  }

  handleAddBook(e) {
    e.preventDefault();
    const form = e.target;
    const editingId = form.dataset.editingBookId;

    const bookData = {
      title: document.getElementById('book-title')?.value || '',
      author: document.getElementById('book-author')?.value || '',
      isbn: document.getElementById('book-isbn')?.value || '',
      year: document.getElementById('book-year')?.value || '',
      category: document.getElementById('book-category')?.value || '',
      pages: document.getElementById('book-pages')?.value || '',
      description: document.getElementById('book-description')?.value || '',
      publisher: document.getElementById('book-publisher')?.value || '',
      language: document.getElementById('book-language')?.value || 'English',
      format: document.getElementById('book-format')?.value || 'Hardcover',
      status: document.getElementById('book-status')?.value || 'unread',
    };

    if (!bookData.title || !bookData.author) {
      this.showNotification('Please fill in required fields', 'error');
      // Add shake animation to required fields
      const titleInput = document.getElementById('book-title');
      const authorInput = document.getElementById('book-author');
      if (!bookData.title && titleInput) titleInput.classList.add('animate-shake');
      if (!bookData.author && authorInput) authorInput.classList.add('animate-shake');
      setTimeout(() => {
        titleInput?.classList.remove('animate-shake');
        authorInput?.classList.remove('animate-shake');
      }, 500);
      return;
    }

    if (editingId) {
      // Update existing book
      const book = this.library.getBook(editingId);
      if (book) {
        Object.assign(book, bookData);
        this.library.saveToStorage();
        this.showNotification('Book updated successfully!', 'success');
      }
      delete form.dataset.editingBookId;
    } else {
      // Add new book
      const newBook = this.library.addBook(bookData);
      newBook.status = bookData.status;
      this.library.saveToStorage();
      this.showNotification('Book added successfully!', 'success');
    }

    form.reset();
    this.closeModal();
    this.render();
  }

  handleSearch(query) {
    if (query.trim() === '') {
      this.render();
      return;
    }
    const results = this.library.searchBooks(query);
    this.renderBooks(results);
  }

  handleCategoryFilter() {
    const checkboxes = document.querySelectorAll('#categories-filter input[type="checkbox"]:checked');
    this.selectedCategories = Array.from(checkboxes).map(
      (cb) => cb.parentElement.querySelector('span').textContent
    );
    this.render();
  }

  render() {
    this.updateStatistics();
    this.updateSidebarCounts();
    this.renderCategoryFilters();
    this.renderBooks();
    this.renderTopAuthors();
    this.renderCurrentlyReading();
    this.renderAchievements();
  }

  renderBooks(books = null) {
    const container = document.getElementById('book-list-items');
    const emptyState = document.getElementById('empty-state');
    
    if (!container) return;

    let booksToRender = books || this.library.getAllBooks();

    // Apply filters
    if (this.selectedCategories.length > 0 && !books) {
      booksToRender = this.library.filterByCategories(this.selectedCategories);
    }

    // Apply view filters based on status
    switch (this.currentView) {
      case 'reading':
        booksToRender = booksToRender.filter((b) => b.status === 'reading');
        break;
      case 'read':
        booksToRender = booksToRender.filter((b) => b.status === 'read');
        break;
      case 'unread':
        booksToRender = booksToRender.filter((b) => b.status === 'unread');
        break;
      case 'all':
      default:
        // Show all books
        break;
    }

    // Apply sorting
    booksToRender = this.sortBooks(booksToRender);

    // Show/hide empty state
    if (booksToRender.length === 0) {
      container.innerHTML = '';
      container.className = '';
      if (emptyState) emptyState.classList.remove('hidden');
      return;
    }

    if (emptyState) emptyState.classList.add('hidden');

    // Apply view mode classes
    if (this.viewMode === 'grid') {
      container.className = 'grid grid-cols-1 md:grid-cols-2 gap-4';
    } else {
      container.className = 'flex flex-col gap-4';
    }

    container.innerHTML = booksToRender
      .map((book, index) => this.createBookCard(book, index))
      .join('');

    // Add event listeners to book actions
    this.attachBookEventListeners();
  }

  createBookCard(book, index = 0) {
    const statusColors = {
      read: 'bg-accent',
      reading: 'bg-yellow-500',
      unread: 'bg-gray-400 dark:bg-gray-600',
    };

    const statusLabels = {
      read: 'Read',
      reading: 'Reading',
      unread: 'Unread',
    };

    const colors = [
      'from-blue-400 to-blue-600',
      'from-purple-400 to-purple-600',
      'from-green-400 to-green-600',
      'from-red-400 to-red-600',
      'from-indigo-400 to-indigo-600',
      'from-orange-400 to-orange-600',
    ];
    // Use book ID to get consistent color
    const colorIndex = parseInt(book.id) % colors.length;
    const colorClass = colors[colorIndex];

    const progressBar =
      book.status === 'reading' && book.pages
        ? `
      <div class="mt-3">
        <div class="flex justify-between text-xs mb-1">
          <span class="text-gray-600 dark:text-gray-400">Progress</span>
          <span class="text-gray-600 dark:text-gray-400">${book.progress}% (${Math.round((book.progress / 100) * book.pages)}/${book.pages} pages)</span>
        </div>
        <div class="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2">
          <div class="bg-primary h-2 rounded-full transition-all duration-500" style="width: ${book.progress}%"></div>
        </div>
      </div>
    `
        : book.status === 'reading'
        ? `
      <div class="mt-3">
        <div class="flex justify-between text-xs mb-1">
          <span class="text-gray-600 dark:text-gray-400">Progress</span>
          <span class="text-gray-600 dark:text-gray-400">${book.progress}%</span>
        </div>
        <div class="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2">
          <div class="bg-primary h-2 rounded-full transition-all duration-500" style="width: ${book.progress}%"></div>
        </div>
      </div>
    `
        : '';

    // Animation delay based on index
    const animationDelay = `animation-delay: ${index * 0.05}s`;

    return `
      <div class="book-card border border-gray-200 dark:border-gray-700 rounded-xl p-4 hover:shadow-lg bg-white dark:bg-gray-800 transition-all duration-300 animate-fadeIn" data-book-id="${book.id}" style="${animationDelay}">
        <div class="flex items-start justify-between">
          <div class="flex items-start space-x-4 flex-1">
            <div class="w-16 h-20 bg-linear-to-br ${colorClass} rounded-lg flex items-center justify-center shrink-0 shadow-md">
              <i class="fa-solid fa-book text-white text-2xl"></i>
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-start justify-between mb-2 gap-2">
                <h3 class="font-bold text-base dark:text-white truncate">${book.title}</h3>
                <span class="px-3 py-1 ${statusColors[book.status]} text-white text-xs rounded-full font-semibold whitespace-nowrap">
                  ${statusLabels[book.status]}
                </span>
              </div>
              <p class="text-sm text-gray-600 dark:text-gray-400 mb-2">by ${book.author}</p>
              <div class="flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-gray-500">
                ${book.year ? `<span><i class="fa-solid fa-calendar mr-1"></i>${book.year}</span>` : ''}
                ${book.pages ? `<span><i class="fa-solid fa-file-alt mr-1"></i>${book.pages} pages</span>` : ''}
                ${book.category ? `<span class="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full"><i class="fa-solid fa-tag mr-1"></i>${book.category}</span>` : ''}
              </div>
              ${progressBar}
            </div>
          </div>
          <div class="book-actions flex flex-col space-y-2 ml-4">
            <button class="btn-edit p-2 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg text-sm hover:bg-blue-100 dark:hover:bg-blue-900/50 transition" data-book-id="${book.id}" title="Edit">
              <i class="fa-solid fa-edit"></i>
            </button>
            <button class="btn-delete p-2 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg text-sm hover:bg-red-100 dark:hover:bg-red-900/50 transition" data-book-id="${book.id}" title="Delete">
              <i class="fa-solid fa-trash"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  attachBookEventListeners() {
    // Edit buttons
    document.querySelectorAll('.btn-edit').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.bookId;
        this.handleEditBook(id);
      });
    });

    // Delete buttons
    document.querySelectorAll('.btn-delete').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.bookId;
        const book = this.library.getBook(id);
        if (book && await this.confirmDelete(book.title)) {
          this.library.deleteBook(id);
          this.render();
          this.showNotification('Book deleted successfully', 'success');
        }
      });
    });
  }

  handleEditBook(id) {
    const book = this.library.getBook(id);
    if (!book) return;

    const form = document.getElementById('add-book-form');
    const modal = document.getElementById('add-book-modal');
    if (!form) return;

    // Populate form with book data
    const setValue = (elementId, value) => {
      const el = document.getElementById(elementId);
      if (el) el.value = value || '';
    };

    setValue('book-title', book.title);
    setValue('book-author', book.author);
    setValue('book-isbn', book.isbn);
    setValue('book-year', book.year);
    setValue('book-category', book.category);
    setValue('book-pages', book.pages);
    setValue('book-description', book.description);
    setValue('book-publisher', book.publisher);
    setValue('book-language', book.language);
    setValue('book-format', book.format);
    setValue('book-status', book.status);

    // Store the book ID for update
    form.dataset.editingBookId = id;

    // Change modal title and button text
    const modalTitle = document.getElementById('modal-title');
    const submitBtnText = document.getElementById('submit-btn-text');
    if (modalTitle) modalTitle.textContent = 'Edit Book';
    if (submitBtnText) submitBtnText.textContent = 'Update Book';

    // Open modal
    if (modal) {
      modal.classList.remove('hidden');
    }
  }

  updateBookProgress(bookId, pagesRead, totalPages) {
    const book = this.library.getBook(bookId);
    if (!book) return;

    // Calculate progress percentage
    const progress = Math.min(100, Math.max(0, Math.round((pagesRead / totalPages) * 100)));
    book.setProgress(progress);

    // If 100%, ask if they want to mark as read
    if (progress === 100) {
      Swal.fire({
        title: 'Finished Reading?',
        text: 'You\'ve read all pages! Mark this book as finished?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#32cd32',
        cancelButtonColor: '#6b7280',
        confirmButtonText: 'Yes, finished!',
        cancelButtonText: 'Keep reading'
      }).then((result) => {
        if (result.isConfirmed) {
          book.setStatus('read');
          this.showNotification('Book marked as finished! 🎉', 'success');
        }
        this.library.saveToStorage();
        this.render();
      });
    } else {
      this.library.saveToStorage();
      this.showNotification(`Progress updated: ${progress}%`, 'success');
      this.render();
    }
  }

  updateStatistics() {
    const stats = this.library.getStatistics();
    
    const totalEl = document.getElementById('total-books-count');
    const readEl = document.getElementById('books-read-count');
    const progressEl = document.getElementById('in-progress-count');
    const favoritesEl = document.getElementById('favorites-count');

    if (totalEl) totalEl.textContent = stats.total;
    if (readEl) readEl.textContent = stats.read;
    if (progressEl) progressEl.textContent = stats.reading;
    if (favoritesEl) favoritesEl.textContent = stats.favorites;
  }

  renderTopAuthors() {
    const container = document.getElementById('top-authors-list');
    const emptyState = document.getElementById('top-authors-empty');
    
    if (!container) return;

    const topAuthors = this.library.getTopAuthors();

    if (topAuthors.length === 0) {
      container.innerHTML = '';
      if (emptyState) emptyState.classList.remove('hidden');
      return;
    }

    if (emptyState) emptyState.classList.add('hidden');

    const gradients = [
      'from-blue-400 to-blue-600',
      'from-purple-400 to-purple-600',
      'from-green-400 to-green-600',
      'from-red-400 to-red-600',
      'from-indigo-400 to-indigo-600',
      'from-orange-400 to-orange-600',
      'from-pink-400 to-pink-600',
      'from-teal-400 to-teal-600',
    ];

    const getInitials = (name) => {
      const parts = name.trim().split(' ').filter(p => p.length > 0);
      if (parts.length === 1) {
        return parts[0].charAt(0).toUpperCase();
      }
      return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
    };

    container.innerHTML = topAuthors
      .map(
        (item, index) => `
      <div class="flex items-center justify-between animate-slideInRight" style="animation-delay: ${index * 0.1}s">
        <div class="flex items-center">
          <div class="w-10 h-10 rounded-full mr-3 ring-2 ring-primary/20 bg-linear-to-br ${gradients[index % gradients.length]} flex items-center justify-center">
            <span class="text-white font-bold text-sm">${getInitials(item.author)}</span>
          </div>
          <div>
            <p class="font-semibold text-sm dark:text-white">${item.author}</p>
            <p class="text-xs text-gray-500 dark:text-gray-400">${item.count} book${item.count > 1 ? 's' : ''}</p>
          </div>
        </div>
        <i class="fa-solid fa-star text-yellow-500"></i>
      </div>
    `
      )
      .join('');
  }

  renderCurrentlyReading() {
    const container = document.getElementById('currently-reading-list');
    const emptyState = document.getElementById('currently-reading-empty');
    
    if (!container) return;

    const readingBooks = this.library.getAllBooks().filter(b => b.status === 'reading');

    if (readingBooks.length === 0) {
      container.innerHTML = '';
      if (emptyState) emptyState.classList.remove('hidden');
      return;
    }

    if (emptyState) emptyState.classList.add('hidden');

    const gradients = [
      'from-green-400 to-green-600',
      'from-blue-400 to-blue-600',
      'from-purple-400 to-purple-600',
      'from-indigo-400 to-indigo-600',
      'from-pink-400 to-pink-600',
    ];

    container.innerHTML = readingBooks.map((book, index) => {
      const colorClass = gradients[index % gradients.length];
      const pagesRead = book.pages ? Math.round((book.progress / 100) * book.pages) : 0;
      
      return `
        <div class="bg-white dark:bg-gray-800 rounded-lg p-3 shadow-sm animate-fadeIn">
          <div class="flex items-center space-x-3 mb-3">
            <div class="w-10 h-14 bg-linear-to-br ${colorClass} rounded-lg flex items-center justify-center shrink-0 shadow-md">
              <i class="fa-solid fa-book text-white text-sm"></i>
            </div>
            <div class="flex-1 min-w-0">
              <p class="font-bold text-sm dark:text-white truncate">${book.title}</p>
              <p class="text-xs text-gray-600 dark:text-gray-400">${book.author}</p>
            </div>
          </div>
          <div>
            <div class="flex justify-between text-xs mb-1">
              <span class="dark:text-gray-400">Progress</span>
              <span class="dark:text-gray-400 font-medium">${book.progress}%${book.pages ? ` (${pagesRead}/${book.pages})` : ''}</span>
            </div>
            <div class="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2 mb-2">
              <div class="bg-primary h-2 rounded-full transition-all duration-500" style="width: ${book.progress}%"></div>
            </div>
            ${book.pages ? `
              <div class="flex items-center gap-2">
                <input 
                  type="number" 
                  min="0" 
                  max="${book.pages}" 
                  value="${pagesRead}" 
                  class="reading-progress-input flex-1 px-2 py-1.5 text-xs border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:border-primary" 
                  data-book-id="${book.id}"
                  data-total-pages="${book.pages}"
                  placeholder="Pages read"
                />
                <button class="reading-update-btn px-3 py-1.5 bg-primary text-white text-xs rounded-lg hover:bg-blue-600 transition flex items-center gap-1" data-book-id="${book.id}">
                  <i class="fa-solid fa-check"></i>
                  <span>Update</span>
                </button>
              </div>
            ` : `
              <p class="text-xs text-gray-500 dark:text-gray-400 italic">Add page count to track pages</p>
            `}
          </div>
        </div>
      `;
    }).join('');

    // Attach event listeners for progress updates
    this.attachReadingProgressListeners();
  }

  attachReadingProgressListeners() {
    // Progress update buttons
    document.querySelectorAll('.reading-update-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.bookId;
        const input = document.querySelector(`.reading-progress-input[data-book-id="${id}"]`);
        if (input) {
          this.updateBookProgress(id, parseInt(input.value) || 0, parseInt(input.dataset.totalPages) || 1);
        }
      });
    });

    // Progress input enter key
    document.querySelectorAll('.reading-progress-input').forEach((input) => {
      input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          const id = input.dataset.bookId;
          this.updateBookProgress(id, parseInt(input.value) || 0, parseInt(input.dataset.totalPages) || 1);
        }
      });
    });
  }

  renderAchievements() {
    const container = document.getElementById('achievements-grid');
    if (!container) return;

    const achievements = this.library.getAchievements();
    
    const achievementsList = [
      {
        id: 'bookWorm',
        title: 'Book Worm',
        description: 'Read 50 books',
        icon: 'fa-trophy',
        color: 'bg-yellow-500',
        data: achievements.bookWorm
      },
      {
        id: 'speedReader',
        title: 'Speed Reader',
        description: 'Read 5 books',
        icon: 'fa-star',
        color: 'bg-blue-500',
        data: achievements.speedReader
      },
      {
        id: 'streakMaster',
        title: 'Streak Master',
        description: 'Add 30 books',
        icon: 'fa-fire',
        color: 'bg-purple-500',
        data: achievements.streakMaster
      },
      {
        id: 'scholar',
        title: 'Scholar',
        description: 'Read 10 non-fiction books',
        icon: 'fa-graduation-cap',
        color: 'bg-green-500',
        data: achievements.scholar
      },
      {
        id: 'centuryClub',
        title: 'Century Club',
        description: 'Read 100 books',
        icon: 'fa-medal',
        color: 'bg-yellow-500',
        data: achievements.centuryClub
      },
      {
        id: 'genreExplorer',
        title: 'Genre Explorer',
        description: 'Read from 10 different genres',
        icon: 'fa-compass',
        color: 'bg-indigo-500',
        data: achievements.genreExplorer
      }
    ];

    container.innerHTML = achievementsList.map((achievement, index) => {
      const isLocked = !achievement.data.unlocked;
      const progressPercent = Math.min(100, (achievement.data.progress / achievement.data.target) * 100);
      
      return `
        <div class="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 text-center hover:shadow-lg transition-all duration-300 animate-scaleIn ${isLocked ? 'opacity-60' : ''}" style="animation-delay: ${index * 0.1}s">
          <div class="w-16 h-16 ${isLocked ? 'bg-gray-300 dark:bg-gray-600' : achievement.color} rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg ${!isLocked ? 'animate-pulse' : ''}">
            <i class="fa-solid ${isLocked ? 'fa-lock' : achievement.icon} text-white text-2xl"></i>
          </div>
          <p class="font-bold text-sm mb-1 dark:text-white">${achievement.title}</p>
          <p class="text-xs text-gray-600 dark:text-gray-400 mb-2">${achievement.description}</p>
          ${!isLocked ? '<div class="flex justify-center"><i class="fa-solid fa-check-circle text-green-500 text-xl animate-bounce"></i></div>' : `
            <div class="mt-2">
              <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                <div class="${achievement.color} h-2 rounded-full transition-all duration-500" style="width: ${progressPercent}%"></div>
              </div>
              <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">${achievement.data.progress}/${achievement.data.target}</p>
            </div>
          `}
        </div>
      `;
    }).join('');
  }

  showNotification(message, type = 'success') {
    const Toast = Swal.mixin({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
      didOpen: (toast) => {
        toast.onmouseenter = Swal.stopTimer;
        toast.onmouseleave = Swal.resumeTimer;
      }
    });

    Toast.fire({
      icon: type === 'success' ? 'success' : 'error',
      title: message
    });
  }

  async confirmDelete(bookTitle) {
    const result = await Swal.fire({
      title: 'Delete Book?',
      text: `Are you sure you want to delete "${bookTitle}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel'
    });
    return result.isConfirmed;
  }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
  const libraryManager = new LibraryManager();
  const uiController = new UIController(libraryManager);
});
