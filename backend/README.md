# Boundless Moments Photography Portfolio

A professional photography portfolio web application with PostgreSQL database integration.

## 🎨 Features

### Frontend
- **Portfolio Gallery** - Filterable portfolio showcase with categories
- **Image Gallery** - Full-screen lightbox with navigation
- **Contact Form** - Send inquiries directly to the database
- **Responsive Design** - Works on all devices
- **Smooth Animations** - Professional hover effects and transitions

### Admin Panel
- **Secure Authentication** - Session-based login
- **Message Management** - View, star, and manage client inquiries
- **Portfolio Management** - Add, edit, and delete portfolio items
- **Site Settings** - Update contact info and site configuration

### Backend API
- RESTful API with Express.js
- PostgreSQL database with full CRUD operations
- Session management and authentication
- Action logging for security

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v16 or higher)
- **PostgreSQL** (v12 or higher)
- **npm** or **yarn**

### Step 1: Database Setup

1. Install PostgreSQL if not already installed
2. Create a new database:

```sql
CREATE DATABASE boundless_moments;
```

3. Copy the environment file:
```bash
cd backend
cp .env.example .env
```

4. Edit `.env` with your PostgreSQL credentials:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=boundless_moments
DB_USER=postgres
DB_PASSWORD=your_password_here
PORT=3000
SESSION_SECRET=your_super_secret_session_key_here
```

### Step 2: Install Dependencies

```bash
cd backend
npm install
```

### Step 3: Initialize Database

This will create all tables and insert sample data:

```bash
npm run init-db
```

### Step 4: Start the Server

Development mode with auto-reload:
```bash
npm run dev
```

Production mode:
```bash
npm start
```

### Step 5: Open the Website

Visit: `http://localhost:3000`

---

## 📁 Project Structure

```
Photography Portfolio/
├── Photography.html          # Main frontend file
├── Photography.css           # Styles
├── backend/
│   ├── server.js             # Express server
│   ├── package.json          # Dependencies
│   ├── .env.example          # Environment template
│   ├── config/
│   │   └── database.js       # PostgreSQL connection
│   ├── database/
│   │   ├── schema.sql        # Database schema
│   │   └── init.js           # Initialization script
│   ├── middleware/
│   │   └── auth.js           # Authentication middleware
│   └── routes/
│       ├── auth.js           # Authentication routes
│       ├── portfolio.js      # Portfolio CRUD
│       ├── gallery.js        # Gallery CRUD
│       ├── messages.js       # Contact messages
│       ├── settings.js       # Site settings
│       ├── services.js       # Services CRUD
│       └── testimonials.js   # Testimonials CRUD
```

---

## 🔐 Admin Login

Default credentials (change in production!):
- **Username:** `admin`
- **Password:** `admin123`

---

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Admin login |
| POST | `/api/auth/logout` | Admin logout |
| GET | `/api/auth/check` | Check auth status |

### Portfolio
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/portfolio` | Get all items |
| GET | `/api/portfolio/:id` | Get single item |
| POST | `/api/portfolio` | Create item (auth) |
| PUT | `/api/portfolio/:id` | Update item (auth) |
| DELETE | `/api/portfolio/:id` | Delete item (auth) |

### Gallery
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/gallery` | Get all images |
| GET | `/api/gallery/:id` | Get single image |
| POST | `/api/gallery` | Add image (auth) |
| DELETE | `/api/gallery/:id` | Delete image (auth) |

### Messages
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/messages` | Get all (auth) |
| POST | `/api/messages` | Submit contact form |
| PATCH | `/api/messages/:id/star` | Toggle star (auth) |
| DELETE | `/api/messages/:id` | Delete (auth) |

### Settings
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/settings` | Get all settings |
| PUT | `/api/settings` | Update settings (auth) |

---

## 🗄️ Database Schema

### Tables
- `admin_users` - Administrator accounts
- `portfolio_items` - Photography projects
- `gallery_images` - Gallery photos
- `messages` - Contact form submissions
- `services` - Photography services
- `testimonials` - Client testimonials
- `site_settings` - Website configuration
- `session_logs` - Security audit log

---

## 🔧 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_HOST` | PostgreSQL host | localhost |
| `DB_PORT` | PostgreSQL port | 5432 |
| `DB_NAME` | Database name | boundless_moments |
| `DB_USER` | Database user | postgres |
| `DB_PASSWORD` | Database password | - |
| `PORT` | Server port | 3000 |
| `SESSION_SECRET` | Session encryption key | - |

---

## 🌐 Web Hosting Information

### Recommended Hosting Options

1. **Shared Hosting** (Budget-friendly)
   - Hostinger, Bluehost, SiteGround
   - Good for static sites or with PHP backend

2. **VPS Hosting** (For Node.js)
   - DigitalOcean, Linode, Vultr
   - Full control, runs Node.js natively

3. **Cloud Platforms** (Scalable)
   - Heroku, Railway, Render
   - Easy deployment with Git
   - Free tiers available

4. **Database Hosting**
   - ElephantSQL (Free PostgreSQL)
   - Supabase (PostgreSQL + extras)
   - Railway PostgreSQL

### Deployment Steps

1. Push code to GitHub
2. Connect hosting service to repository
3. Set environment variables
4. Deploy!

---

## 🛡️ Security Notes

- Change default admin credentials immediately
- Use strong SESSION_SECRET in production
- Enable HTTPS in production
- Regular database backups recommended
- Consider rate limiting for production

---

## 📄 License

© 2026 Web Technology Services Pvt. Ltd. All Rights Reserved.

---

## 👨‍💻 Developed By

**Web Technology Services Pvt. Ltd.**

A professional photography portfolio solution for Boundless Moments.
