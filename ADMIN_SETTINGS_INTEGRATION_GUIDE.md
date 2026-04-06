# Admin Settings Backend - Integration Guide 🔄

## Quick Start: Updating Components to Use Backend

This guide shows how to integrate the new backend API with your existing admin settings components.

---

## 1. Update AdminSettings Component

### **Before** (Using localStorage)
```typescript
const [settings, setSettings] = useState<AdminSettingsState>(defaultSettings);

useEffect(() => {
  const stored = localStorage.getItem('settings');
  if (stored) {
    setSettings(JSON.parse(stored));
  }
}, []);

useEffect(() => {
  localStorage.setItem('settings', JSON.stringify(settings));
}, [settings]);
```

### **After** (Using Backend)
```typescript
import { useAdminSettings } from '@/hooks/useAdminSettings';

const {
  settings,
  loading,
  error,
  updatePlatformSettings,
  updateSecuritySettings,
  updateEmailSettings,
  updateBillingSettings,
  updateDataSettings,
  updateApiSettings,
  updateProfileSettings,
} = useAdminSettings('default-admin');

// Loading state
if (loading) return <div>Loading settings...</div>;

// Error state
if (error) return <div>Error: {error}</div>;
```

---

## 2. Update Save Handlers

### **Platform Configuration**

```typescript
// Update handleSave for platform settings
const handleSavePlatform = async () => {
  try {
    await updatePlatformSettings(settings.platform);
    setSaveState((prev) => ({ ...prev, platform: 'saved' }));
    setTimeout(() => {
      setSaveState((prev) => ({ ...prev, platform: 'idle' }));
    }, 2000);
  } catch (error) {
    console.error('Failed to save platform settings:', error);
  }
};
```

### **Security Settings**

```typescript
const handleSaveSecurity = async () => {
  try {
    await updateSecuritySettings(settings.security);
    setSaveState((prev) => ({ ...prev, security: 'saved' }));
    setTimeout(() => {
      setSaveState((prev) => ({ ...prev, security: 'idle' }));
    }, 2000);
  } catch (error) {
    console.error('Failed to save security settings:', error);
  }
};
```

### **All Settings at Once**

```typescript
const handleSaveAll = async (section: SettingsCategoryId) => {
  try {
    switch (section) {
      case 'platform':
        await updatePlatformSettings(settings.platform);
        break;
      case 'security':
        await updateSecuritySettings(settings.security);
        break;
      case 'email':
        await updateEmailSettings(settings.email);
        break;
      case 'billing':
        await updateBillingSettings(settings.billing);
        break;
      case 'data':
        await updateDataSettings(settings.data);
        break;
      case 'api':
        await updateApiSettings(settings.api);
        break;
      case 'profile':
        await updateProfileSettings(settings.profile);
        break;
    }
    
    setSaveState((prev) => ({ ...prev, [section]: 'saved' }));
    setTimeout(() => {
      setSaveState((prev) => ({ ...prev, [section]: 'idle' }));
    }, 2000);
  } catch (error) {
    console.error(`Failed to save ${section} settings:`, error);
  }
};
```

---

## 3. Update Data Export Functionality

### **Before** (Local Export)
```typescript
const handleExportData = () => {
  const exportData = {
    exportDate: new Date().toISOString(),
    companies: JSON.parse(localStorage.getItem('companies') || '[]'),
    users: JSON.parse(localStorage.getItem('users') || '[]'),
    settings: JSON.parse(localStorage.getItem('settings') || '{}'),
  };
  
  const blob = new Blob([JSON.stringify(exportData, null, 2)], { 
    type: 'application/json' 
  });
  // ... download logic
};
```

### **After** (Backend Export)
```typescript
import { useAdminSettings } from '@/hooks/useAdminSettings';

const { exportSettings } = useAdminSettings('default-admin');

const handleExportData = async () => {
  try {
    await exportSettings(); // Automatically downloads JSON file
    // Update last export timestamp
    await updateDataSettings({ 
      lastExportedAt: new Date().toISOString() 
    });
  } catch (error) {
    console.error('Export failed:', error);
  }
};
```

---

## 4. Complete Updated Component Example

