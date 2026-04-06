# SMTP Email Configuration Guide

## 📧 Setting Up Email for OTP Delivery

This guide will help you configure SMTP email sending for OTP delivery in production.

## Development vs Production Mode

### 🔧 Development Mode (Current)
- **No SMTP configuration needed**
- OTPs are logged to the server console
- OTPs are displayed in the UI (amber box)
- OTPs are included in API responses
- Perfect for testing without email setup

### 🌐 Production Mode
- **Requires SMTP configuration**
- OTPs are sent via actual emails
- Professional HTML email templates
- No OTP in API responses (security)
- No OTP display in UI

## Gmail SMTP Setup (Recommended)

### Prerequisites
- Gmail account
- 2-Factor Authentication (2FA) enabled

### Step-by-Step Setup

#### 1. Enable 2-Factor Authentication

1. Go to your [Google Account](https://myaccount.google.com/)
2. Navigate to **Security**
3. Under "How you sign in to Google", click **2-Step Verification**
4. Follow the prompts to enable 2FA if not already enabled

#### 2. Generate App Password

1. Go to [App Passwords](https://myaccount.google.com/apppasswords)
   - Or: Google Account → Security → 2-Step Verification → App passwords
2. You may need to sign in again
3. Select **Mail** from the dropdown
4. Select **Other (Custom name)** for device
5. Enter a name like "SupplyFlow OTP"
6. Click **Generate**
7. **Copy the 16-character password** (shown like: `abcd efgh ijkl mnop`)

#### 3. Configure Backend Environment

Update `server/.env` file:

```env
# SMTP Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=abcdefghijklmnop  # 16-char app password (no spaces)
SMTP_FROM=noreply@yourdomain.com
```

**Important Notes:**
- Use the **16-character app password**, not your regular Gmail password
- Remove any spaces from the app password
- The `SMTP_FROM` can be any email address (it's just the sender name display)

#### 4. Configure Frontend Environment (Optional)

The frontend already has `NEXT_PUBLIC_BACKEND_URL=http://localhost:4000` in `.env.local`.

For production deployment, update this to your actual backend URL.

#### 5. Restart the Server

```bash
# From project root
npm run dev
```

Or restart just the backend:
```bash
npm run dev:backend
```

#### 6. Verify Configuration

Test sending an OTP:

```bash
curl -X POST http://localhost:4000/api/otp/send \
  -H "Content-Type: application/json" \
  -d '{"email":"your-test-email@gmail.com","purpose":"login"}'
```

**If configured correctly:**
- You'll receive an email at the specified address
- The response will NOT include the OTP
- `devMode: false` in the response

**If still in dev mode:**
- No email will be sent
- OTP will be in console
- `devMode: true` in the response
- Check that SMTP credentials are correct

## Alternative SMTP Providers

### SendGrid

```env
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=your-sendgrid-api-key
SMTP_FROM=noreply@yourdomain.com
```

### Mailgun

```env
SMTP_HOST=smtp.mailgun.org
SMTP_PORT=587
SMTP_USER=postmaster@your-domain.mailgun.org
SMTP_PASS=your-mailgun-smtp-password
SMTP_FROM=noreply@yourdomain.com
```

### Outlook/Office 365

```env
SMTP_HOST=smtp.office365.com
SMTP_PORT=587
SMTP_USER=your-email@outlook.com
SMTP_PASS=your-password
SMTP_FROM=your-email@outlook.com
```

### Custom SMTP Server

```env
SMTP_HOST=smtp.yourdomain.com
SMTP_PORT=587  # or 465 for secure
SMTP_USER=your-username
SMTP_PASS=your-password
SMTP_FROM=noreply@yourdomain.com
```

## Email Template Customization

The email template is located in `server/src/services/emailService.ts`.

You can customize:
- Colors and styling
- Company branding
- Email content
- Footer information

## Troubleshooting

### Issue: "Failed to send OTP email"

**Possible Causes:**
1. **Incorrect credentials**
   - Verify app password is correct
   - Ensure no spaces in password
   - Try regenerating app password

2. **2FA not enabled**
   - Enable 2FA on Gmail account
   - App passwords only work with 2FA enabled

3. **"Less secure app access" blocked**
   - Use App Password instead
   - Don't enable "less secure apps" (insecure)

4. **SMTP blocked by firewall**
   - Check if port 587 is open
   - Try port 465 with `secure: true`

5. **Gmail account suspended**
   - Check Gmail account status
   - Verify account is active

### Issue: Still in development mode

**Check:**
1. Environment variables are set in `server/.env` (not `next/.env.local`)
2. No typos in variable names
3. Server was restarted after adding variables
4. Variables are not commented out

### Issue: Email goes to spam

**Solutions:**
1. Use a custom domain email for `SMTP_FROM`
2. Set up SPF and DKIM records
3. Use a dedicated SMTP service (SendGrid, Mailgun)
4. Verify your domain with Gmail

### Issue: Email not received

**Check:**
1. Spam/junk folder
2. Email address is correct
3. SMTP credentials are valid
4. Check server logs for errors
5. Test with a different email address

## Security Best Practices

### 1. Environment Variables
- ✅ Never commit `.env` files to Git
- ✅ Use different credentials for dev/staging/production
- ✅ Rotate app passwords periodically
- ✅ Use environment variables, not hardcoded values

### 2. SMTP Credentials
- ✅ Use App Passwords, not account passwords
- ✅ Limit app password permissions
- ✅ Revoke unused app passwords
- ✅ Monitor for unauthorized access

### 3. Email Security
- ✅ Use SSL/TLS (port 587 or 465)
- ✅ Validate email addresses before sending
- ✅ Implement rate limiting (already done)
- ✅ Log email sending attempts

### 4. Production Checklist
- ✅ SMTP credentials configured
- ✅ Custom domain for `SMTP_FROM`
- ✅ SPF/DKIM records set up
- ✅ Test email delivery
- ✅ Monitor email bounce rates
- ✅ Set up email quota alerts

## Testing Checklist

### Development Mode Testing
- ✅ OTP appears in server console
- ✅ OTP displays in UI (amber box)
- ✅ OTP included in API response
- ✅ Verification works correctly

### Production Mode Testing
1. ✅ Send OTP to real email
2. ✅ Check email inbox (and spam)
3. ✅ Verify email template looks good
4. ✅ OTP not in API response
5. ✅ OTP not displayed in UI
6. ✅ Verification works with emailed OTP
7. ✅ Rate limiting works
8. ✅ Expiration works (5 minutes)

## Monitoring

### Metrics to Track
- Email delivery success rate
- Email bounce rate
- Average delivery time
- Failed sending attempts
- SMTP errors

### Logging
The email service logs:
- All email sending attempts
- Success/failure status
- Error messages
- Recipient email addresses

Check server logs for email-related issues:
```bash
# View recent logs
npm run dev:backend
```

## Rate Limits

### Gmail SMTP Limits
- **500 recipients per day** (free Gmail)
- **2,000 recipients per day** (Google Workspace)
- Rate limited if exceeded

### Application Limits (Our Implementation)
- **3 OTP requests per email per 10 minutes**
- **5 verification attempts per OTP**
- **OTPs expire after 5 minutes**

## Production Recommendations

For production deployment:

1. **Use a Dedicated Email Service**
   - SendGrid (99.9% uptime, better deliverability)
   - Mailgun (advanced analytics)
   - Amazon SES (scalable, cost-effective)

2. **Set Up Custom Domain**
   - Better deliverability
   - Professional appearance
   - Required for SPF/DKIM

3. **Configure DNS Records**
   - SPF record
   - DKIM record
   - DMARC policy

4. **Monitor Email Health**
   - Delivery rates
   - Bounce rates
   - Spam complaints
   - Blacklist status

5. **Implement Webhooks**
   - Track delivery status
   - Handle bounces
   - Process complaints

## Quick Reference

### Environment Variables Summary

```env
# Gmail (Recommended for Development/Small Scale)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=app-password-16-chars
SMTP_FROM=noreply@supplyflow.com

# MongoDB
MONGO_URI=mongodb://localhost:27017/supplyflow
```

### Test Commands

```bash
# Send OTP
curl -X POST http://localhost:4000/api/otp/send \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com"}'

# Verify OTP
curl -X POST http://localhost:4000/api/otp/verify \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","otp":"123456"}'
```

### Development vs Production Indicator

```javascript
// In API response
{
  "success": true,
  "message": "OTP sent successfully",
  "devMode": false,  // true = dev mode, false = production
  // "otp": "123456"  // Only present if devMode: true
}
```

## Support

For issues or questions:
1. Check server logs for error messages
2. Verify environment variables are set correctly
3. Test with Gmail first (easiest to set up)
4. Review troubleshooting section above
5. Check the OTP_BACKEND_COMPLETE.md documentation

## Summary

✅ **Development Mode (Current)**
- No configuration needed
- OTP in console and UI
- Perfect for testing

✅ **Production Mode Setup**
1. Enable 2FA on Gmail
2. Generate App Password
3. Update `server/.env`
4. Restart server
5. Test email delivery

✅ **Verification**
- Try sending OTP to real email
- Check `devMode: false` in response
- Verify email received

Your OTP system will automatically switch to production mode once SMTP credentials are configured! 🎉
