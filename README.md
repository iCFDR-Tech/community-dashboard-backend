# Community Dashboard v2 - Backend

Backend API for Community Dashboard v2 - Devotee Management System

## Prerequisites

- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

3. Update `.env` with your database credentials (DB_PASSWORD if you have one)

4. Create database and run schema:
```bash
# Create database
mysql -u root -p -e "CREATE DATABASE community_dashboard;"

# Import schema
mysql -u root -p community_dashboard < ../schema.sql
```

5. Start server:
```bash
# Development mode (with nodemon)
npm run dev

# Production mode
npm start
```

## API Endpoints

### Authentication
- POST `/api/auth/signup` - Register new devotee
- POST `/api/auth/signin` - Sign in devotee
- POST `/api/auth/signout` - Sign out devotee
- GET `/api/auth/me` - Get current user

### Devotee Profile
- GET `/api/devotee/profile` - Get devotee profile
- POST `/api/devotee/profile` - Create/Update devotee profile (with file uploads)
- GET `/api/devotee/diksha-gurus` - Get all diksha gurus
- GET `/api/devotee/centers` - Get all centers

### Mentor (Mentor only)
- GET `/api/mentor/mentees` - Get all mentees
- GET `/api/mentor/mentees/:id` - Get mentee details
- PUT `/api/mentor/mentees/:id` - Update mentee profile
- POST `/api/mentor/mentees` - Add new mentee

## File Uploads

Files are stored locally in `/uploads` directory. The following files can be uploaded:
- Photo (profile picture)
- Aadhar front
- Aadhar back
- Pan card front

Maximum file size: 5MB

## Environment Variables

See `.env.example` for all required environment variables.

## Database Schema

See `../schema.sql` for complete database schema.

## Tech Stack

- Node.js + Express
- MySQL
- JWT (HTTP-only cookies)
- Multer (file uploads)
- bcryptjs (password hashing)

