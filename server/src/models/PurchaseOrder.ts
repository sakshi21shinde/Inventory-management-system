import mongoose, { Document, Model, Schema } from 'mongoose';

export type PurchaseOrderStatus = 'Draft' | 'Ordered' | 'Received' | 'Cancelled';

export interface PurchaseOrderItem {
  name: string;
  sku?: string;
  quantity: number;
  unitPrice: number;
  unit?: string;
  notes?: string;
}

export interface PurchaseOrderDocument extends Document {
  poNumber: string;
  vendorName: string;
  vendorEmail?: string;
  vendorPhone?: string;
  currency: string;
  status: PurchaseOrderStatus;
  expectedDate?: Date;
  notes?: string;
  items: PurchaseOrderItem[];
  subtotal: number;
  tax: number;
  total: number;
  createdAt: Date;
  updatedAt: Date;
}

const purchaseOrderItemSchema = new Schema<PurchaseOrderItem>(
  {
    name: { type: String, required: true, trim: true },
    sku: { type: String, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    unit: { type: String, trim: true },
    notes: { type: String, trim: true },
  },
  { _id: false }
);

const purchaseOrderSchema = new Schema<PurchaseOrderDocument>(
  {
    poNumber: { type: String, required: true, unique: true, index: true },
    vendorName: { type: String, required: true, trim: true },
    vendorEmail: { type: String, trim: true, lowercase: true },
    vendorPhone: { type: String, trim: true },
    currency: { type: String, default: 'USD' },
    status: {
      type: String,
      enum: ['Draft', 'Ordered', 'Received', 'Cancelled'],
      default: 'Draft',
      index: true,
    },
    expectedDate: { type: Date },
    notes: { type: String, trim: true },
    items: {
      type: [purchaseOrderItemSchema],
      required: true,
      validate: [(val: unknown[]) => val.length > 0, 'At least one item is required'],
    },
    subtotal: { type: Number, required: true },
    tax: { type: Number, required: true },
    total: { type: Number, required: true },
  },
  { timestamps: true }
);

purchaseOrderSchema.index({ status: 1, createdAt: -1 });

export const PurchaseOrderModel: Model<PurchaseOrderDocument> =
  mongoose.models.PurchaseOrder ||
  mongoose.model<PurchaseOrderDocument>('PurchaseOrder', purchaseOrderSchema);
