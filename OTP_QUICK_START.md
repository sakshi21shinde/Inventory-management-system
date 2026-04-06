# OTP Backend - Quick Start Guide

## ✅ What Was Built

A complete, production-ready OTP (One-Time Password) backend system with:

### Backend Components (Express Server)

1. **MongoDB Model** (`server/src/models/OTP.ts`)
   - Persistent OTP storage
   - Auto-expiration with TTL indexes
   - Built-in verification methods
   - Attempt tracking

2. **Email Service** (`server/src/services/emailService.ts`)
   - SMTP email sending
   - Development mode (console logging)
   - Professional HTML email templates
   - Gmail support

3. **OTP Controller** (`server/src/controllers/otpController.ts`)
   - Send OTP
   - Verify OTP
   - Resend OTP
   - Rate limiting (3 per 10 minutes)
   - Cleanup expired OTPs

4. **API Routes** (`server/src/routes/otp.ts`)
   - `/api/otp/send` - Send OTP via email
   - `/api/otp/verify` - Verify OTP code
   - `/api/otp/resend` - Resend OTP
   - `/api/otp/cleanup` - Manual cleanup

### Frontend Components (Next.js)

1. **API Proxies** (Updated to use backend)
   - `/pages/api/auth/send-otp.ts`
   - `/pages/api/auth/verify-otp.ts`

## 🚀 How to Use

### 1. Environment Setup

#### Backend (.env in /server directory)
```env
# MongoDB (required)
MONGO_URI=mongodb://localhost:27017/supplyflow

# SMTP (optional - uses dev mode if not configured)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=noreply@supplyflow.com
```

#### Frontend (.env.local in /next directory)
```env
# Backend URL
NEXT_PUBLIC_BACKEND_URL=http://localhost:4000
```

### 2. Start the Servers

```bash
# From project root
npm run dev

# This starts both servers:
# - Next.js on http://localhost:3000
# - Backend on http://localhost:4000
```

### 3. Test OTP Endpoints

#### Send OTP
```bash
curl -X POST http://localhost:4000/api/otp/send \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","purpose":"login"}'
```

**Response (Dev Mode):**
```json
{
  "success": true,
  "message": "OTP generated (check server console in development)",
  "expiresIn": 300,
  "devMode": true,
  "otp": "123456"
}
```

#### Verify OTP
```bash
curl -X POST http://localhost:4000/api/otp/verify \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","otp":"123456","purpose":"login"}'
```

**Response:**
```json
{
  "success": true,
  "message": "OTP verified successfully"
}
```

### 4. Frontend Usage Example

```typescript
// Send OTP
const sendOTP = async (email: string) => {
  const response = await fetch('/api/auth/send-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, purpose: 'login' }),
  });
  
  const data = await response.json();
  
  if (data.success) {
    console.log('OTP sent!');
    // In dev mode, data.otp will contain the code
    if (data.devMode) {
      console.log('Dev OTP:', data.otp);
    }
  }
};

// Verify OTP
const verifyOTP = async (email: string, otp: string) => {
  const response = await fetch('/api/auth/verify-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, otp, purpose: 'login' }),
  });
  
  const data = await response.json();
  
  if (data.success) {
    console.log('OTP verified! User authenticated.');
    // Proceed with login
  } else {
    console.error('Verification failed:', data.error);
    if (data.attemptsLeft) {
      console.log(`Attempts remaining: ${data.attemptsLeft}`);
    }
  }
};
```

## 🔒 Security Features

1. **Rate Limiting**: Max 3 OTP requests per email per 10 minutes
2. **Attempt Tracking**: Max 5 verification attempts per OTP
3. **Auto-Expiration**: OTPs expire after 5 minutes
4. **One-Time Use**: OTPs cannot be reused after verification
5. **Secure Generation**: Cryptographic random number generation
6. **Email Validation**: Validates email format before sending

## 📊 OTP Purposes

The system supports multiple OTP purposes:
- `login` - User login verification
- `registration` - New account registration
- `password-reset` - Password reset flow
- `2fa` - Two-factor authentication

Specify purpose in the request:
```json
{
  "email": "user@example.com",
  "purpose": "password-reset"
}
```

## 🎨 Email Template

OTPs are sent in a beautiful, professional HTML email featuring:
- Gradient header design
- Large, clear OTP display
- Expiration warning
- Security tips
- Mobile-responsive layout

## 🧪 Development Mode

When SMTP credentials are not configured, the system runs in **development mode**:

- ✅ OTP logged to server console
- ✅ OTP included in API response
- ✅ No actual emails sent
- ✅ Perfect for testing

## 🌐 Production Mode

Configure SMTP credentials to enable production mode:

1. **Gmail Setup:**
   - Enable 2FA on Gmail account
   - Generate App Password (Google Account → Security → App passwords)
   - Use app password (not your regular password)

2. **Configure .env:**
   ```env
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-16-char-app-password
   ```

3. **Restart server**

Now OTPs will be sent via actual email!

## 📝 Error Handling

The system provides clear error messages:

| Error | Meaning | Solution |
|-------|---------|----------|
| "Email is required" | Missing email | Include email in request |
| "Too many OTP requests" | Rate limited | Wait 10 minutes |
| "OTP not found or expired" | OTP timed out | Request new OTP |
| "Invalid OTP" | Wrong code entered | Try again (max 5 attempts) |
| "Maximum verification attempts exceeded" | Too many failed tries | Request new OTP |
| "OTP not found or already used" | OTP already verified | Request new OTP |

## 🎯 Next Steps

### Integration with Login Flow

1. User enters email
2. Call `/api/auth/send-otp`
3. User receives OTP via email (or console in dev mode)
4. User enters OTP
5. Call `/api/auth/verify-otp`
6. On success, create user session/JWT token
7. Redirect to dashboard

### Example Login Component

```typescript
const [email, setEmail] = useState('');
const [otp, setOtp] = useState('');
const [step, setStep] = useState<'email' | 'otp'>('email');

const handleSendOTP = async () => {
  const res = await fetch('/api/auth/send-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, purpose: 'login' }),
  });
  
  if (res.ok) {
    setStep('otp');
    toast.success('OTP sent to your email!');
  }
};

const handleVerifyOTP = async () => {
  const res = await fetch('/api/auth/verify-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, otp, purpose: 'login' }),
  });
  
  if (res.ok) {
    toast.success('Login successful!');
    // Create session, redirect, etc.
  } else {
    const data = await res.json();
    toast.error(data.error);
  }
};
```

## 📚 Additional Resources

- **Full Documentation**: See `OTP_BACKEND_COMPLETE.md`
- **Test Script**: Run `test-otp.ps1` to test all endpoints
- **Email Setup Guide**: See documentation for Gmail configuration

## ✨ Summary

Your OTP backend is fully functional and ready to use! The system:

- ✅ Stores OTPs in MongoDB
- ✅ Sends emails via SMTP (or logs in dev mode)
- ✅ Has rate limiting and security features
- ✅ Auto-expires old OTPs
- ✅ Tracks verification attempts
- ✅ Provides clear error messages
- ✅ Works in both development and production

**Test it now:**
```bash
# Backend health check
http://localhost:4000/health

# Send OTP (check terminal for dev mode OTP)
curl -X POST http://localhost:4000/api/otp/send \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com"}'
```

Happy coding! 🎉
