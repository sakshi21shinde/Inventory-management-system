import { z } from 'zod';
import type { PurchaseOrderStatus } from '../models/PurchaseOrder';

const statusEnum = z.enum(['Draft', 'Ordered', 'Received', 'Cancelled']);

export const purchaseOrderItemSchema = z.object({
  name: z.string().min(2, 'Item name is required'),
  sku: z.string().optional(),
  quantity: z.coerce.number().int().positive('Quantity must be greater than 0'),
  unitPrice: z.coerce.number().nonnegative('Unit price must be >= 0'),
  unit: z.string().optional(),
  notes: z.string().max(2000).optional(),
});

export const createPurchaseOrderSchema = z.object({
  poNumber: z
    .string()
    .trim()
    .regex(/^PO-[\w-]+$/, { message: 'PO number must start with PO-' })
    .optional(),
  vendorName: z.string().min(2, 'Vendor name is required').trim(),
  vendorEmail: z.string().email().optional(),
  vendorPhone: z.string().optional(),
  currency: z
    .string()
    .length(3)
    .transform((val: string) => val.toUpperCase())
    .default('USD'),
  status: statusEnum.default('Draft'),
  expectedDate: z
    .string()
    .optional()
    .refine((value: string | undefined) => !value || !Number.isNaN(Date.parse(value)), 'Invalid expected date'),
  notes: z.string().max(5000).optional(),
  taxRate: z.coerce.number().min(0).max(1).default(0),
  items: z.array(purchaseOrderItemSchema).min(1, 'At least one line item is required'),
});

export type CreatePurchaseOrderInput = z.infer<typeof createPurchaseOrderSchema>;

export const listPurchaseOrderSchema = z.object({
  status: statusEnum.optional(),
  search: z.string().optional(),
  vendor: z.string().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(25),
});

export type ListPurchaseOrderFilters = z.infer<typeof listPurchaseOrderSchema>;

export const updatePurchaseOrderStatusSchema = z.object({
  status: statusEnum,
});

export type UpdatePurchaseOrderStatusInput = z.infer<typeof updatePurchaseOrderStatusSchema>;

export const purchaseOrderStatusValues: PurchaseOrderStatus[] = ['Draft', 'Ordered', 'Received', 'Cancelled'];
