import mongoose, { Document, Model, Schema } from 'mongoose';

export interface AdminSettingsDocument extends Document {
  adminId: string;
  platform: {
    platformName: string;
    supportEmail: string;
    language: string;
    currency: 'USD' | 'INR';
  };
  security: {
    minPasswordLength: number;
    passwordComplexity: 'Low' | 'Medium' | 'High';
    sessionTimeout: number;
    enable2fa: boolean;
  };
  email: {
    smtpHost: string;
    smtpPort: number;
    smtpUsername: string;
    smtpPassword: string;
  };
  billing: {
    gateway: string;
    apiKey: string;
    taxPercentage: number;
    invoicePrefix: string;
  };
  data: {
    autoDeleteMonths: number;
    autoBackupEnabled: boolean;
    lastExportedAt?: Date;
  };
  api: {
    apiKeyName: string;
    webhookUrl: string;
  };
  profile: {
    fullName: string;
    email: string;
    lastPasswordChange?: Date;
  };
  createdAt: Date;
  updatedAt: Date;
}

const adminSettingsSchema = new Schema<AdminSettingsDocument>(
  {
    adminId: { type: String, required: true, unique: true, index: true },
    platform: {
      platformName: { type: String, required: true, default: 'SupplyFlow' },
      supportEmail: { type: String, required: true, default: 'support@supplyflow.com' },
      language: { type: String, default: 'English' },
      currency: { type: String, enum: ['USD', 'INR'], default: 'USD' },
    },
    security: {
      minPasswordLength: { type: Number, default: 8, min: 6, max: 32 },
      passwordComplexity: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
      sessionTimeout: { type: Number, default: 30 },
      enable2fa: { type: Boolean, default: false },
    },
    email: {
      smtpHost: { type: String, default: 'smtp.example.com' },
      smtpPort: { type: Number, default: 587 },
      smtpUsername: { type: String, default: '' },
      smtpPassword: { type: String, default: '' },
    },
    billing: {
      gateway: { type: String, default: 'Stripe' },
      apiKey: { type: String, default: '' },
      taxPercentage: { type: Number, default: 18, min: 0, max: 100 },
      invoicePrefix: { type: String, default: 'INV-' },
    },
    data: {
      autoDeleteMonths: { type: Number, default: 12, min: 1, max: 120 },
      autoBackupEnabled: { type: Boolean, default: true },
      lastExportedAt: { type: Date },
    },
    api: {
      apiKeyName: { type: String, default: 'Primary Key' },
      webhookUrl: { type: String, default: 'https://example.com/webhook' },
    },
    profile: {
      fullName: { type: String, required: true, default: 'Super Admin' },
      email: { type: String, required: true, default: 'admin@supplyflow.com' },
      lastPasswordChange: { type: Date },
    },
  },
  { timestamps: true }
);

adminSettingsSchema.index({ adminId: 1 });

export const AdminSettingsModel: Model<AdminSettingsDocument> =
  mongoose.models.AdminSettings || mongoose.model<AdminSettingsDocument>('AdminSettings', adminSettingsSchema);
