# Admin Backend - Quick Integration Guide 🚀

## How to Integrate Backend with Your Components

This guide shows you how to replace localStorage with the new backend in your admin components.

---

## 1. Update CompanyManagement Component

### **Replace This:**
```typescript
const [companies, setCompanies] = useState<Company[]>([]);

useEffect(() => {
  const stored = localStorage.getItem('supplyflow_admin_companies');
  if (stored) {
    setCompanies(JSON.parse(stored));
  }
}, []);

useEffect(() => {
  localStorage.setItem('supplyflow_admin_companies', JSON.stringify(companies));
}, [companies]);
```

### **With This:**
```typescript
import { useCompanies } from '@/hooks/useCompanies';

const { 
  companies, 
  loading, 
  error,
  createCompany,
  updateCompany,
  softDeleteCompany 
} = useCompanies({ search: searchQuery });
```

### **Update Handlers:**
```typescript
// Create
const handleAddCompany = async (e: React.FormEvent) => {
  e.preventDefault();
  await createCompany(formData);
  setIsAddModalOpen(false);
};

// Update
const handleUpdateCompany = async (e: React.FormEvent) => {
  e.preventDefault();
  await updateCompany(selectedCompany._id, formData);
  setIsEditModalOpen(false);
};

// Delete
const handleDeleteCompany = async () => {
  await softDeleteCompany(selectedCompany._id);
  setIsDeleteModalOpen(false);
};
```

---

## 2. Update UserManagement Component

### **Replace This:**
```typescript
const [users, setUsers] = useState<User[]>([]);

useEffect(() => {
  const stored = localStorage.getItem('supplyflow_admin_users');
  if (stored) {
    setUsers(JSON.parse(stored));
  }
}, []);
```

### **With This:**
```typescript
import { useAdminUsers } from '@/hooks/useAdminUsers';

const { 
  users, 
  loading,
  createUser,
  updateUser,
  deleteUser 
} = useAdminUsers({ search: searchQuery });
```

---

## 3. Update AdminDashboard Component

### **Replace This:**
```typescript
const [stats, setStats] = useState({
  totalCompanies: 0,
  totalUsers: 0,
  // ...
});

useEffect(() => {
  const loadStats = () => {
    const companiesData = localStorage.getItem('supplyflow_admin_companies');
    const companies = companiesData ? JSON.parse(companiesData) : [];
    // ... manual calculation
  };
  loadStats();
}, []);
```

### **With This:**
```typescript
import { useAdminStats } from '@/hooks/useAdminStats';

const { stats, loading } = useAdminStats();

// Use stats.companies.total, stats.users.total, etc.
```

---

## 4. Create Audit Logs Component

```typescript
import { useAuditLogs } from '@/hooks/useAuditLogs';

export const AuditLogs: React.FC = () => {
  const { logs, loading } = useAuditLogs({ limit: 100 });

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h2>Activity Log</h2>
      {logs.map(log => (
        <div key={log._id} className="log-entry">
          <span>{log.action}</span>
          <span>{log.performedBy}</span>
          <span>{log.details}</span>
          <span>{new Date(log.createdAt).toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
};
```

---

## 5. Testing Checklist

### **Companies:**
- [ ] Load companies from backend
- [ ] Create new company
- [ ] Update company
- [ ] Delete company (soft)
- [ ] Search companies
- [ ] Filter by status
- [ ] Filter by plan

### **Users:**
- [ ] Load users from backend
- [ ] Create new user
- [ ] Update user
- [ ] Delete user
- [ ] Search users
- [ ] Filter by company
- [ ] Filter by role

### **Statistics:**
- [ ] Dashboard shows real stats
- [ ] Company count updates
- [ ] User count updates
- [ ] Auto-refresh works

### **Audit Logs:**
- [ ] Actions are logged
- [ ] Logs display correctly
- [ ] Filtering works

---

## 6. API Testing with curl

### **Create Company:**
```bash
curl -X POST http://localhost:3000/api/admin/companies \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Company",
    "industry": "Technology",
    "email": "test@company.com",
    "phone": "+1234567890",
    "plan": "Pro",
    "status": "Active",
    "usersCount": 5
  }'
```

### **Get All Companies:**
```bash
curl http://localhost:3000/api/admin/companies
```

### **Search Companies:**
```bash
curl "http://localhost:3000/api/admin/companies?search=tech"
```

### **Get Statistics:**
```bash
curl http://localhost:3000/api/admin/stats
```

### **Get Audit Logs:**
```bash
curl http://localhost:3000/api/admin/audit-logs?limit=50
```

---

## 7. Common Issues & Solutions

### **Issue: "Failed to fetch"**
**Solution:** Make sure MongoDB is running and connected

### **Issue: "Company/User not found"**
**Solution:** Check that you're using `_id` from MongoDB, not the old `id`

### **Issue: "Hook returns empty array"**
**Solution:** Wait for `loading` to be false before rendering

### **Issue: "Stats not updating"**
**Solution:** Call `refetch()` manually or wait for auto-refresh (5 min)

---

## 8. Migration Steps

1. **Backup Data:**
   ```javascript
   // Export from localStorage
   const companies = localStorage.getItem('supplyflow_admin_companies');
   const users = localStorage.getItem('supplyflow_admin_users');
   ```

2. **Import to MongoDB:**
   - Use API endpoints to create each company/user
   - Or use MongoDB import tools

3. **Update Components:**
   - Replace localStorage with hooks
   - Update CRUD handlers
   - Add loading states
   - Add error handling

4. **Test Everything:**
   - Create, read, update, delete
   - Search and filter
   - Statistics
   - Audit logs

5. **Remove localStorage:**
   - Once confirmed working, remove old code
   - Clear localStorage keys

---

## 9. Example: Complete Component Migration

**Before (localStorage):**
```typescript
export const CompanyManagement: React.FC = () => {
  const [companies, setCompanies] = useState([]);
  
  useEffect(() => {
    const stored = localStorage.getItem('companies');
    if (stored) setCompanies(JSON.parse(stored));
  }, []);
  
  const handleCreate = (data) => {
    setCompanies([...companies, data]);
    localStorage.setItem('companies', JSON.stringify([...companies, data]));
  };
  
  return <div>{/* ... */}</div>;
};
```

**After (Backend):**
```typescript
import { useCompanies } from '@/hooks/useCompanies';

export const CompanyManagement: React.FC = () => {
  const { companies, loading, createCompany } = useCompanies();
  
  const handleCreate = async (data) => {
    await createCompany(data);
    // Data automatically refreshed!
  };
  
  if (loading) return <div>Loading...</div>;
  
  return <div>{/* ... */}</div>;
};
```

---

## ✅ Benefits of Backend Integration

1. **Data Persistence:** Survives browser cache clears
2. **Multi-Device:** Data syncs across devices
3. **Audit Trail:** All actions tracked automatically
4. **Search:** Fast, indexed database queries
5. **Filtering:** Server-side filtering for performance
6. **Statistics:** Real-time, accurate metrics
7. **Scalable:** Ready for production
8. **Type-Safe:** Full TypeScript support

---

**You're all set!** 🎉

Replace localStorage calls with hooks, and your admin panel will have a complete, production-ready backend!
