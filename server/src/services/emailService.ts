import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text: string;
}

// Detect placeholder / unreplaced env values
function isPlaceholder(value?: string): boolean {
  if (!value) return true;
  const lower = value.toLowerCase();
  return (
    lower.startsWith('your_') ||
    lower.includes('placeholder') ||
    lower.includes('_here') ||
    lower === 'changeme' ||
    lower.length < 6
  );
}

class EmailService {
  private transporter: nodemailer.Transporter | null = null;
  private isDevelopment: boolean;

  constructor() {
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;

    // Enter dev mode if credentials are missing OR look like placeholders
    this.isDevelopment =
      !smtpUser || !smtpPass || isPlaceholder(smtpUser) || isPlaceholder(smtpPass);

    if (!this.isDevelopment) {
      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: false, // STARTTLS on port 587
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
        tls: {
          rejectUnauthorized: false,
        },
      });
    }

    if (this.isDevelopment) {
      console.log('📧 EmailService: DEVELOPMENT mode — OTPs will be logged to console');
    } else {
      console.log(`📧 EmailService: SMTP configured for ${smtpUser}`);
    }
  }

  private logToConsole(options: EmailOptions): void {
    console.log('\n========================================');
    console.log('📧 DEVELOPMENT MODE - EMAIL');
    console.log('========================================');
    console.log(`To: ${options.to}`);
    console.log(`Subject: ${options.subject}`);
    console.log(`Text: ${options.text}`);
    console.log('========================================\n');
  }

  async sendEmail(options: EmailOptions): Promise<void> {
    if (this.isDevelopment) {
      this.logToConsole(options);
      return;
    }

    if (!this.transporter) {
      throw new Error('Email transporter not configured');
    }

    const mailOptions = {
      from: process.env.SMTP_FROM || 'noreply@supplyflow.com',
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    };

    await this.transporter.sendMail(mailOptions);
  }

  /**
   * Like sendEmail() but NEVER throws.
   * If SMTP fails it logs to console and returns fallback=true.
   */
  async sendEmailWithFallback(
    options: EmailOptions
  ): Promise<{ sent: boolean; fallback: boolean }> {
    if (this.isDevelopment) {
      this.logToConsole(options);
      return { sent: true, fallback: true };
    }

    try {
      await this.sendEmail(options);
      return { sent: true, fallback: false };
    } catch (err: any) {
      console.error('⚠️  SMTP send failed, falling back to console logging:', err.message);
      this.logToConsole(options);
      return { sent: true, fallback: true };
    }
  }

  async sendOTPEmail(email: string, otp: string, purpose: string = 'login'): Promise<void> {
    const purposeText = {
      login: 'Login Verification',
      registration: 'Account Registration',
      'password-reset': 'Password Reset',
      '2fa': 'Two-Factor Authentication',
    }[purpose] || 'Verification';

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
            color: white; 
            padding: 30px; 
            text-align: center; 
            border-radius: 10px 10px 0 0; 
          }
          .content { 
            background: #f9fafb; 
            padding: 30px; 
            border-radius: 0 0 10px 10px; 
          }
          .otp-box { 
            background: white; 
            border: 2px dashed #667eea; 
            padding: 20px; 
            text-align: center; 
            margin: 20px 0; 
            border-radius: 8px; 
          }
          .otp-code { 
            font-size: 32px; 
            font-weight: bold; 
            letter-spacing: 8px; 
            color: #667eea; 
          }
          .footer { 
            text-align: center; 
            margin-top: 20px; 
            color: #6b7280; 
            font-size: 14px; 
          }
          .warning {
            background: #fef3c7;
            border-left: 4px solid #f59e0b;
            padding: 12px;
            margin: 20px 0;
            border-radius: 4px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔐 SupplyFlow ${purposeText}</h1>
          </div>
          <div class="content">
            <p>Hello,</p>
            <p>You've requested a verification code for ${purposeText.toLowerCase()}. Please use the following One-Time Password (OTP):</p>
            
            <div class="otp-box">
              <div class="otp-code">${otp}</div>
            </div>
            
            <div class="warning">
              <strong>⏰ This OTP will expire in 5 minutes.</strong>
            </div>

            <p><strong>Security Note:</strong></p>
            <ul>
              <li>Never share this OTP with anyone</li>
              <li>SupplyFlow staff will never ask for your OTP</li>
              <li>This code can only be used once</li>
            </ul>
            
            <p>If you didn't request this code, please ignore this email or contact support if you have concerns.</p>
            
            <div class="footer">
              <p>Best regards,<br>The SupplyFlow Team</p>
              <p style="margin-top: 20px; font-size: 12px;">This is an automated message, please do not reply.</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `Your SupplyFlow ${purposeText} OTP is: ${otp}\n\nThis code will expire in 5 minutes.\n\nIf you didn't request this code, please ignore this email.\n\nBest regards,\nThe SupplyFlow Team`;

    await this.sendEmail({
      to: email,
      subject: `Your SupplyFlow ${purposeText} OTP`,
      html,
      text,
    });
  }

  /**
   * Like sendOTPEmail() but uses the non-throwing fallback variant.
   * Returns whether a fallback (console log) was used.
   */
  async sendOTPEmailWithFallback(
    email: string,
    otp: string,
    purpose: string = 'login'
  ): Promise<boolean> {
    const purposeText = {
      login: 'Login Verification',
      registration: 'Account Registration',
      'password-reset': 'Password Reset',
      '2fa': 'Two-Factor Authentication',
    }[purpose] || 'Verification';

    const text = `Your SupplyFlow ${purposeText} OTP is: ${otp}\n\nThis code will expire in 5 minutes.`;

    const result = await this.sendEmailWithFallback({
      to: email,
      subject: `Your SupplyFlow ${purposeText} OTP`,
      html: `<p style="font-size:24px;font-weight:bold;letter-spacing:6px;color:#667eea">${otp}</p><p>${text}</p>`,
      text,
    });

    return result.fallback;
  }

  isDevelopmentMode(): boolean {
    return this.isDevelopment;
  }
}

export default new EmailService();
