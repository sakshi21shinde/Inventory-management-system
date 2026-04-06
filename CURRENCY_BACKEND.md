# Currency Panel Backend Implementation

## Overview
This document describes the backend implementation for the currency panel in SupplyFlow, which now supports only **USD** and **INR** currencies (EUR and AED have been removed).

## Architecture

### Database Layer
**Model**: `Settings.ts`
- Location: `next/src/server/models/Settings.ts`
- Schema includes user-scoped workspace settings
- Currency field is restricted to enum: `['USD', 'INR']`

### Service Layer
**Service**: `settingsService.ts`
- Location: `next/src/server/services/settingsService.ts`
- Provides CRUD operations for settings:
  - `getSettings(userId)` - Fetch settings for a user
  - `upsertSettings(userId, data)` - Create or update settings
  - `updateSettings(userId, updates)` - Update specific fields
  - `deleteSettings(userId)` - Remove settings
  - `getDefaultSettings(userId)` - Get default settings

### API Layer
**Endpoint**: `/api/settings`
- Location: `next/src/pages/api/settings/index.ts`
- Supported Methods:
  - **GET** - Retrieve user settings (or defaults if none exist)
  - **PUT** - Create or replace entire settings object
  - **PATCH** - Update specific settings fields

### Frontend Integration
**Hook**: `useSettings.ts`
- Location: `next/src/hooks/useSettings.ts`
- Provides React hook for fetching and updating settings
- Returns: `{ settings, loading, error, updateSettings, refetch }`

**Component**: `PlatformConfig.tsx`
- Location: `next/src/components/admin/settings/PlatformConfig.tsx`
- Enhanced with optional backend integration
- Props include `useBackend` flag to enable API usage

## Currency Restrictions

### Supported Currencies
- **USD** - US Dollar
- **INR** - Indian Rupee

### Removed Currencies
- ~~EUR - Euro~~
- ~~AED - UAE Dirham~~
- All other currencies from previous implementation

## API Usage Examples

### Get Settings
```bash
GET /api/settings?userId=user123
```

Response:
```json
{
  "userId": "user123",
  "workspaceName": "SupplyFlow",
  "supportEmail": "support@supplyflow.com",
  "language": "English",
  "currency": "USD",
  "timezone": "GMT+05:30 (India Standard Time)",
  "createdAt": "2026-01-08T10:00:00.000Z",
  "updatedAt": "2026-01-08T10:00:00.000Z"
}
```

### Update Currency
```bash
PATCH /api/settings?userId=user123
Content-Type: application/json

{
  "currency": "INR"
}
```

Response:
```json
{
  "userId": "user123",
  "workspaceName": "SupplyFlow",
  "supportEmail": "support@supplyflow.com",
  "language": "English",
  "currency": "INR",
  "timezone": "GMT+05:30 (India Standard Time)",
  "createdAt": "2026-01-08T10:00:00.000Z",
  "updatedAt": "2026-01-08T10:05:00.000Z"
}
```

### Invalid Currency Error
```bash
PATCH /api/settings?userId=user123
Content-Type: application/json

{
  "currency": "EUR"
}
```

Response (400 Bad Request):
```json
{
  "message": "Invalid currency. Only USD and INR are supported."
}
```

## Frontend Integration

### Using the Hook
```typescript
import { useSettings } from '@/hooks/useSettings';

function MyComponent() {
  const { settings, loading, error, updateSettings } = useSettings('user123');

  const handleCurrencyChange = async (newCurrency: 'USD' | 'INR') => {
    try {
      await updateSettings({ currency: newCurrency });
      console.log('Currency updated successfully');
    } catch (err) {
      console.error('Failed to update currency:', err);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <p>Current Currency: {settings?.currency}</p>
      <button onClick={() => handleCurrencyChange('INR')}>
        Switch to INR
      </button>
    </div>
  );
}
```

### Using PlatformConfig with Backend
```typescript
import { PlatformConfig } from '@/components/admin/settings/PlatformConfig';

function SettingsPage() {
  const [platformSettings, setPlatformSettings] = useState({
    platformName: 'SupplyFlow',
    supportEmail: 'support@example.com',
    language: 'English',
    currency: 'USD' as 'USD' | 'INR',
  });

  return (
    <PlatformConfig
      value={platformSettings}
      onChange={(updates) => setPlatformSettings({ ...platformSettings, ...updates })}
      onSave={() => {}}
      status="idle"
      useBackend={true}
      userId="user123"
    />
  );
}
```

## Data Validation

### Backend Validation
- Currency must be exactly 'USD' or 'INR' (case-sensitive)
- Mongoose schema enforces enum constraint
- API endpoint validates before database operation

### Frontend Validation
- TypeScript types enforce `'USD' | 'INR'` union type
- UI only displays USD and INR options in dropdown
- No client-side validation needed as options are restricted

## Migration Notes

If you have existing data with EUR or AED currencies:

1. Run a migration script to update all EUR/AED entries to USD or INR
2. Example migration query (MongoDB):

```javascript
// Update all EUR to USD
db.settings.updateMany(
  { currency: 'EUR' },
  { $set: { currency: 'USD' } }
);

// Update all AED to USD
db.settings.updateMany(
  { currency: 'AED' },
  { $set: { currency: 'USD' } }
);
```

## Environment Setup

Ensure MongoDB connection is configured:

```bash
# .env.local
MONGO_URI=mongodb://localhost:27017/supplyflow
# or
NEXT_PUBLIC_MONGO_URI=mongodb://localhost:27017/supplyflow
```

## Testing the API

You can test the API using curl or any HTTP client:

```bash
# Get settings (creates defaults if not exist)
curl http://localhost:3000/api/settings?userId=test-user

# Update currency to INR
curl -X PATCH http://localhost:3000/api/settings?userId=test-user \
  -H "Content-Type: application/json" \
  -d '{"currency":"INR"}'

# Try invalid currency (should fail)
curl -X PATCH http://localhost:3000/api/settings?userId=test-user \
  -H "Content-Type: application/json" \
  -d '{"currency":"EUR"}'
```

## Future Enhancements

- Add authentication middleware to automatically determine userId from session
- Implement currency conversion rates API
- Add audit logging for currency changes
- Support for multiple workspaces per user
- Currency preference inheritance from organization level
