# Digital Library Backend API

A RESTful API for the Digital Library application built with Node.js, Express, and MongoDB.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables:
   - Copy `.env` file and update `MONGODB_URI` if needed
   - Default MongoDB URI: `mongodb://localhost:27017/digital-library`

3. Make sure MongoDB is running on your system

4. Start the server:
   ```bash
   # Development mode (with auto-reload)
   npm run dev
   
   # Production mode
   npm start
   ```

## API Endpoints

### Books

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/books` | Get all books |
| GET | `/api/books/:id` | Get a single book |
| POST | `/api/books` | Create a new book |
| PUT | `/api/books/:id` | Update a book |
| PATCH | `/api/books/:id/progress` | Update book reading progress |
| PATCH | `/api/books/:id/favorite` | Toggle favorite status |
| DELETE | `/api/books/:id` | Delete a book |
| DELETE | `/api/books` | Delete multiple books (body: `{ ids: [...] }`) |

#### Query Parameters for GET /api/books

| Parameter | Description | Example |
|-----------|-------------|---------|
| status | Filter by status | `?status=reading` |
| category | Filter by category | `?category=Fiction` |
| search | Search in title, author, category | `?search=harry` |
| favorite | Filter favorites only | `?favorite=true` |
| sortBy | Sort field | `?sortBy=title` |
| order | Sort order (asc/desc) | `?order=asc` |

### Statistics

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/stats` | Get library statistics |
| GET | `/api/stats/achievements` | Get achievements data |
| GET | `/api/stats/top-authors` | Get top authors |
| GET | `/api/stats/reading-progress` | Get reading progress over time |
| GET | `/api/stats/currently-reading` | Get currently reading books |

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Check API health status |

## Book Schema

```json
{
  "title": "string (required)",
  "author": "string (required)",
  "isbn": "string",
  "year": "number",
  "category": "string (enum)",
  "pages": "number",
  "description": "string",
  "publisher": "string",
  "language": "string (default: English)",
  "format": "string (Hardcover/Paperback/E-book/Audiobook)",
  "status": "string (unread/reading/read)",
  "progress": "number (0-100)",
  "isFavorite": "boolean"
}
```

### Categories

Valid category values:
- Fiction
- Non-Fiction
- Science Fiction
- Mystery
- Biography
- History
- Romance
- Self-Help
- Fantasy
- Horror

## Response Format

All responses follow this format:

### Success
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional success message"
}
```

### Error
```json
{
  "success": false,
  "message": "Error description",
  "errors": ["Array of validation errors (if applicable)"]
}
```

## Example Requests

### Create a Book
```bash
curl -X POST http://localhost:5000/api/books \
  -H "Content-Type: application/json" \
  -d '{
    "title": "The Great Gatsby",
    "author": "F. Scott Fitzgerald",
    "year": 1925,
    "category": "Fiction",
    "pages": 180,
    "status": "unread"
  }'
```

### Update Reading Progress
```bash
curl -X PATCH http://localhost:5000/api/books/BOOK_ID/progress \
  -H "Content-Type: application/json" \
  -d '{ "progress": 50 }'
```

### Get Books by Status
```bash
curl http://localhost:5000/api/books?status=reading
```

### Search Books
```bash
curl http://localhost:5000/api/books?search=gatsby
```