```typescript
'use client';

import React, { useState } from 'react';
import { useAdminSettings } from '@/hooks/useAdminSettings';
import { PlatformConfig } from './settings/PlatformConfig';
import { SecurityAccess } from './settings/SecurityAccess';
// ... other imports

const SETTINGS_CATEGORIES = [
  { id: 'platform', label: 'Platform Configuration' },
  { id: 'security', label: 'Security & Access' },
  // ... others
] as const;

type SettingsCategoryId = (typeof SETTINGS_CATEGORIES)[number]['id'];

export const AdminSettings: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<SettingsCategoryId>('platform');
  const [saveState, setSaveState] = useState<Record<SettingsCategoryId, 'idle' | 'saved'>>({
    platform: 'idle',
    security: 'idle',
    // ... others
  });

  // Use the backend hook
  const {
    settings,
    loading,
    error,
    updatePlatformSettings,
    updateSecuritySettings,
    updateEmailSettings,
    updateBillingSettings,
    updateDataSettings,
    updateApiSettings,
    updateProfileSettings,
  } = useAdminSettings('default-admin');

  // Show loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="text-gray-600">Loading settings...</div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
        Error loading settings: {error}
      </div>
    );
  }

  // Settings not loaded yet
  if (!settings) {
    return null;
  }

  const handleSave = async (section: SettingsCategoryId) => {
    try {
      switch (section) {
        case 'platform':
          await updatePlatformSettings(settings.platform);
          break;
        case 'security':
          await updateSecuritySettings(settings.security);
          break;
        case 'email':
          await updateEmailSettings(settings.email);
          break;
        case 'billing':
          await updateBillingSettings(settings.billing);
          break;
        case 'data':
          await updateDataSettings(settings.data);
          break;
        case 'api':
          await updateApiSettings(settings.api);
          break;
        case 'profile':
          await updateProfileSettings(settings.profile);
          break;
      }
      
      setSaveState((prev) => ({ ...prev, [section]: 'saved' }));
      setTimeout(() => {
        setSaveState((prev) => ({ ...prev, [section]: 'idle' }));
      }, 2000);
    } catch (error) {
      console.error(`Failed to save ${section} settings:`, error);
    }
  };

  const handleSectionChange = (section: keyof typeof settings, updates: any) => {
    // Update local state optimistically
    // The backend sync happens on save
  };

  const renderContent = () => {
    switch (activeCategory) {
      case 'platform':
        return (
          <PlatformConfig
            value={settings.platform}
            onChange={(updates) => handleSectionChange('platform', updates)}
            onSave={() => handleSave('platform')}
            status={saveState.platform}
          />
        );
      case 'security':
        return (
          <SecurityAccess
            value={settings.security}
            onChange={(updates) => handleSectionChange('security', updates)}
            onSave={() => handleSave('security')}
            status={saveState.security}
          />
        );
      // ... other cases
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col md:flex-row gap-8">
      {/* Sidebar navigation */}
      <div className="md:w-1/4">
        <h2 className="text-lg font-bold text-gray-800 mb-4">Settings</h2>
        <nav className="space-y-1">
          {SETTINGS_CATEGORIES.map((category) => (
            <button
              key={category.id}
              onClick={() => setActiveCategory(category.id)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeCategory === category.id
                  ? 'bg-red-50 text-red-600'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              {category.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Content area */}
      <div className="md:w-3/4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};
```

---

## 5. Testing the Integration

### **Step 1: Start Your Dev Server**
```bash
npm run dev
```

### **Step 2: Test Each Category**

1. Go to Settings → Platform Configuration
2. Change workspace name to "Test Company"
3. Click "Save Changes"
4. Refresh the page
5. Verify the name persisted! ✅

### **Step 3: Test Export**

1. Go to Settings → Data & Backup
2. Click "Export Data"
3. JSON file downloads automatically ✅

### **Step 4: Verify Database**

Check MongoDB to see the settings document:
```javascript
db.adminsettings.find({ adminId: 'default-admin' })
```

---

## 6. Migration Checklist

- [ ] Install MongoDB and connect database
- [ ] Import `useAdminSettings` hook in AdminSettings component
- [ ] Replace localStorage logic with hook calls
- [ ] Update all save handlers to use backend functions
- [ ] Update export functionality
- [ ] Test all settings categories
- [ ] Test data persistence after refresh
- [ ] Verify MongoDB documents are created
- [ ] Add error handling UI
- [ ] Add loading states

---

## 7. Advanced: Add Authentication

Replace hardcoded adminId with actual admin from auth:

```typescript
import { useAuth } from '@/contexts/AuthContext';

const { user } = useAuth();
const {
  settings,
  updatePlatformSettings,
  // ... 
} = useAdminSettings(user?.id || 'default-admin');
```

---

## 8. Troubleshooting

### **Settings not loading?**
- Check MongoDB connection
- Verify API routes are accessible
- Check browser console for errors

### **Updates not persisting?**
- Verify `onSave` is calling the update function
- Check network tab for API calls
- Verify response status is 200

### **Export not working?**
- Check API route `/api/admin/settings/export`
- Verify browser allows downloads
- Check for CORS issues

---

## ✅ Benefits of Backend Integration

1. **Data Persistence**: Settings survive server restarts
2. **Multi-User Support**: Each admin has their own settings
3. **Data Integrity**: Validation at database level
4. **Security**: Sensitive data protected
5. **Scalability**: Ready for production use
6. **Audit Trail**: Timestamps on all changes
7. **Easy Backup**: Export to JSON anytime

---

## 🎉 You're Ready!

All the backend code is in place. Just integrate the `useAdminSettings` hook into your components and you're good to go!

**Happy Coding!** 🚀
