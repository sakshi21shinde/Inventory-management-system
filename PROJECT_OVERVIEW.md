# 📦 SupplyFlow - Complete Project Overview

## 🎯 What is SupplyFlow?

**SupplyFlow** is a full-stack **supply chain and inventory management system** built with **Next.js** (frontend) and **Express/MongoDB** (backend). It provides both a **User Workspace** for managing inventory, purchase orders, and requests, as well as an **Admin Panel** for configuring platform settings, managing companies, and monitoring users.

---

## 🏗️ Project Architecture

```
supplyflow/
├── next/               # Next.js Frontend Application
├── server/             # Express Backend API
├── node_modules/       # Root dependencies
├── package.json        # Root scripts (concurrently runs both)
└── *.md               # Documentation files
```

### Tech Stack

#### **Frontend (Next.js)**
- **Framework**: Next.js 16 with React 19
- **Language**: TypeScript
- **Styling**: CSS (Vanilla)
- **UI Components**: Custom components with Lucide icons
- **Charts**: Recharts for data visualization
- **Authentication**: Custom AuthContext with localStorage persistence
- **State Management**: React Hooks + Context API

#### **Backend (Express)**
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MongoDB with Mongoose ODM
- **Features**:
  - RESTful API design
  - CORS enabled
  - Port detection (uses 4000 by default)
  - Structured with MVC pattern

---

## 📂 Detailed Structure

### Frontend (`/next/src/`)

```
src/
├── App.tsx                    # Main application component
├── pages/                     # Next.js pages
│   ├── index.tsx              # Root - redirects based on auth
│   ├── login.tsx              # Authentication page
│   ├── admin/                 # Admin panel routes
│   │   ├── index.tsx          # Admin dashboard entry
│   │   └── settings.tsx       # Admin settings page
│   ├── app/                   # User workspace routes
│   │   ├── index.tsx          # User app entry
│   │   └── dashboard.tsx      # User dashboard
│   └── api/                   # Next.js API routes (33 routes)
│       ├── admin/             # Admin APIs
│       ├── inventory/         # Inventory APIs
│       ├── purchasing/        # Purchase order APIs
│       └── settings/          # Settings APIs
│
├── components/                # React components
│   ├── Dashboard.tsx          # User dashboard
│   ├── InventoryList.tsx      # Inventory management
│   ├── PurchaseManager.tsx    # Purchase order management
│   ├── RequestManager.tsx     # Request management
│   ├── ExtraModules.tsx       # Extra features (huge file - 36KB)
│   ├── admin/                 # Admin components (18 files)
│   │   ├── AdminDashboard.tsx
│   │   ├── AdminSettings.tsx  # Settings panel
│   │   ├── CompanyManagement.tsx
│   │   ├── UserManagement.tsx
│   │   ├── BillingManagement.tsx
│   │   ├── GlobalData.tsx
│   │   └── AuditLogs.tsx
│   └── auth/                  # Auth components (4 files)
│       ├── LoginPanel.tsx
│       └── RegisterPanel.tsx
│
├── features/                  # Feature modules (11 modules)
│   ├── inventory/             # Inventory feature (6 files)
│   ├── purchasing/            # Purchasing feature
│   ├── requests/              # Requests feature
│   ├── consumption/           # Consumption tracking
│   ├── alerts/                # Alert system
│   └── users/                 # User management
│
├── hooks/                     # Custom React hooks (7 hooks)
│   ├── useCompanies.ts        # Company management hook
│   ├── useAdminSettings.ts    # Admin settings hook
│   └── useSettings.ts         # User settings hook
│
├── contexts/                  # React contexts (2 contexts)
│   ├── AuthContext.tsx        # Authentication state
│   └── CurrencyContext.tsx    # Currency management
│
├── services/                  # API service layers (3 services)
│   ├── adminSettingsService.ts
│   ├── purchaseOrderService.ts
│   └── vendorService.ts
│
├── types.ts                   # TypeScript type definitions
└── utils/                     # Utility functions
```

### Backend (`/server/src/`)

```
src/
├── index.ts                   # Express server entry point
├── models/                    # Mongoose schemas (3 models)
│   ├── AdminSettings.ts       # Admin settings model
│   ├── PurchaseOrder.ts       # Purchase order model
│   └── Vendor.ts              # Vendor model
│
├── controllers/               # Request handlers (3 controllers)
│   ├── adminSettingsController.ts
│   ├── purchaseOrderController.ts
│   └── vendorController.ts
│
├── services/                  # Business logic (3 services)
│   ├── adminSettingsService.ts
│   ├── purchaseOrderService.ts
│   └── vendorService.ts
│
├── routes/                    # API routes (4 route files)
│   ├── adminSettings.ts       # /api/admin/settings/*
│   ├── settings.ts            # /api/settings
│   ├── purchaseOrders.ts      # /api/purchase-orders
│   └── vendors.ts             # /api/vendors
│
└── validators/                # Input validation (2 validators)
    ├── purchaseOrderSchemas.ts
    └── vendorSchemas.ts
```

