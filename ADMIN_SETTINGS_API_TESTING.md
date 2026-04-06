# Admin Settings API - Testing Guide 🧪

## Quick API Tests

Test all admin settings endpoints using curl or Postman.

---

## Base URL
```
http://localhost:3000/api/admin/settings
```

---

## 1. Get All Settings

**Endpoint:** `GET /api/admin/settings`

```bash
curl http://localhost:3000/api/admin/settings?adminId=default-admin
```

**Expected Response:**
```json
{
  "settings": {
    "adminId": "default-admin",
    "platform": {
      "platformName": "SupplyFlow",
      "supportEmail": "support@supplyflow.com",
      "language": "English",
      "currency": "USD"
    },
    "security": { ... },
    "email": { ... },
    ...
  }
}
```

---

## 2. Update Platform Settings

**Endpoint:** `PUT /api/admin/settings/platform`

```bash
curl -X PUT http://localhost:3000/api/admin/settings/platform?adminId=default-admin \
  -H "Content-Type: application/json" \
  -d '{
    "platformName": "My Custom Platform",
    "supportEmail": "help@custom.com",
    "language": "Spanish",
    "currency": "INR"
  }'
```

---

## 3. Update Security Settings

**Endpoint:** `PUT /api/admin/settings/security`

```bash
curl -X PUT http://localhost:3000/api/admin/settings/security?adminId=default-admin \
  -H "Content-Type: application/json" \
  -d '{
    "minPasswordLength": 12,
    "passwordComplexity": "High",
    "sessionTimeout": 60,
    "enable2fa": true
  }'
```

---

## 4. Update Email Settings

**Endpoint:** `PUT /api/admin/settings/email`

```bash
curl -X PUT http://localhost:3000/api/admin/settings/email?adminId=default-admin \
  -H "Content-Type: application/json" \
  -d '{
    "smtpHost": "smtp.gmail.com",
    "smtpPort": 465,
    "smtpUsername": "myemail@gmail.com",
    "smtpPassword": "app-password"
  }'
```

---

## 5. Update Billing Settings

**Endpoint:** `PUT /api/admin/settings/billing`

```bash
curl -X PUT http://localhost:3000/api/admin/settings/billing?adminId=default-admin \
  -H "Content-Type: application/json" \
  -d '{
    "gateway": "PayPal",
    "taxPercentage": 20,
    "invoicePrefix": "BILL-"
  }'
```

---

## 6. Update Data Settings

**Endpoint:** `PUT /api/admin/settings/data`

```bash
curl -X PUT http://localhost:3000/api/admin/settings/data?admin Id=default-admin \
  -H "Content-Type: application/json" \
  -d '{
    "autoDeleteMonths": 24,
    "autoBackupEnabled": false
  }'
```

---

## 7. Update API Settings

**Endpoint:** `PUT /api/admin/settings/api`

```bash
curl -X PUT http://localhost:3000/api/admin/settings/api?adminId=default-admin \
  -H "Content-Type: application/json" \
  -d '{
    "apiKeyName": "Production Key",
    "webhookUrl": "https://myapp.com/webhook"
  }'
```

---

## 8. Update Profile

**Endpoint:** `PUT /api/admin/settings/profile`

```bash
curl -X PUT http://localhost:3000/api/admin/settings/profile?adminId=default-admin \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "John Administrator",
    "email": "john@admin.com"
  }'
```

---

## 9. Export Settings

**Endpoint:** `GET /api/admin/settings/export`

```bash
curl http://localhost:3000/api/admin/settings/export?adminId=default-admin \
  > admin-settings-export.json
```

---

## 10. Delete Settings

**Endpoint:** `DELETE /api/admin/settings`

```bash
curl -X DELETE http://localhost:3000/api/admin/settings?adminId=default-admin
```

---

## Postman Collection

Import this JSON into Postman:

```json
{
  "info": {
    "name": "Admin Settings API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Get All Settings",
      "request": {
        "method": "GET",
        "url": "http://localhost:3000/api/admin/settings?adminId=default-admin"
      }
    },
    {
      "name": "Update Platform",
      "request": {
        "method": "PUT",
        "url": "http://localhost:3000/api/admin/settings/platform?adminId=default-admin",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"platformName\": \"Updated Name\",\n  \"language\": \"Spanish\"\n}"
        }
      }
    }
  ]
}
```

---

## Expected Status Codes

| Status | Meaning |
|--------|---------|
| 200 | Success |
| 404 | Settings not found |
| 405 | Method not allowed |
| 500 | Server error |

---

## Testing Checklist

- [ ] GET all settings returns data
- [ ] PUT platform settings updates successfully
- [ ] PUT security settings updates successfully
- [ ] PUT email settings updates successfully
- [ ] PUT billing settings updates successfully
- [ ] PUT data settings updates successfully
- [ ] PUT API settings updates successfully
- [ ] PUT profile updates successfully
- [ ] GET export downloads JSON file
- [ ] DELETE removes settings
- [ ] Settings persist after server restart
- [ ] Multiple admins have separate settings

---

**All endpoints ready for testing!** 🚀
