# Community Dashboard v2 - Quick Setup Guide

This guide will help you get the Community Dashboard running on your local machine in under 10 minutes.

## Prerequisites Check

Before starting, make sure you have:
- ✅ Node.js installed (check with `node --version`)
- ✅ MySQL installed and running (check with `mysql --version`)
- ✅ npm installed (check with `npm --version`)

If any of these are missing, install them first.

## Step-by-Step Setup

### 1. Database Setup (2 minutes)

Open your terminal and run:

```bash
# Login to MySQL
mysql -u root -p
# Enter your MySQL root password when prompted

# Create the database
CREATE DATABASE community_dashboard;
exit;

# Import the schema
cd "/Users/manishkumar/Documents/KC Projects/community_v2"
mysql -u root -p community_dashboard < schema.sql
```

✅ Database is now ready with sample data!

### 2. Backend Setup (3 minutes)

```bash
# Navigate to backend folder
cd "/Users/manishkumar/Documents/KC Projects/community_v2/backend"

# Install dependencies (this may take a minute)
npm install

# Create .env file with your MySQL password
cat > .env << 'EOF'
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
EOF

# IMPORTANT: Edit the .env file and replace YOUR_MYSQL_PASSWORD_HERE with your actual MySQL password
nano .env
# Press Ctrl+X, then Y, then Enter to save

# Create uploads directory
mkdir -p uploads

# Start the backend server
npm run dev
```

✅ Backend should now be running on http://localhost:5000

Keep this terminal window open!

### 3. Frontend Setup (3 minutes)

Open a **NEW terminal window** and run:

```bash
# Navigate to frontend folder
cd "/Users/manishkumar/Documents/KC Projects/community_v2/frontend"

# Install dependencies
npm install

# Start the frontend development server
npm start
```

✅ Frontend should automatically open at http://localhost:3000

## Testing the Application

### Create Your First Account

1. The landing page should open automatically
2. Click **"Sign Up"** button
3. Fill in the form:
   - Name: Your Name
   - Email: your@email.com
   - Password: Password123 (min 8 chars, 1 uppercase, 1 lowercase, 1 number)
   - Confirm Password: Password123
   - Select Gender, Center, Temple, Community Type
4. Click **"Sign Up"**
5. You'll be automatically logged in to your dashboard!

### Complete Your Profile

1. Click **"Enter Full Details"** on your dashboard
2. Go through the 4-step form:
   - **Step 1**: Personal Information
   - **Step 2**: Address Details
   - **Step 3**: Documents (optional for testing)
   - **Step 4**: Professional Info & Emergency Contact
3. Click **"Submit"**

### Test Mentor Features (Optional)

To test mentor features, open MySQL and run:

```bash
mysql -u root -p community_dashboard

# Make your account a mentor
UPDATE devotee SET is_mentor = true WHERE email = 'your@email.com';
exit;
```

Refresh the page, and you'll see "My Mentees" in the navigation!

## Troubleshooting

### Backend won't start
- **Error: "Access denied for user"**
  - Check that your MySQL password in `.env` is correct
  - Make sure MySQL is running: `mysql.server start` (on Mac)

### Frontend won't connect to backend
- Make sure backend is running on port 5000
- Check browser console for errors
- Verify `.env` in frontend has correct API URL

### Database connection error
- Verify database exists: `mysql -u root -p -e "SHOW DATABASES;"`
- Re-import schema if needed

### Port already in use
- Backend: Change PORT in backend/.env to 5001
- Frontend: It will prompt you to use a different port automatically

## Quick Commands Reference

### Backend
```bash
cd "/Users/manishkumar/Documents/KC Projects/community_v2/backend"
npm run dev          # Start development server
npm start            # Start production server
```

### Frontend
```bash
cd "/Users/manishkumar/Documents/KC Projects/community_v2/frontend"
npm start            # Start development server
npm run build        # Build for production
```

### Database
```bash
# Connect to MySQL
mysql -u root -p community_dashboard

# Show all devotees
SELECT id, name, email, is_mentor FROM devotee;

# Make someone a mentor
UPDATE devotee SET is_mentor = true WHERE email = 'email@example.com';
```

## What's Next?

Now that your app is running:

1. ✅ Create a few test accounts
2. ✅ Complete profiles with different community types
3. ✅ Test mentor features by adding mentees
4. ✅ Upload documents to test file uploads
5. ✅ Explore the responsive design on mobile view

## Need Help?

- Check the main README.md for detailed documentation
- Review the API endpoints in backend README
- Inspect browser console for frontend errors
- Check backend terminal for server errors

---

**Congratulations!** 🎉 Your Community Dashboard is now running!

**Hare Krishna!** 🙏