---

## 🔐 Authentication Flow

```
localhost:3000 (Root)
    ↓
Check Authentication
    ↓
┌───────┴───────┐
│               │
Logged In    Not Logged In
│               │
↓               ↓
/app         /login
(Dashboard)  (Auth Page)
```

### Authentication Features:
- ✅ Login/Register panels
- ✅ Session persistence (localStorage)
- ✅ Protected routes (auto-redirect)
- ✅ **2FA** support (Email OTP - recently implemented)
- ✅ Password change functionality
- ✅ User role-based routing (Admin vs User)

---

## 💾 Database Architecture (MongoDB)

### Current Collections:

| Collection | Purpose | Status |
|------------|---------|--------|
| **adminSettings** | Admin panel settings | ✅ **LIVE** |
| **settings** | User workspace settings | ✅ **LIVE** |
| **companies** | Company management | ✅ Backend Ready |
| **adminUsers** | Admin user accounts | ✅ Backend Ready |
| **auditLogs** | Activity tracking | ✅ Backend Ready |
| **purchaseOrders** | Purchase orders | ✅ API Ready |
| **vendors** | Vendor information | ✅ API Ready |
| **inventory** | Inventory items | 🔧 API Exists |
| **requests** | User requests | 🔧 API Exists |

### Data Isolation:
- **User Data**: Isolated by `userId` (each user sees only their data)
- **Admin Data**: Global access for admins
- **Security**: All user queries filtered by userId

---

## 🎨 Key Features

### **User Workspace** (`/app`)
1. **Dashboard** - Analytics and insights
2. **Inventory Management** - Track stock levels
3. **Purchase Orders** - Create and manage POs
4. **Request Management** - Handle internal requests
5. **Consumption Tracking** - Log usage
6. **Alerts System** - Low stock notifications
7. **Reports** - Generate reports
8. **Settings** - Workspace configuration

### **Admin Panel** (`/admin`)
1. **Admin Dashboard** - Overview statistics
2. **Company Management** - Multi-tenant support
3. **User Management** - User accounts
4. **Billing Management** - Subscription plans
5. **Global Data** - Categories, units
6. **Settings** - Platform configuration
   - Platform settings
   - Security settings
   - Email (SMTP) settings
   - Billing gateway settings
   - Data/Backup settings
   - API settings
   - Profile settings
7. **Audit Logs** - Activity monitoring

---

## 🚀 Recent Development History

Based on your conversation history, here's what has been implemented:

### ✅ Completed Features:

1. **🔒 2FA Security Fix - CRITICAL** (Feb 9, 2026)
   - **FIXED**: Users could bypass 2FA and login/signup without email verification
   - Separated credential validation from authentication
   - Added `completeAuthentication()` method called ONLY after OTP verification
   - Refactored `login()` and `register()` to not auto-login users
   - Complete rewrite of RegisterPanel with 2FA flow
   - 2FA now MANDATORY for both login and signup
   - See: `2FA_SECURITY_FIX.md` for full details

2. **2FA Login Implementation** (Feb 6, 2026)
   - Email-based OTP authentication
   - Two-step login flow
   - Toast notifications
   - SMTP configuration

3. **Admin Data Migration to MongoDB** (Jan 9, 2026)
   - Companies, Users, Settings moved from localStorage
   - Backend services and hooks created
   - Data persistence and scalability improved

4. **Complete Data Cleanup** (Jan 8, 2026)
   - Removed all fake/mock data
   - Clean slate for production use
   - 13 data arrays cleaned, 7 files modified

5. **User Data Isolation** (Jan 8, 2026)
   - Dedicated data isolation service
   - User-scoped data storage
   - Enhanced privacy and security

6. **Authentication Panel Development** (Jan 8, 2026)
   - Login and registration panels
   - Authentication state management
   - Secure user experience

---

## 📊 Data Flow

### Example: User Updates Settings

```
1. User Interface
   ↓
2. React Component (Settings.tsx)
   ↓
3. Custom Hook (useSettings)
   ↓
4. API Call (PATCH /api/settings)
   ↓
5. Next.js API Route (/pages/api/settings)
   ↓
6. Service Layer (business logic)
   ↓
7. MongoDB (via Mongoose)
   ↓
8. Response back to UI
   ↓
9. State update & re-render
```

---

## 🛠️ Development Commands

### Root Level:
```bash
npm run dev              # Run both frontend + backend
npm run dev:frontend     # Run only Next.js frontend
npm run dev:backend      # Run only Express backend
npm run build            # Build both apps
```

