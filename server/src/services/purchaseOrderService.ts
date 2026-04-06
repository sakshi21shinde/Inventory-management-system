import { PurchaseOrderModel, PurchaseOrderDocument, PurchaseOrderStatus } from '../models/PurchaseOrder';
import {
  CreatePurchaseOrderInput,
  ListPurchaseOrderFilters,
  UpdatePurchaseOrderStatusInput,
} from '../validators/purchaseOrderSchemas';

export interface PurchaseOrderDTO {
  id: string;
  poNumber: string;
  vendorName: string;
  vendorEmail?: string;
  vendorPhone?: string;
  currency: string;
  status: PurchaseOrderStatus;
  expectedDate?: string;
  notes?: string;
  items: {
    name: string;
    sku?: string;
    quantity: number;
    unitPrice: number;
    unit?: string;
    notes?: string;
  }[];
  subtotal: number;
  tax: number;
  total: number;
  createdAt: string;
  updatedAt: string;
}

const toDTO = (doc: PurchaseOrderDocument): PurchaseOrderDTO => ({
  id: doc._id.toString(),
  poNumber: doc.poNumber,
  vendorName: doc.vendorName,
  vendorEmail: doc.vendorEmail,
  vendorPhone: doc.vendorPhone,
  currency: doc.currency,
  status: doc.status,
  expectedDate: doc.expectedDate?.toISOString(),
  notes: doc.notes,
  items: doc.items.map((item) => ({
    name: item.name,
    sku: item.sku,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    unit: item.unit,
    notes: item.notes,
  })),
  subtotal: doc.subtotal,
  tax: doc.tax,
  total: doc.total,
  createdAt: doc.createdAt.toISOString(),
  updatedAt: doc.updatedAt.toISOString(),
});

export async function listPurchaseOrders(
  filters: ListPurchaseOrderFilters
): Promise<{ data: PurchaseOrderDTO[]; total: number }> {
  const query: Record<string, unknown> = {};
  if (filters.status) query.status = filters.status;
  if (filters.vendor) query.vendorName = { $regex: filters.vendor, $options: 'i' };
  if (filters.search) {
    query.$or = [
      { poNumber: { $regex: filters.search, $options: 'i' } },
      { 'items.name': { $regex: filters.search, $options: 'i' } },
    ];
  }

  const cursor = PurchaseOrderModel.find(query)
    .sort({ createdAt: -1 })
    .skip((filters.page - 1) * filters.limit)
    .limit(filters.limit);

  const [docs, total] = await Promise.all([cursor.exec(), PurchaseOrderModel.countDocuments(query).exec()]);

  return {
    total,
    data: docs.map(toDTO),
  };
}

type PurchaseOrderItemInput = CreatePurchaseOrderInput['items'][number];

export async function createPurchaseOrder(payload: CreatePurchaseOrderInput): Promise<PurchaseOrderDTO> {
  const items: PurchaseOrderItemInput[] = payload.items.map((item: PurchaseOrderItemInput) => ({
    name: item.name,
    sku: item.sku,
    quantity: item.quantity,
    unitPrice: item.unitPrice,
    unit: item.unit,
    notes: item.notes,
  }));

  const subtotal = items.reduce<number>((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const tax = Number((subtotal * (payload.taxRate ?? 0)).toFixed(2));
  const total = Number((subtotal + tax).toFixed(2));

  const created = await PurchaseOrderModel.create({
    poNumber:
      payload.poNumber ??
      `PO-${new Date().toISOString().replace(/\D/g, '').slice(0, 14)}-${Math.floor(Math.random() * 1000)
        .toString()
        .padStart(3, '0')}`,
    vendorName: payload.vendorName,
    vendorEmail: payload.vendorEmail,
    vendorPhone: payload.vendorPhone,
    currency: payload.currency ?? 'USD',
    status: payload.status ?? 'Draft',
    expectedDate: payload.expectedDate ? new Date(payload.expectedDate) : undefined,
    notes: payload.notes,
    items,
    subtotal: Number(subtotal.toFixed(2)),
    tax,
    total,
  });

  return toDTO(created);
}

export async function updatePurchaseOrderStatus(
  id: string,
  payload: UpdatePurchaseOrderStatusInput
): Promise<PurchaseOrderDTO> {
  const updated = await PurchaseOrderModel.findByIdAndUpdate(
    id,
    { status: payload.status },
    {
      new: true,
    }
  );

  if (!updated) {
    throw new Error('Purchase order not found');
  }

  return toDTO(updated);
}
