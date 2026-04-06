# Authentication Flow - SupplyFlow

## 🔐 Complete Authentication Flow

### When You Open `localhost:3000`

```
User opens localhost:3000
          ↓
    [Root Page /]
          ↓
  Check Authentication Status
          ↓
     ┌────┴────┐
     │         │
   YES        NO
     │         │
     ↓         ↓
/app/dashboard  /login
(User Panel)   (Auth Page)
```

## Detailed Flow Diagram

### 1. **Opening the Application**
```
localhost:3000 → / (Root Page)
```

### 2. **Authentication Check**
The app checks if you're logged in using `AuthContext`:
- ✅ **If Logged In**: Redirect to `/app/dashboard` (User Panel)
- ❌ **If Not Logged In**: Redirect to `/login` (Authentication Page)

### 3. **Login Page** (`/login`)
- Shows **Login** and **Register** tabs
- User can:
  - **Login** with existing credentials
  - **Register** as a new user
- After successful authentication → Redirect to `/app/dashboard`

### 4. **User Panel** (`/app`)
- Protected route - requires authentication
- Shows the full application (Dashboard, Inventory, Settings, etc.)
- If not logged in, automatically redirects back to `/login`

## Page Routes

| Route | Purpose | Auth Required | Redirects To |
|-------|---------|---------------|--------------|
| `/` | Root - Auto redirects | - | `/login` or `/app` |
| `/login` | Authentication page | No | `/app` (after login) |
| `/app` | User workspace | Yes | `/login` (if not auth) |
| `/app/dashboard` | Dashboard | Yes | `/login` (if not auth) |
| `/app/inventory` | Inventory management | Yes | `/login` (if not auth) |
| `/app/settings` | Settings page | Yes | `/login` (if not auth) |
| `/admin` | Admin panel | Yes | `/login` (if not auth) |

## Authentication Protection

### Protected Components
All these routes automatically redirect to login if not authenticated:
- ✅ `/app/*` - All user panel pages
- ✅ `/admin` - Admin panel
- ✅ Root `/` - Redirects based on auth status

### Public Routes
These routes are accessible without login:
- ✅ `/login` - Login/Register page
- ✅ `/examples/*` - Example pages (if any)

## User Experience Flow

### First-Time User
```
1. Open localhost:3000
2. Redirected to /login automatically
3. Click "Register" tab
4. Fill in registration form
5. Submit → Logged in
6. Redirected to /app/dashboard
7. See full application
```

### Returning User (Not Logged In)
```
1. Open localhost:3000
2. Redirected to /login
3. Enter credentials
4. Submit → Logged in
5. Redirected to /app/dashboard
```

### Returning User (Already Logged In)
```
1. Open localhost:3000
2. Authentication detected
3. Redirected to /app/dashboard directly
4. No need to login again!
```

## Session Persistence

Your login session is saved in:
- **Browser Storage**: `localStorage`
- **Persists**: Across page refreshes and browser restarts
- **Logout**: Manually click "Logout" button in user menu

## Code Implementation

### Root Page (`/pages/index.tsx`)
```typescript
const { isAuthenticated, isLoading } = useAuth();

useEffect(() => {
  if (!isLoading) {
    if (isAuthenticated) {
      router.push('/app');      // Go to user panel
    } else {
      router.push('/login');    // Go to login page
    }
  }
}, [isAuthenticated, isLoading]);
```

### App Page (`/src/App.tsx`)
```typescript
const { isAuthenticated, isLoading } = useAuth();

useEffect(() => {
  if (!isLoading && !isAuthenticated) {
    router.push('/login');      // Redirect to login
  }
}, [isAuthenticated, isLoading]);
```

### Login Page (`/pages/login.tsx`)
```typescript
useEffect(() => {
  if (isAuthenticated && !isLoading) {
    router.push('/app');        // Redirect to app after login
  }
}, [isAuthenticated, isLoading]);
```

## Testing the Flow

### Test 1: Fresh Start
1. Clear browser storage/cookies
2. Open `localhost:3000`
3. ✅ Should see Login page immediately

### Test 2: After Login
1. Login with credentials
2. ✅ Should see Dashboard
3. Refresh the page
4. ✅ Should stay on Dashboard (session persists)

### Test 3: Direct URL Access
1. Try to go to `localhost:3000/app/settings` (while logged out)
2. ✅ Should redirect to login page
3. After login → redirected back to settings

### Test 4: Logout
1. Click user profile → Logout
2. ✅ Redirected to login page
3. Try to access `localhost:3000/app`
4. ✅ Redirected to login page

## Benefits

✅ **Secure**: No access to app without authentication  
✅ **User-Friendly**: Automatic redirects, no manual navigation  
✅ **Persistent**: Login session survives page refreshes  
✅ **Clean**: Single entry point at root `/`  
✅ **Protected**: All sensitive routes require authentication  

---

**Last Updated**: January 8, 2026  
**Status**: ✅ Fully Implemented
