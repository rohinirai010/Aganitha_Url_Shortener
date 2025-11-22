# TinyLink - URL Shortener

A production-ready URL shortener built with Next.js, TypeScript, and PostgreSQL. Create short links, track clicks, and manage URLs through an intuitive dashboard.

**Live Demo**:  
**GitHub**: 

---

## �️ Technology Stack

### Frontend
- **Next.js 14** - React framework with SSR and API routes
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **React Hooks** - State management

### Backend
- **Node.js** - JavaScript runtime
- **Next.js API Routes** - Serverless functions
- **PostgreSQL** - Relational database
- **pg** - PostgreSQL client

### Deployment
- **Vercel** - Hosting platform (free tier)
- **Neon** - PostgreSQL database (free tier)

---

## ✨ Functionality

### Core Features
1. **URL Shortening**
   - Convert long URLs to short links
   - Auto-generated codes (6 characters) or custom codes (6-8 alphanumeric)
   - URL validation (HTTP/HTTPS only)
   - Unique code enforcement (409 error for duplicates)

2. **Click Tracking**
   - Real-time click counting
   - Last clicked timestamp
   - Atomic database updates (no race conditions)

3. **Link Management**
   - Dashboard with all links
   - Search and filter by code or URL
   - Pagination (5 links per page)
   - Delete with custom confirmation modal

4. **Statistics**
   - Individual stats page per link
   - Total clicks counter
   - Last clicked time
   - Creation date

5. **User Interface**
   - Responsive design (mobile, tablet, desktop)
   - Icon-based actions with tooltips
   - Loading, success, error, and empty states
   - Professional custom modal for deletions

---

## ⚡ Performance Optimizations

### 1. Database Level
- **Indexed Queries**: `CREATE INDEX idx_code ON links(code)` - O(log n) lookups instead of O(n)
- **Connection Pooling**: Reuses connections, reduces latency by ~50-100ms
- **Atomic Updates**: `total_clicks = total_clicks + 1` prevents race conditions
- **Prepared Statements**: Parameterized queries prevent SQL injection and improve performance

### 2. Frontend Level
- **Server-Side Rendering (SSR)**: Faster initial page load, better SEO
- **Code Splitting**: Automatic by Next.js, users only download code for current page
- **Pagination**: Only renders 5 links at a time, reduces DOM nodes
- **Tailwind Purging**: Final CSS ~10KB (vs 100KB+ unpurged)

### 3. API Level
- **Serverless Functions**: Auto-scales from 0 to 1000+ requests/second
- **Minimal Dependencies**: Smaller bundle size, faster deployments
- **Single Query Redirects**: No joins, optimized for speed

---

## 📚 API Endpoints

| Method | Endpoint | Description | Status Codes |
|--------|----------|-------------|--------------|
| GET | `/healthz` | Health check | 200 |
| POST | `/api/links` | Create link | 201, 409, 400 |
| GET | `/api/links` | List all links | 200 |
| GET | `/api/links/:code` | Get link stats | 200, 404 |
| DELETE | `/api/links/:code` | Delete link | 200, 404 |
| GET | `/:code` | Redirect to URL | 302, 404 |


---

## � Protject Structure

```
tinylink/
├── lib/
│   ├── db.ts              # Database connection & pooling
│   ├── types.ts           # TypeScript interfaces
│   └── utils.ts           # Helper functions
├── pages/
│   ├── api/
│   │   ├── healthz.ts    # Health check (GET /healthz)
│   │   └── links/
│   │       ├── index.ts  # Create/list (POST/GET /api/links)
│   │       └── [code].ts # Get/delete (GET/DELETE /api/links/:code)
│   ├── code/[code].tsx   # Stats page (/code/:code)
│   ├── [code].tsx        # Redirect handler (/:code)
│   ├── index.tsx         # Dashboard (/)
│   └── _app.tsx          # App wrapper
├── styles/globals.css    # Global styles + Tailwind
├── .env.example          # Environment template
└── package.json          # Dependencies
```



---

## 🔒 Security

- SQL injection prevention (parameterized queries)
- URL validation (HTTP/HTTPS only)
- Input sanitization (regex validation)
- Environment variables for secrets
- HTTPS in production

---

## 📊 Database Schema

```sql
CREATE TABLE links (
  id SERIAL PRIMARY KEY,
  code VARCHAR(8) UNIQUE NOT NULL,
  target_url TEXT NOT NULL,
  total_clicks INTEGER DEFAULT 0,
  last_clicked TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_code ON links(code);
```

---

**Built with ❤️ using Next.js, TypeScript, and PostgreSQL**