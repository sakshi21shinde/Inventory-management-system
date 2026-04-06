import mongoose, { Document, Model, Schema } from 'mongoose';

export interface VendorDocument extends Document {
  name: string;
  contactName?: string;
  email?: string;
  phone?: string;
  address?: string;
  categories: string[];
  notes?: string;
  rating?: number;
  preferred: boolean;
  leadTimeDays?: number;
  lastOrderDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const vendorSchema = new Schema<VendorDocument>(
  {
    name: { type: String, required: true, trim: true },
    contactName: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, trim: true },
    address: { type: String, trim: true },
    categories: { type: [String], default: [] },
    notes: { type: String, trim: true },
    rating: { type: Number, min: 0, max: 5 },
    preferred: { type: Boolean, default: false },
    leadTimeDays: { type: Number, min: 0 },
    lastOrderDate: { type: Date },
  },
  { timestamps: true }
);

vendorSchema.index({ name: 1 }, { unique: true });

export const VendorModel: Model<VendorDocument> =
  mongoose.models.Vendor || mongoose.model<VendorDocument>('Vendor', vendorSchema);
