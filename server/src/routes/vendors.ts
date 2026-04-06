import { Router } from 'express';
import { handleCreateVendor, handleListVendors } from '../controllers/vendorController';

const router = Router();

router.get('/', handleListVendors);
router.post('/', handleCreateVendor);

export default router;
