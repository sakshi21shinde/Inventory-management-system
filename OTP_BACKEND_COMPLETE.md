# OTP Backend Implementation Guide

## Overview

This document describes the complete OTP (One-Time Password) backend implementation for SupplyFlow. The system provides secure, MongoDB-backed OTP generation, verification, and management with email delivery.

## Architecture

### Components

1. **OTP Model** (`server/src/models/OTP.ts`)
   - MongoDB schema for storing OTPs
   - Auto-expiration using TTL indexes
   - Attempt tracking and verification methods

2. **Email Service** (`server/src/services/emailService.ts`)
   - Handles email sending via SMTP
   - Development mode (console logging)
   - Production mode (actual email sending)
   - Professional HTML email templates

3. **OTP Controller** (`server/src/controllers/otpController.ts`)
   - Business logic for OTP operations
   - Rate limiting (3 OTPs per 10 minutes)
   - Secure OTP generation using crypto
   - Comprehensive error handling

4. **OTP Routes** (`server/src/routes/otp.ts`)
   - API endpoints for OTP operations

5. **Next.js API Routes** (Proxy to backend)
   - `/pages/api/auth/send-otp.ts`
   - `/pages/api/auth/verify-otp.ts`

## Database Schema

### OTP Collection

```typescript
{
  email: string,           // User's email (lowercase, indexed)
  otp: string,             // 6-digit OTP code
  purpose: enum,           // 'login' | 'registration' | 'password-reset' | '2fa'
  attempts: number,        // Number of verification attempts (default: 0)
  maxAttempts: number,     // Maximum allowed attempts (default: 5)
  expiresAt: Date,         // Expiration timestamp (5 minutes)
  verified: boolean,       // Whether OTP has been verified
  createdAt: Date,         // Creation timestamp
  updatedAt: Date          // Last update timestamp
}
```

### Indexes

- `{ email: 1, purpose: 1, verified: 1 }` - Compound index for queries
- `{ expiresAt: 1 }` - TTL index (auto-delete expired documents)

## API Endpoints

### 1. Send OTP

**Endpoint:** `POST /api/otp/send`

**Request Body:**
```json
{
  "email": "user@example.com",
  "purpose": "login"  // Optional: 'login' | 'registration' | 'password-reset' | '2fa'
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "OTP sent successfully to your email",
  "expiresIn": 300,  // seconds
  "devMode": false
}
```

**Development Mode Response:**
```json
{
  "success": true,
  "message": "OTP generated (check server console in development)",
  "expiresIn": 300,
  "devMode": true,
  "otp": "123456"  // Only in development!
}
```

**Error Responses:**
- `400` - Invalid email or purpose
- `429` - Too many requests (rate limited)
- `500` - Server error

### 2. Verify OTP

**Endpoint:** `POST /api/otp/verify`

**Request Body:**
```json
{
  "email": "user@example.com",
  "otp": "123456",
  "purpose": "login"  // Optional: 'login' | 'registration' | 'password-reset' | '2fa'
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "OTP verified successfully"
}
```

**Error Responses:**
- `400` - Invalid OTP, expired, or not found
  ```json
  {
    "success": false,
    "error": "Invalid OTP",
    "attemptsLeft": 3
  }
  ```
- `500` - Server error

### 3. Resend OTP

**Endpoint:** `POST /api/otp/resend`

Same as `/api/otp/send`

### 4. Cleanup Expired OTPs

**Endpoint:** `DELETE /api/otp/cleanup`

Manual cleanup endpoint (automatic cleanup also happens via TTL index)

**Response:**
```json
{
  "success": true,
  "message": "Cleaned up 5 expired OTPs",
  "deletedCount": 5
}
```

## Features

### Security Features

1. **Secure OTP Generation**
   - Uses cryptographic random bytes
   - 6-digit numeric codes
   - Unpredictable and unique

2. **Rate Limiting**
   - Maximum 3 OTP requests per email per 10 minutes
   - Prevents spam and abuse

3. **Attempt Tracking**
   - Maximum 5 verification attempts per OTP
   - Tracks failed attempts
   - Prevents brute force attacks

4. **Auto-Expiration**
   - OTPs expire after 5 minutes
   - MongoDB TTL index automatically deletes expired documents
   - Prevents stale data accumulation

5. **One-Time Use**
   - OTP marked as verified after successful use
   - Cannot be reused
   - Previous unverified OTPs invalidated when new one is sent

### Email Features

1. **Development Mode**
   - Logs OTP to console instead of sending email
   - Activates when SMTP credentials not configured
   - Returns OTP in API response for testing

2. **Production Mode**
   - Sends professional HTML emails via SMTP
   - Beautiful gradient design
   - Clear security warnings
   - Responsive layout

3. **Email Template Includes:**
   - OTP code in large, clear format
   - Expiration warning
   - Security tips
   - Support contact information

## Environment Variables

### Backend Server (.env)

```env
# SMTP Configuration (Gmail example)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=noreply@supplyflow.com

# MongoDB
MONGO_URI=mongodb://localhost:27017/supplyflow

# Server
PORT=4000
```

