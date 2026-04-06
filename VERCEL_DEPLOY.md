# SupplyFlow — Vercel Deployment Guide

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│  Vercel (Frontend + API Routes)                          │
│  next/   →   https://supplyflow.vercel.app              │
│              /api/*  (Next.js API Routes, proxy to ↓)   │
└──────────────────────┬──────────────────────────────────┘
                       │ BACKEND_URL (private)
                       ▼
┌─────────────────────────────────────────────────────────┐
│  Separate Host (Express Backend)                         │
│  server/ →  https://supplyflow-api.railway.app          │
│              /api/auth/*   OTP, login, register          │
│              /api/otp/*    OTP verification              │
│              /api/admin/*  admin settings                │
│              /api/purchase-orders/*                      │
│              /api/vendors/*                              │
└──────────────────────┬──────────────────────────────────┘
                       │ MONGO_URI
                       ▼
┌─────────────────────────────────────────────────────────┐
│  MongoDB Atlas   (Free M0 tier works fine)              │
└─────────────────────────────────────────────────────────┘
```

---

## Step 1 — Deploy the Backend (Express Server)

The Express backend CANNOT run on Vercel (it requires persistent Node.js).  
**Recommended options (all have free tiers):**

| Platform | Free Tier | Key Feature |
|----------|-----------|-------------|
| **Railway** | $5 credit/mo | Easiest, GitHub deploy |
| **Render**  | 512MB RAM  | Sleeps after inactivity |
| **Fly.io**  | 3 shared VMs | Always-on |

### Deploy to Railway (Recommended)
```bash
# 1. Install Railway CLI
npm install -g @railway/cli

# 2. Login
railway login

# 3. From the server/ directory
cd server
railway init
railway up

# 4. Add environment variables in Railway dashboard:
#    MONGO_URI     = your MongoDB Atlas connection string
#    ALLOWED_ORIGIN = https://your-app.vercel.app
#    PORT          = 4000 (Railway auto-sets this, but set it anyway)
#    SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM
```

---

## Step 2 — Set Up MongoDB Atlas

1. Go to https://cloud.mongodb.com → Create a free **M0** cluster
2. **Database Access** → Add user with username + password
3. **Network Access** → Add IP `0.0.0.0/0` (allow all, for hosted backends)
4. Click **Connect** → **Drivers** → Copy the connection string:
   ```
   mongodb+srv://<user>:<password>@<cluster>.mongodb.net/supplyflow?retryWrites=true&w=majority
   ```

---

## Step 3 — Deploy the Frontend to Vercel

### Option A — Vercel CLI
```bash
npm i -g vercel
cd next/
vercel --prod
```

### Option B — Vercel Dashboard (Recommended)
1. Push your code to GitHub
2. Go to https://vercel.com/new → Import your repository
3. **Configure project:**
   - Framework: **Next.js** (auto-detected)
   - Root Directory: `next/`
   - Build Command: `npm run build`
   - Install Command: `npm install`
4. Click **Deploy**

---

## Step 4 — Configure Environment Variables on Vercel

In Vercel Dashboard → Project → **Settings** → **Environment Variables**:

| Variable | Value | Environments |
|----------|-------|--------------|
| `BACKEND_URL` | `https://your-backend.railway.app` | Production, Preview |
| `NEXT_PUBLIC_BACKEND_URL` | `https://your-backend.railway.app` | Production, Preview |
| `MONGO_URI` | `mongodb+srv://...` | Production, Preview |
| `GEMINI_API_KEY` | `your_gemini_key` | Production, Preview |
| `AUTH_SESSION_SECRET` | `32+ char random string` | Production, Preview |
| `APP_BASE_URL` | `https://your-app.vercel.app` | Production |

> **⚠️ Important:** Set `BACKEND_URL` (private) for server-side API proxies AND  
> `NEXT_PUBLIC_BACKEND_URL` (public) for client-side hooks like `useAdminSettings`.

### Generate a strong AUTH_SESSION_SECRET:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## Step 5 — Update Backend CORS

After deploying the frontend, update your backend's `ALLOWED_ORIGIN`:

```bash
# In Railway / Render dashboard, update env var:
ALLOWED_ORIGIN=https://your-exact-app-name.vercel.app
```

---

## Final Checklist Before Going Live

- [ ] `BACKEND_URL` set in Vercel env vars (private, for API proxies)
- [ ] `NEXT_PUBLIC_BACKEND_URL` set in Vercel env vars (client-side hooks)  
- [ ] `MONGO_URI` set and Atlas network access allows backend IP
- [ ] `GEMINI_API_KEY` set (for AI Insights feature)
- [ ] `AUTH_SESSION_SECRET` is a long random string (not "123456789")
- [ ] Backend `ALLOWED_ORIGIN` matches your Vercel deployment URL exactly
- [ ] SMTP credentials configured in backend `.env` for OTP emails
- [ ] Dev bypass removed from Admin page ✅ (already done)
- [ ] OTP display hidden in production ✅ (already done)
- [ ] Production build passes ✅ (`npm run build` exits 0)

---

## Local Development

```bash
# Terminal 1 — Backend
cd server
cp .env.example .env   # then fill in MONGO_URI and SMTP_*
npm install
npm run dev            # runs on http://localhost:4000

# Terminal 2 — Frontend
cd next
cp .env.example .env.local   # then fill in values
npm install
npm run dev            # runs on http://localhost:3000
```

### Default Accounts (after seeding)
To create an admin account, register with any email and then visit:
```
MongoDB → supplyflow.users → update role to "super_admin"
```

---

## Troubleshooting

| Problem | Likely Cause | Fix |
|---------|-------------|-----|
| OTP emails not sending | SMTP config wrong | Check server `.env` SMTP_PASS — use Gmail App Password (16 chars, no spaces) |
| Admin panel shows loading forever | Backend unreachable | Check `BACKEND_URL` env var; verify backend is running |
| "Cannot connect to database" | Wrong MONGO_URI | Check Atlas network access; verify credentials |
| Login fails after valid OTP | CORS blocked | Set `ALLOWED_ORIGIN` in backend to match frontend URL |
| Gemini AI Insights empty | Missing API key | Set `GEMINI_API_KEY` in Vercel env vars |
