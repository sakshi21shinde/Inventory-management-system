import { Request, Response } from 'express';
import {
  createPurchaseOrderSchema,
  listPurchaseOrderSchema,
  updatePurchaseOrderStatusSchema,
} from '../validators/purchaseOrderSchemas';
import { createPurchaseOrder, listPurchaseOrders, updatePurchaseOrderStatus } from '../services/purchaseOrderService';

const handleError = (res: Response, error: unknown) => {
  console.error('Purchase order controller error:', error);
  return res.status(500).json({ error: 'Internal server error' });
};

export const getPurchaseOrders = async (req: Request, res: Response) => {
  const parseResult = listPurchaseOrderSchema.safeParse(req.query);
  if (!parseResult.success) {
    return res.status(400).json({ error: parseResult.error.flatten() });
  }

  try {
    const result = await listPurchaseOrders(parseResult.data);
    return res.status(200).json(result);
  } catch (error) {
    return handleError(res, error);
  }
};

export const createPurchaseOrderHandler = async (req: Request, res: Response) => {
  const parseResult = createPurchaseOrderSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ error: parseResult.error.flatten() });
  }

  try {
    const created = await createPurchaseOrder(parseResult.data);
    return res.status(201).json(created);
  } catch (error) {
    return handleError(res, error);
  }
};

export const updatePurchaseOrderStatusHandler = async (req: Request, res: Response) => {
  const parseResult = updatePurchaseOrderStatusSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ error: parseResult.error.flatten() });
  }

  const orderId = req.params.id;
  if (!orderId) {
    return res.status(400).json({ error: 'Purchase order ID is required' });
  }

  try {
    const updated = await updatePurchaseOrderStatus(orderId, parseResult.data);
    return res.status(200).json(updated);
  } catch (error) {
    return handleError(res, error);
  }
};
