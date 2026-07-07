# 📧 Gmail SMTP Setup Guide

This guide will help you set up Gmail SMTP for the password reset feature.

## Prerequisites

- A Gmail account
- Google 2-Step Verification enabled

## Step-by-Step Setup

### 1. Enable 2-Step Verification

1. Go to your [Google Account](https://myaccount.google.com/)
2. Select **Security** from the left menu
3. Under "Signing in to Google," select **2-Step Verification**
4. Follow the prompts to enable 2-Step Verification

### 2. Generate App Password

1. Go to your [Google Account](https://myaccount.google.com/)
2. Select **Security** from the left menu
3. Under "Signing in to Google," select **App passwords**
   - If you don't see this option, make sure 2-Step Verification is enabled
4. At the bottom, select **Select app** and choose **Mail**
5. Select **Select device** and choose **Other (Custom name)**
6. Enter a name like "Community Dashboard" and click **Generate**
7. Google will display a 16-character password (in format: xxxx xxxx xxxx xxxx)
8. **Copy this password** - you won't see it again!

### 3. Configure Environment Variables

1. Open your `.env` file in the backend directory
2. Add or update the following variables:

```env
# Email Configuration
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=xxxx xxxx xxxx xxxx  # The 16-character app password (remove spaces)
```

**Example:**
```env
EMAIL_USER=john.doe@gmail.com
EMAIL_PASSWORD=abcdefghijklmnop
```

### 4. Run Database Migration

Run the migration to add the reset token columns:

```bash
cd backend
mysql -u your_user -p community_db < db/migrations/add_password_reset_tokens.sql
```

Or manually in MySQL:

```sql
ALTER TABLE `devotee` 
ADD COLUMN `reset_token` VARCHAR(255) NULL COMMENT 'Password reset token' AFTER `community_type_id`,
ADD COLUMN `reset_token_expires` DATETIME NULL COMMENT 'Reset token expiration time' AFTER `reset_token`;

CREATE INDEX idx_reset_token ON devotee(reset_token);
```

### 5. Restart Your Server

```bash
cd backend
npm start
```

## Testing the Feature

1. Go to the **Sign In** page
2. Click **Forgot Password?**
3. Enter your email address
4. Check your Gmail inbox (and spam folder) for the reset email
5. Click the reset link in the email
6. Enter your new password
7. Sign in with the new password

## Troubleshooting

### "Failed to send email" Error

**Problem:** The server returns an error when trying to send email.

**Solutions:**
- Double-check your `EMAIL_USER` and `EMAIL_PASSWORD` in `.env`
- Make sure you're using the App Password, not your regular Gmail password
- Remove any spaces from the app password
- Restart your backend server after updating `.env`

### Email Not Received

**Problem:** You don't receive the reset email.

**Solutions:**
- Check your spam/junk folder
- Make sure the email address you entered exists in the database
- Check backend logs for any errors
- Verify your Gmail account is active and not suspended

### "Invalid or expired reset token" Error

**Problem:** The reset link shows this error.

**Solutions:**
- Reset tokens expire after 1 hour - request a new one
- Make sure you're using the full link from the email
- Don't click the link multiple times - tokens can only be used once

## Security Best Practices

1. **Never commit your `.env` file** - it's already in `.gitignore`
2. **Use a dedicated Gmail account** for sending emails (optional but recommended)
3. **Rotate your app password periodically**
4. **Monitor your Gmail account** for suspicious activity
5. **Use strong passwords** for user accounts

## Email Templates

The system sends two types of emails:

1. **Password Reset Email** - Contains a link to reset the password (expires in 1 hour)
2. **Password Changed Confirmation** - Confirms that the password was successfully changed

Both emails are beautifully designed with ISKCON branding and clear instructions.

## Rate Limiting (Future Enhancement)

Consider implementing rate limiting to prevent abuse:
- Limit password reset requests per email (e.g., 3 per hour)
- Add CAPTCHA to the forgot password form
- Log all password reset attempts

## Support

If you encounter any issues:
1. Check the backend logs: `npm start` in the backend directory
2. Verify your environment variables
3. Ensure the database migration was successful
4. Test with a known working Gmail account

---

**Hare Krishna! 🙏**

*ISKCON Community Dashboard Team*