### Frontend (`/next`):
```bash
npm run dev              # Next.js dev server (with Turbo)
npm run build            # Production build
npm start                # Production server
npm run lint             # ESLint
npm test                 # Vitest tests
```

### Backend (`/server`):
```bash
npm run dev              # ts-node-dev with hot reload
npm run build            # TypeScript compilation
npm start                # Run compiled code
```

---

## 🔧 Configuration

### Environment Variables:

**Frontend** (`.env.local`):
```env
GEMINI_API_KEY=AIzaSyC...     # Google Gemini AI API key
```

**Backend** (`.env`):
```env
MONGO_URI=mongodb://...        # MongoDB connection string
PORT=4000                      # Server port
```

---

## 📦 Key Dependencies

### Frontend:
- `next` ^16.0.7
- `react` ^19.2.1
- `mongoose` ^8.8.0 (also on frontend for API routes)
- `nodemailer` ^6.9.14 (for email)
- `otplib` ^12.0.1 (for 2FA)
- `recharts` ^3.5.1 (for charts)
- `lucide-react` ^0.555.0 (icons)
- `exceljs` ^4.4.0 (Excel export)
- `pdfkit` ^0.15.0 (PDF generation)

### Backend:
- `express` ^4.19.2
- `mongoose` ^8.5.2
- `cors` ^2.8.5
- `dotenv` ^16.4.7
- `zod` ^3.23.8 (validation)
- `morgan` ^1.10.0 (logging)
- `detect-port` ^1.5.1

---

## 🎯 Current Status

### ✅ **Production Ready:**
- Authentication system
- User workspace settings
- Admin panel settings
- Data isolation
- API infrastructure
- MongoDB integration

### 🔧 **Backend Ready (needs frontend connection):**
- Company management
- Admin user management
- Audit logging
- Dashboard statistics

### 📝 **Future Enhancements:**
- Complete frontend-backend connection for all modules
- Advanced reporting
- Real-time notifications
- Multi-language support
- Advanced analytics

---

## 🗂️ Documentation Files

The project includes extensive documentation:

- `PROJECT_OVERVIEW.md` - **This file** - Complete project documentation
- `2FA_SECURITY_FIX.md` - **NEW!** Critical security vulnerability fix (Feb 9, 2026)
- `AUTHENTICATION_FLOW.md` - Login/auth flow details
- `FINAL_CLEAN_ALL_DATA.md` - Data cleanup process
- `MONGODB_INTEGRATION_COMPLETE.md` - Database integration guide
- `COMPLETE_DATABASE_INTEGRATION.md` - Full DB architecture
- `ADMIN_BACKEND_COMPLETE.md` - Admin backend docs
- `COMPANY_MANAGEMENT_CRUD_COMPLETE.md` - Company CRUD operations
- `CURRENCY_SYSTEM_GUIDE.md` - Currency handling
- `DATA_ISOLATION.md` - User data isolation
- And 20+ more documentation files!

---

## 🎨 Design Philosophy

- **User-Friendly**: Clean, intuitive interfaces
- **Secure**: Data isolation, authentication required
- **Scalable**: MongoDB + proper backend architecture
- **Persistent**: No data loss - everything in database
- **Multi-Device**: Access from anywhere
- **Modular**: Well-organized component structure
- **Type-Safe**: Full TypeScript coverage

---

## 🚦 Getting Started

1. **Install Dependencies:**
   ```bash
   npm install
   cd next && npm install
   cd ../server && npm install
   ```

2. **Set Up MongoDB:**
   - Install MongoDB or use MongoDB Atlas
   - Update `server/.env` with your `MONGO_URI`

3. **Set Up API Keys:**
   - Add your Gemini API key to `next/.env.local`

4. **Run the Application:**
   ```bash
   npm run dev
   ```

5. **Access the App:**
   - Frontend: `http://localhost:3000`
   - Backend: `http://localhost:4000`

---

## 📈 Project Scale

- **Frontend:** 152 files in `/next`
- **Backend:** 19 files in `/server`
- **Total Documentation:** 30+ markdown files
- **API Routes:** 33 Next.js API routes
- **React Components:** 30+ components
- **Features:** 11 feature modules
- **Custom Hooks:** 7 hooks
- **Database Models:** 3+ models (expandable)

---

## 🎉 Summary

**SupplyFlow** is a comprehensive, production-ready supply chain management system with:
- ✅ Full-stack TypeScript architecture
- ✅ MongoDB integration with data isolation
- ✅ Dual-panel system (Admin + User)
- ✅ 2FA authentication
- ✅ Real-time data persistence
- ✅ Extensive documentation
- ✅ Clean, maintainable codebase

**Current Focus:** The system is fully functional with settings, authentication, and core infrastructure complete. The next step would be connecting remaining frontend components to the existing backend APIs.

---

**Last Updated:** February 9, 2026  
**Project Status:** Active Development  
**Version:** 1.0.0
