# Currency Panel Backend - Quick Reference

## 🚀 Quick Start

### 1. Ensure MongoDB is running
```bash
# Check your .env.local file has:
MONGO_URI=mongodb://localhost:27017/supplyflow
```

### 2. The API is already available at:
```
GET    /api/settings        # Get current settings
PUT    /api/settings        # Create/update all settings
PATCH  /api/settings        # Update specific fields
```

### 3. Use in your code:
```typescript
import { useSettings } from '@/hooks/useSettings';

const { settings, updateSettings } = useSettings();

// Change currency
await updateSettings({ currency: 'INR' });
```

## 📋 Supported Currencies

| Currency | Code | Symbol | Status |
|----------|------|--------|--------|
| US Dollar | USD | $ | ✅ Supported |
| Indian Rupee | INR | ₹ | ✅ Supported |
| Euro | EUR | € | ❌ Removed |
| UAE Dirham | AED | د.إ | ❌ Removed |

## 🔧 Component Usage

### Standard Mode (localStorage only)
```tsx
<PlatformConfig
  value={settings}
  onChange={updateSettings}
  onSave={handleSave}
  status="idle"
/>
```

### Backend Mode (API integrated)
```tsx
<PlatformConfig
  value={settings}
  onChange={updateSettings}
  onSave={handleSave}
  status="idle"
  useBackend={true}
  userId="user123"
/>
```

## 🌐 API Examples

### Get Settings
```bash
curl http://localhost:3000/api/settings?userId=user123
```

### Update Currency to INR
```bash
curl -X PATCH http://localhost:3000/api/settings?userId=user123 \
  -H "Content-Type: application/json" \
  -d '{"currency":"INR"}'
```

### Try Invalid Currency (Will Fail)
```bash
curl -X PATCH http://localhost:3000/api/settings?userId=user123 \
  -H "Content-Type: application/json" \
  -d '{"currency":"EUR"}'

# Returns: 400 Bad Request
# { "message": "Invalid currency. Only USD and INR are supported." }
```

## 📁 Files Created/Modified

### New Files
- ✨ `next/src/server/models/Settings.ts` - Database model
- ✨ `next/src/server/services/settingsService.ts` - Business logic
- ✨ `next/src/pages/api/settings/index.ts` - API endpoint
- ✨ `next/src/hooks/useSettings.ts` - React hook
- ✨ `next/src/pages/examples/currency-settings.tsx` - Example page
- ✨ `CURRENCY_BACKEND.md` - Full documentation
- ✨ `IMPLEMENTATION_SUMMARY.md` - Implementation details

### Modified Files
- 📝 `next/src/components/admin/settings/PlatformConfig.tsx` - Updated UI
- 📝 `next/src/components/admin/AdminSettings.tsx` - Updated types

## 🧪 Test Pages

1. **Example Currency Settings**: `http://localhost:3000/examples/currency-settings`
2. **Admin Settings Panel**: `http://localhost:3000/app/settings` (or your route)

## ⚡ Common Operations

### Check Current Currency
```typescript
const { settings } = useSettings();
console.log(settings?.currency); // 'USD' or 'INR'
```

### Change Currency
```typescript
const { updateSettings } = useSettings();
await updateSettings({ currency: 'INR' });
```

### Handle Errors
```typescript
const { settings, error, loading } = useSettings();

if (loading) return <Spinner />;
if (error) return <ErrorMessage error={error} />;
return <div>Currency: {settings?.currency}</div>;
```

## 🐛 Troubleshooting

### Error: "MONGO_URI not set"
**Solution**: Add MONGO_URI to your `.env.local` file

### Error: "Invalid currency"
**Solution**: Only use 'USD' or 'INR' (case-sensitive)

### Settings not saving
**Solution**: Check MongoDB connection and ensure server is running

### Component not updating
**Solution**: Make sure you're using the `useBackend={true}` prop if you want API integration

## 📞 Support

For detailed information, see:
- `CURRENCY_BACKEND.md` - Complete API documentation
- `IMPLEMENTATION_SUMMARY.md` - Technical implementation details
- Architecture diagram - Visual system overview

---
**Quick Tip**: The system works in two modes:
1. **localStorage mode** (default) - Settings saved in browser
2. **Backend mode** (useBackend={true}) - Settings saved in MongoDB

Choose the mode that fits your needs!
