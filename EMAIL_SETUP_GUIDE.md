# 📧 Email OTP Configuration Guide

## ✅ SMTP Settings Added!

I've added SMTP configuration to your `.env.local` file. Now you need to configure it with your actual email credentials.

---

## 🚀 Quick Setup (Gmail - Recommended)

### **Step 1: Enable Gmail App Passwords**

1. **Go to your Google Account:**
   - Visit: https://myaccount.google.com/

2. **Enable 2-Step Verification:**
   - Go to: https://myaccount.google.com/security
   - Click "2-Step Verification"
   - Follow the steps to enable it (required for app passwords)

3. **Generate App Password:**
   - Go to: https://myaccount.google.com/apppasswords
   - Select app: **Mail**
   - Select device: **Windows Computer** (or Other)
   - Click "Generate"
   - Copy the **16-character password** (it looks like: `abcd efgh ijkl mnop`)

### **Step 2: Update .env.local**

Open: `d:\project\supplyflow\next\.env.local`

Replace these lines with your actual credentials:

```env
SMTP_USER=your-email@gmail.com        # Your Gmail address
SMTP_PASS=your-16-char-app-password   # The app password from Step 1
```

**Example:**
```env
SMTP_USER=john.doe@gmail.com
SMTP_PASS=abcdefghijklmnop
SMTP_FROM=noreply@supplyflow.com
```

### **Step 3: Restart the Server**

```bash
# Stop the current server (Ctrl+C in terminal)
# Then restart:
npm run dev
```

---

## 📧 Other Email Providers

### **Outlook/Hotmail:**
```env
SMTP_HOST=smtp-mail.outlook.com
SMTP_PORT=587
SMTP_USER=your-email@outlook.com
SMTP_PASS=your-password
```

### **Yahoo Mail:**
```env
SMTP_HOST=smtp.mail.yahoo.com
SMTP_PORT=587
SMTP_USER=your-email@yahoo.com
SMTP_PASS=your-app-password
```

### **Custom SMTP Server:**
```env
SMTP_HOST=mail.yourdomain.com
SMTP_PORT=587
SMTP_USER=noreply@yourdomain.com
SMTP_PASS=your-password
```

---

## 🧪 Testing After Configuration

1. **Restart the server** (important!)
2. Go to http://localhost:3000
3. Click "Sign up" or "Login"
4. Enter your email address
5. Click "Continue"
6. **Check your actual email inbox!** 📧
7. You should receive an email with the OTP code

---

## 🎨 What the Email Looks Like

Recipients will receive a beautiful email:

```
Subject: Your SupplyFlow Login OTP

┌─────────────────────────────┐
│  🔐 SupplyFlow Login        │
│      Verification           │
└─────────────────────────────┘

Hello,

You've requested to sign in to your SupplyFlow 
account. Please use the following One-Time 
Password (OTP) to complete your login:

┌─────────────┐
│   123456    │  ← Your OTP
└─────────────┘

This OTP will expire in 5 minutes.

If you didn't request this code, please ignore 
this email.

Best regards,
The SupplyFlow Team
```

---

## 🐛 Troubleshooting

### **Issue: "Authentication failed"**
- ✅ Make sure you're using an **App Password**, not your regular Gmail password
- ✅ Remove any spaces from the app password
- ✅ Enable "Less secure app access" (if using regular password)

### **Issue: "Connection timeout"**
- ✅ Check your internet connection
- ✅ Verify SMTP_HOST and SMTP_PORT are correct
- ✅ Check if your firewall is blocking port 587

### **Issue: Still showing in console**
- ✅ Restart the server after updating .env.local
- ✅ Make sure SMTP_USER and SMTP_PASS are set correctly
- ✅ Check for any typos in the .env.local file

### **Issue: Email goes to spam**
- ✅ This is normal for development
- ✅ Check your spam/junk folder
- ✅ For production, use a proper domain and DKIM/SPF records

---

## 🔒 Security Notes

⚠️ **IMPORTANT:**
- ✅ Never commit `.env.local` to Git (it's already in .gitignore)
- ✅ Use App Passwords, not your main email password
- ✅ Keep your SMTP credentials secure
- ✅ For production, use environment variables or secret management

---

## ✅ Verification Checklist

After configuration:

- [ ] Updated SMTP_USER with your email
- [ ] Updated SMTP_PASS with your app password
- [ ] Restarted the server
- [ ] Tested signup/login flow
- [ ] Received OTP email in inbox
- [ ] Successfully verified OTP
- [ ] Logged in successfully

---

## 🎉 You're Done!

Once configured, your OTP emails will be sent automatically to users' email addresses!

**Current File:** `d:\project\supplyflow\next\.env.local`

**Next Steps:**
1. Get your Gmail App Password
2. Update the .env.local file
3. Restart the server
4. Test it out!

---

**Need help?** Check the troubleshooting section above or let me know! 🚀
