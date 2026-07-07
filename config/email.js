const nodemailer = require('nodemailer');

// Email configuration
const createTransporter = () => {
  // Gmail SMTP Configuration
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER, // Your Gmail address
      pass: process.env.EMAIL_PASSWORD // Your Gmail App Password
    }
  });
};

// Send password reset email
const sendPasswordResetEmail = async (to, name, resetToken) => {
  const transporter = createTransporter();
  
  const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password/${resetToken}`;
  
  const mailOptions = {
    from: {
      name: 'Community Dashboard',
      address: process.env.EMAIL_USER
    },
    to: to,
    subject: 'Reset Your Password - Community Dashboard',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body {
              font-family: Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .container {
              background: linear-gradient(135deg, #ff6f00 0%, #ff8f00 100%);
              padding: 40px;
              border-radius: 10px;
              color: white;
              text-align: center;
            }
            .content {
              background: white;
              color: #333;
              padding: 30px;
              border-radius: 8px;
              margin-top: 20px;
            }
            .button {
              display: inline-block;
              padding: 15px 30px;
              background: #ff6f00;
              color: white;
              text-decoration: none;
              border-radius: 5px;
              margin: 20px 0;
              font-weight: bold;
            }
            .button:hover {
              background: #ff8f00;
            }
            .footer {
              margin-top: 30px;
              padding-top: 20px;
              border-top: 1px solid #eee;
              font-size: 12px;
              color: #666;
              text-align: center;
            }
            .warning {
              background: #fff3cd;
              border-left: 4px solid #ffc107;
              padding: 15px;
              margin: 20px 0;
              border-radius: 4px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>🔐 Password Reset Request</h1>
            <p style="font-size: 18px;">Community Dashboard</p>
          </div>
          
          <div class="content">
            <p><strong>Hare Krishna! 🙏</strong> Dear ${name},</p>
            
            <p>We received a request to reset your password for your Community Dashboard account.</p>
            
            <p>Click the button below to reset your password:</p>
            
            <div style="text-align: center;">
              <a href="${resetUrl}" class="button">Reset Password</a>
            </div>
            
            <p>Or copy and paste this link into your browser:</p>
            <p style="word-break: break-all; color: #ff6f00; font-size: 14px;">${resetUrl}</p>
            
            <div class="warning">
              <strong>⚠️ Important:</strong>
              <ul style="margin: 10px 0; padding-left: 20px; text-align: left;">
                <li>This link will expire in <strong>1 hour</strong></li>
                <li>If you didn't request this, please ignore this email</li>
                <li>Your password will not change unless you click the link and create a new one</li>
              </ul>
            </div>
            
            <p style="margin-top: 30px;">
              <strong>Hare Krishna! 🙏</strong><br/>
              Community Dashboard Team
            </p>
            
            <div class="footer">
              <p>This is an automated email. Please do not reply to this message.</p>
              <p>ISKCON Community Dashboard - Serving the devotee community</p>
            </div>
          </div>
        </body>
      </html>
    `,
    // Plain text fallback
    text: `
Hare Krishna! 🙏 Dear ${name},

We received a request to reset your password for your Community Dashboard account.

Click the link below to reset your password:
${resetUrl}

This link will expire in 1 hour.

If you didn't request this password reset, please ignore this email.
Your password will not change unless you click the link above and create a new one.

Hare Krishna!
Community Dashboard Team

This is an automated email. Please do not reply to this message.
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Email sending error:', error);
    throw new Error('Failed to send password reset email');
  }
};

// Send password change confirmation email
const sendPasswordChangedEmail = async (to, name) => {
  const transporter = createTransporter();
  
  const mailOptions = {
    from: {
      name: 'Community Dashboard',
      address: process.env.EMAIL_USER
    },
    to: to,
    subject: 'Password Changed Successfully - Community Dashboard',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body {
              font-family: Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .container {
              background: linear-gradient(135deg, #4caf50 0%, #66bb6a 100%);
              padding: 40px;
              border-radius: 10px;
              color: white;
              text-align: center;
            }
            .content {
              background: white;
              color: #333;
              padding: 30px;
              border-radius: 8px;
              margin-top: 20px;
            }
            .success-icon {
              font-size: 48px;
              margin: 20px 0;
            }
            .footer {
              margin-top: 30px;
              padding-top: 20px;
              border-top: 1px solid #eee;
              font-size: 12px;
              color: #666;
              text-align: center;
            }
            .alert {
              background: #fff3cd;
              border-left: 4px solid #ffc107;
              padding: 15px;
              margin: 20px 0;
              border-radius: 4px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="success-icon">✅</div>
            <h1>Password Changed Successfully</h1>
            <p style="font-size: 18px;">Community Dashboard</p>
          </div>
          
          <div class="content">
            <p>Dear ${name},</p>
            
            <p>Your password has been successfully changed.</p>
            
            <p>You can now sign in with your new password.</p>
            
            <div class="alert">
              <strong>⚠️ Didn't make this change?</strong><br/>
              If you did not change your password, please contact us immediately and secure your account.
            </div>
            
            <p style="margin-top: 30px;">
              <strong>Hare Krishna! 🙏</strong><br/>
              Community Dashboard Team
            </p>
            
            <div class="footer">
              <p>This is an automated email. Please do not reply to this message.</p>
              <p>ISKCON Community Dashboard - Serving the devotee community</p>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `
Dear ${name},

Your password has been successfully changed.

You can now sign in with your new password.

If you did not make this change, please contact us immediately.

Hare Krishna!
Community Dashboard Team
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Email sending error:', error);
    // Don't throw error for confirmation emails
    return { success: false };
  }
};

module.exports = {
  sendPasswordResetEmail,
  sendPasswordChangedEmail
};