### Next.js Frontend (.env.local)

```env
# Backend API URL
NEXT_PUBLIC_BACKEND_URL=http://localhost:4000
```

## Gmail Setup (For Production)

1. **Enable 2-Factor Authentication** on your Gmail account

2. **Generate App Password:**
   - Go to Google Account Settings
   - Security → 2-Step Verification → App passwords
   - Generate password for "Mail" app
   - Use this password as `SMTP_PASS`

3. **Configure Environment Variables:**
   ```env
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-16-char-app-password
   SMTP_FROM=noreply@yourdomain.com
   ```

## Usage Examples

### Client-Side (Next.js)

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
    console.log('OTP verified!');
    // Proceed with login
  } else {
    console.error('Verification failed:', data.error);
    if (data.attemptsLeft !== undefined) {
      console.log(`Attempts remaining: ${data.attemptsLeft}`);
    }
  }
};
```

## Error Handling

### Common Errors

1. **"Email is required"**
   - Missing email in request

2. **"Too many OTP requests"**
   - Rate limit exceeded (3 requests per 10 minutes)
   - Wait 10 minutes or use cleanup endpoint

3. **"OTP not found or expired"**
   - OTP expired (5 minutes)
   - OTP already used
   - Request new OTP

4. **"Invalid OTP"**
   - Wrong OTP entered
   - Check attempts remaining

5. **"Maximum verification attempts exceeded"**
   - 5 failed attempts
   - Request new OTP

6. **"Failed to send OTP email"**
   - SMTP configuration error
   - Check environment variables
   - Verify Gmail app password

## Best Practices

1. **Always Validate Email Format**
   ```typescript
   const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
   if (!emailRegex.test(email)) {
     // Invalid email
   }
   ```

2. **Implement Client-Side Rate Limiting**
   - Disable "Send OTP" button for cooldown period
   - Show countdown timer

3. **Clear Error Messages**
   - Show user-friendly error messages
   - Indicate attempts remaining

4. **Secure OTP Input**
   - Use numeric input field
   - Auto-submit on 6 digits
   - Clear on error

5. **Testing in Development**
   - Use development mode (no SMTP config)
   - OTP printed to console and returned in API response

## Monitoring & Maintenance

### Recommended Monitoring

1. **Track OTP Metrics:**
   - Send success rate
   - Verification success rate
   - Failed attempt patterns

2. **Monitor Email Delivery:**
   - SMTP errors
   - Bounce rates
   - Delivery times

3. **Database Health:**
   - OTP collection size
   - Index performance
   - TTL cleanup effectiveness

### Maintenance Tasks

1. **Regular Cleanup** (automated via TTL index)
   - Expired OTPs auto-deleted
   - Manual cleanup available via API

2. **Review Rate Limits**
   - Adjust based on usage patterns
   - Monitor for abuse

3. **Email Template Updates**
   - Keep security messaging current
   - Test across email clients

## Troubleshooting

### OTP Not Received

1. Check spam/junk folder
2. Verify SMTP configuration
3. Check server logs for errors
4. Test in development mode first

### "Connection Refused" to Backend

1. Ensure backend server is running (`npm run dev:backend`)
2. Check `NEXT_PUBLIC_BACKEND_URL` in `.env.local`
3. Verify port 4000 is available

### Database Errors

1. Ensure MongoDB is running
2. Check `MONGO_URI` in `.env`
3. Verify network connectivity

## Testing

### Development Mode Testing

```bash
# Start both servers
npm run dev

# Send OTP (check console for code)
curl -X POST http://localhost:3000/api/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com"}'

# Verify OTP (use code from console)
curl -X POST http://localhost:3000/api/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","otp":"123456"}'
```

### Production Mode Testing

Configure SMTP variables and test with real email addresses.

## Migration from In-Memory Storage

The old implementation used `Map<string, OTP>` in memory, which:
- ❌ Lost data on server restart
- ❌ Didn't work in multi-instance deployments
- ❌ Had no persistence

The new MongoDB-based implementation:
- ✅ Persists data across restarts
- ✅ Works in clustered environments
- ✅ Auto-cleanup with TTL indexes
- ✅ Comprehensive audit trail
- ✅ Better security features

## Future Enhancements

1. **SMS OTP Support**
   - Add Twilio/SMS gateway integration
   - Multi-channel verification

2. **Analytics Dashboard**
   - OTP usage statistics
   - Fraud detection

3. **Custom Expiration Times**
   - Per-purpose expiration settings
   - Configurable attempt limits

4. **Webhook Support**
   - Notify on suspicious activity
   - Integration with monitoring tools

## Summary

The OTP backend is now fully functional with:
- ✅ MongoDB persistence
- ✅ Secure OTP generation
- ✅ Email delivery (SMTP)
- ✅ Rate limiting
- ✅ Attempt tracking
- ✅ Auto-expiration
- ✅ Development mode
- ✅ Comprehensive error handling
- ✅ Professional email templates

All endpoints are ready to use for implementing 2FA, login verification, password reset, and other authentication flows.
