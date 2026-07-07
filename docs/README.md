# Community Dashboard v2

A comprehensive full-stack web application for managing devotee communities in ISKCON temples and centers. Built with React, Node.js, Express, and MySQL.

## 🌟 Features

### For All Devotees

- **User Authentication**: Secure sign up and sign in with JWT tokens in HTTP-only cookies
- **Profile Management**: Multi-step form to complete full profile with conditional fields
- **Document Management**: Upload and manage photos, Aadhar, and PAN card documents
- **Dashboard**: Personalized dashboard with quick access to profile management

### For Mentors

- **Mentee Management**: View, add, and manage all mentees
- **Mentee Profiles**: Access and edit complete mentee information
- **Bulk Operations**: Efficiently manage multiple mentees

### Community Types Supported

- VOICE (Vaishnava Outreach Initiative for Community Engagement)
- BACE (Bhakti Academy of Culture and Education)
- Temple IYF (ISKCON Youth Forum)
- Brahmachari
- Congregation
- Kids & Teens

## 🏗️ Architecture

### Frontend

- **React 18** with functional components and hooks
- **Material-UI (MUI) 5** for beautiful, responsive UI
- **React Router v6** for client-side routing
- **Context API** for state management
- **Axios** for API communication

### Backend

- **Node.js** with Express framework
- **MySQL** database for data persistence
- **JWT** authentication with HTTP-only cookies
- **Multer** for file uploads (local storage, extensible to AWS S3)
- **bcrypt** for password hashing

## 📁 Project Structure

```
community_v2/
├── backend/
│   ├── config/
│   │   ├── database.js
│   │   └── jwt.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── devoteeController.js
│   │   └── mentorController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── upload.js
│   │   └── validation.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── devoteeRoutes.js
│   │   └── mentorRoutes.js
│   ├── uploads/          # Local file storage
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── theme.js
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   └── README.md
└── schema.sql           # Database schema
```

## 🚀 Quick Start

### Prerequisites

- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn

### 1. Database Setup

```bash
# Login to MySQL
mysql -u root -p

# Create database
CREATE DATABASE community_dashboard;

# Import schema
mysql -u root -p community_dashboard < schema.sql

# Or from the project root
cd /Users/manishkumar/Documents/KC\ Projects/community_v2
mysql -u root -p community_dashboard < schema.sql
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file (copy from .env.example)
# Update with your MySQL credentials
cat > .env << EOF
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=community_dashboard_v2
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_EXPIRES_IN=7d
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880
FRONTEND_URL=http://localhost:3000
EOF

# Start the server
npm run dev
```

Backend will run on **[http://localhost:5000](http://localhost:5000)**

### 3. Frontend Setup

```bash
# Open new terminal, navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start the development server
npm start
```

Frontend will open at **[http://localhost:3000](http://localhost:3000)**

## 📝 Usage Guide

### First Time Setup

1. **Sign Up**: Create your account with basic information
  - Name, Email, Password
  - Gender, Center, Temple, Community Type
2. **Sign In**: Login with your credentials
3. **Complete Profile**: Navigate to "Enter Full Details"
  - Step 1: Personal Information (name, DOB, contact details)
  - Step 2: Address Details
  - Step 3: Documents (photo, Aadhar, PAN)
  - Step 4: Professional Info & Emergency Contact
4. **View Profile**: Check your complete profile and make updates if needed

### For Mentors

Mentors are designated by setting `is_mentor=true` in the database:

```sql
UPDATE devotee SET is_mentor = true WHERE email = 'mentor@example.com';
```

Once designated as a mentor, you'll see:

- "My Mentees" in navigation
- Ability to add new mentees
- View and edit mentee profiles

## 🔒 Security Features

- **Password Hashing**: Passwords hashed with bcrypt
- **JWT Authentication**: Secure token-based authentication
- **HTTP-Only Cookies**: Tokens stored in secure, HTTP-only cookies
- **Input Validation**: Server-side validation on all inputs
- **File Upload Security**: File type and size restrictions

## 📊 Database Schema

The application uses 5 main tables:

- `devotee`: Core user authentication and basic info
- `devotee_info`: Detailed devotee information
- `address`: Address information
- `diksha_guru`: Lookup table for spiritual masters
- `center`: Lookup table for centers/temples

Refer to `schema.sql` for complete schema details.

## 🎨 UI Theme

The application uses a Krishna-themed color palette:

- **Primary**: Saffron/Orange (#ff6f00)
- **Secondary**: Blue (#1976d2)
- **Success**: Green (#4caf50)

## 🔧 Environment Variables

### Backend (.env)

```
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=community_dashboard
JWT_SECRET=update_in_prod
JWT_EXPIRES_IN=7d
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=5242880
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env)

```
REACT_APP_API_URL=http://localhost:5000/api
```

## 📦 API Endpoints

### Authentication

- `POST /api/auth/signup` - Register new devotee
- `POST /api/auth/signin` - Sign in
- `POST /api/auth/signout` - Sign out
- `GET /api/auth/me` - Get current user

### Devotee Profile

- `GET /api/devotee/profile` - Get profile
- `POST /api/devotee/profile` - Create/Update profile
- `GET /api/devotee/diksha-gurus` - Get diksha gurus list
- `GET /api/devotee/centers` - Get centers list

### Mentor (Mentor only)

- `GET /api/mentor/mentees` - Get all mentees
- `GET /api/mentor/mentees/:id` - Get mentee details
- `PUT /api/mentor/mentees/:id` - Update mentee
- `POST /api/mentor/mentees` - Add new mentee

## 🚢 Deployment

### Backend Deployment

1. Set `NODE_ENV=production` in .env
2. Update `JWT_SECRET` with a strong secret
3. Configure MySQL for production
4. Set up process manager (PM2 recommended)

### Frontend Deployment

1. Build the production app: `npm run build`
2. Deploy the `build/` directory to your hosting service
3. Update `REACT_APP_API_URL` to point to production backend

## 🛠️ Future Enhancements

- [ ] AWS S3 integration for file storage
- [ ] Admin approval workflow for new registrations
- [ ] Email verification
- [ ] Forgot password functionality
- [ ] Advanced reporting and analytics
- [ ] Mobile app (React Native)

## 👥 Contributing

This is a community project. Contributions are welcome!

## 📄 License

This project is licensed for use by ISKCON communities.

## 📞 Support

For support, please contact the temple administration or IT department.

---

**Hare Krishna!** 🙏

Built with devotion for the devotee community.