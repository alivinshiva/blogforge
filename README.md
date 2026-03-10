# BlogForge — Write Beautifully, Publish Everywhere

A modern blog writing platform with a beautiful editor, multi-platform publishing, and a full-featured backend.

## Features

- 🖊️ **Rich Text Editor** — Tiptap-powered with markdown support, live preview, and distraction-free mode
- 🌐 **Cross-Platform Publishing** — Publish to Medium, Dev.to, Hashnode, WordPress, Twitter, and LinkedIn with one click
- 🔐 **Authentication** — JWT-based auth with httpOnly cookies, bcrypt password hashing
- 📊 **Dashboard** — Manage all your posts, view stats, and track publishing
- 🎨 **Beautiful UI** — Framer Motion animations, dark mode, responsive design
- 🔒 **Security** — Rate limiting, input validation (Zod), encrypted API keys, CORS

## Tech Stack

- **Frontend:** Next.js 16, React 19, Tailwind CSS, Framer Motion, Tiptap
- **Backend:** Next.js API Routes, MongoDB/Mongoose, JWT, bcrypt, Zod
- **Database:** MongoDB

## Environment Setup

### 1. Clone and install dependencies

```bash
git clone <repo-url>
cd blogforge
npm install
```

### 2. Configure environment variables

Copy or edit `.env.local` in the project root:

```env
# MongoDB connection string
# For local MongoDB:
MONGODB_URI=mongodb://localhost:27017/blogforge
# For MongoDB Atlas (replace with your URI):
# MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/blogforge

# JWT Secret — CHANGE THIS to a random string (at least 32 characters)
# Generate: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
JWT_SECRET=change-me-to-a-random-secret-string-at-least-32-chars

# Encryption key for API keys stored in DB (exactly 32 characters for AES-256)
# Generate: node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"
ENCRYPTION_KEY=change-me-exactly-32-characters!

# Base URL for the app
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Start MongoDB

**Local MongoDB:**
```bash
mongod --dbname blogforge
```

**Or use MongoDB Atlas** — just update the `MONGODB_URI` in `.env.local`.

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Production build

```bash
npm run build
npm start
```

## API Reference

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login, sets JWT cookie |
| POST | `/api/auth/logout` | Clear auth cookie |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/me` | Update profile |

### Posts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/posts` | List posts (pagination, filtering, search) |
| POST | `/api/posts` | Create post (auth required) |
| GET | `/api/posts/[id]` | Get single post |
| PUT | `/api/posts/[id]` | Update post (auth, owner only) |
| DELETE | `/api/posts/[id]` | Delete post (auth, owner only) |
| POST | `/api/posts/[id]/publish` | Publish to platforms |

### Platforms
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/platforms` | List platform configs (auth) |
| POST | `/api/platforms` | Add/update platform config |
| DELETE | `/api/platforms/[id]` | Remove platform config |

### Upload
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/upload` | Upload image (auth, max 5MB) |

### Query Parameters for GET /api/posts
- `page` — Page number (default: 1)
- `limit` — Items per page (default: 20, max: 50)
- `status` — Filter by `draft` or `published`
- `tag` — Filter by tag
- `search` — Search in title, excerpt, tags
- `sort` — `newest`, `oldest`, `popular`, `updated`
- `mine=true` — Show only current user's posts (auth required)

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── auth/       # Auth endpoints
│   │   ├── posts/      # Posts CRUD + publish
│   │   ├── platforms/  # Platform config
│   │   └── upload/     # Image upload
│   ├── dashboard/      # User dashboard
│   ├── editor/         # Post editor
│   ├── explore/        # Public post listing
│   ├── login/          # Login page
│   ├── register/       # Registration page
│   ├── posts/[id]/     # Post view
│   └── settings/       # User settings
├── components/
│   ├── animations/     # Framer Motion components
│   ├── editor/         # Tiptap editor
│   ├── layout/         # Navbar, Footer
│   └── ui/             # Button, PostCard, etc.
└── lib/
    ├── models/         # Mongoose models (User, Post, Platform)
    ├── services/       # Publishing service
    ├── auth.ts         # JWT, bcrypt utilities
    ├── auth-context.tsx # Client-side auth state
    ├── db.ts           # MongoDB connection
    ├── encryption.ts   # AES-256 encryption
    ├── rate-limit.ts   # In-memory rate limiter
    ├── slug.ts         # Slug generation
    ├── validation.ts   # Zod schemas
    └── utils.ts        # Helpers
```

## Security Notes

- **JWT tokens** are stored in httpOnly cookies (not accessible to JavaScript)
- **Passwords** are hashed with bcrypt (12 salt rounds)
- **API keys** for publishing platforms are encrypted with AES-256 before storage
- **Rate limiting** protects auth endpoints (10 attempts / 15 min) and general endpoints (60 req / min)
- **Input validation** via Zod on all API endpoints
- **File uploads** validated for type (jpg/png/gif/webp) and size (5MB max)

## License

MIT
