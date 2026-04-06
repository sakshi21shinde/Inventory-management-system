import { AdminSettingsModel, AdminSettingsDocument } from '../models/AdminSettings';

export interface PlatformSettingsInput {
  platformName?: string;
  supportEmail?: string;
  language?: string;
  currency?: 'USD' | 'INR';
}

export interface SecuritySettingsInput {
  minPasswordLength?: number;
  passwordComplexity?: 'Low' | 'Medium' | 'High';
  sessionTimeout?: number;
  enable2fa?: boolean;
}

export interface EmailSettingsInput {
  smtpHost?: string;
  smtpPort?: number;
  smtpUsername?: string;
  smtpPassword?: string;
}

export interface BillingSettingsInput {
  gateway?: string;
  apiKey?: string;
  taxPercentage?: number;
  invoicePrefix?: string;
}

export interface DataSettingsInput {
  autoDeleteMonths?: number;
  autoBackupEnabled?: boolean;
  lastExportedAt?: Date | string;
}

export interface ApiSettingsInput {
  apiKeyName?: string;
  webhookUrl?: string;
}

export interface ProfileSettingsInput {
  fullName?: string;
  email?: string;
  lastPasswordChange?: Date | string;
}

export interface AllAdminSettingsInput {
  platform?: PlatformSettingsInput;
  security?: SecuritySettingsInput;
  email?: EmailSettingsInput;
  billing?: BillingSettingsInput;
  data?: DataSettingsInput;
  api?: ApiSettingsInput;
  profile?: ProfileSettingsInput;
}

export class AdminSettingsService {
  static async getOrCreateSettings(adminId: string): Promise<AdminSettingsDocument> {
    let settings = await AdminSettingsModel.findOne({ adminId });

    if (!settings) {
      settings = await AdminSettingsModel.create({
        adminId,
        platform: {
          platformName: 'SupplyFlow',
          supportEmail: 'support@supplyflow.com',
          language: 'English',
          currency: 'USD',
        },
        security: {
          minPasswordLength: 8,
          passwordComplexity: 'Medium',
          sessionTimeout: 30,
          enable2fa: false,
        },
        email: {
          smtpHost: 'smtp.example.com',
          smtpPort: 587,
          smtpUsername: '',
          smtpPassword: '',
        },
        billing: {
          gateway: 'Stripe',
          apiKey: '',
          taxPercentage: 18,
          invoicePrefix: 'INV-',
        },
        data: {
          autoDeleteMonths: 12,
          autoBackupEnabled: true,
        },
        api: {
          apiKeyName: 'Primary Key',
          webhookUrl: 'https://example.com/webhook',
        },
        profile: {
          fullName: 'Super Admin',
          email: 'admin@supplyflow.com',
        },
      });
    }

    return settings;
  }

  static async updateAllSettings(adminId: string, updates: AllAdminSettingsInput): Promise<AdminSettingsDocument> {
    const updateObject: Record<string, unknown> = {};

    if (updates.platform) updateObject.platform = updates.platform;
    if (updates.security) updateObject.security = updates.security;
    if (updates.email) updateObject.email = updates.email;
    if (updates.billing) updateObject.billing = updates.billing;
    if (updates.data) updateObject.data = updates.data;
    if (updates.api) updateObject.api = updates.api;
    if (updates.profile) updateObject.profile = updates.profile;

    const settings = await AdminSettingsModel.findOneAndUpdate(
      { adminId },
      { $set: updateObject },
      { new: true, upsert: true, runValidators: true }
    );

    if (!settings) {
      throw new Error('Failed to update settings');
    }

    return settings;
  }

  static async deleteSettings(adminId: string): Promise<boolean> {
    const result = await AdminSettingsModel.deleteOne({ adminId });
    return result.deletedCount > 0;
  }

  private static async updateSection<T extends keyof AdminSettingsDocument>(
    adminId: string,
    sectionKey: T,
    updates: AdminSettingsDocument[T]
  ): Promise<AdminSettingsDocument[T]> {
    const settings = await AdminSettingsModel.findOneAndUpdate(
      { adminId },
      { $set: { [sectionKey]: updates } },
      { new: true, runValidators: true }
    );

    if (!settings) {
      throw new Error('Settings not found for admin');
    }

    return settings[sectionKey];
  }

  static updatePlatformSettings(adminId: string, updates: PlatformSettingsInput) {
    return this.updateSection(adminId, 'platform', updates as AdminSettingsDocument['platform']);
  }

  static updateSecuritySettings(adminId: string, updates: SecuritySettingsInput) {
    return this.updateSection(adminId, 'security', updates as AdminSettingsDocument['security']);
  }

  static updateEmailSettings(adminId: string, updates: EmailSettingsInput) {
    return this.updateSection(adminId, 'email', updates as AdminSettingsDocument['email']);
  }

  static updateBillingSettings(adminId: string, updates: BillingSettingsInput) {
    return this.updateSection(adminId, 'billing', updates as AdminSettingsDocument['billing']);
  }

  static updateDataSettings(adminId: string, updates: DataSettingsInput) {
    return this.updateSection(adminId, 'data', updates as AdminSettingsDocument['data']);
  }

  static updateApiSettings(adminId: string, updates: ApiSettingsInput) {
    return this.updateSection(adminId, 'api', updates as AdminSettingsDocument['api']);
  }

  static updateProfileSettings(adminId: string, updates: ProfileSettingsInput) {
    return this.updateSection(adminId, 'profile', updates as AdminSettingsDocument['profile']);
  }

  static async exportSettings(adminId: string) {
    const settings = await AdminSettingsModel.findOne({ adminId }).lean();

    if (!settings) {
      throw new Error('Settings not found');
    }

    return {
      exportDate: new Date().toISOString(),
      adminId: settings.adminId,
      platform: settings.platform,
      security: settings.security,
      email: {
        smtpHost: settings.email.smtpHost,
        smtpPort: settings.email.smtpPort,
        smtpUsername: settings.email.smtpUsername,
      },
      billing: {
        gateway: settings.billing.gateway,
        taxPercentage: settings.billing.taxPercentage,
        invoicePrefix: settings.billing.invoicePrefix,
      },
      data: settings.data,
      api: settings.api,
      profile: settings.profile,
    };
  }
}
