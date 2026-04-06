import { Router } from 'express';
import {
  getSettings,
  updateAllSettings,
  deleteSettings,
  updatePlatformSettings,
  updateSecuritySettings,
  updateEmailSettings,
  updateBillingSettings,
  updateDataSettings,
  updateApiSettings,
  updateProfileSettings,
  exportSettings,
} from '../controllers/adminSettingsController';

const router = Router();

router.get('/', getSettings);
router.put('/', updateAllSettings);
router.delete('/', deleteSettings);

router.put('/platform', updatePlatformSettings);
router.put('/security', updateSecuritySettings);
router.put('/email', updateEmailSettings);
router.put('/billing', updateBillingSettings);
router.put('/data', updateDataSettings);
router.put('/api', updateApiSettings);
router.put('/profile', updateProfileSettings);

router.get('/export', exportSettings);

export default router;
