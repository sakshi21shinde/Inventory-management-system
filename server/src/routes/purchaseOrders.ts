import { Router } from 'express';
import {
  createPurchaseOrderHandler,
  getPurchaseOrders,
  updatePurchaseOrderStatusHandler,
} from '../controllers/purchaseOrderController';

const router = Router();

router.get('/', getPurchaseOrders);
router.post('/', createPurchaseOrderHandler);
router.patch('/:id/status', updatePurchaseOrderStatusHandler);

export default router;
