import { Request, Response } from 'express';
import { AdminSettingsService } from '../services/adminSettingsService';

type Controller = (req: Request, res: Response) => Promise<Response | void>;

const getAdminId = (req: Request) => (req.query.adminId as string) || 'default-admin';

const handleError = (res: Response, error: unknown) => {
  console.error('Admin settings controller error:', error);
  return res.status(500).json({ error: 'Internal server error' });
};

export const getSettings: Controller = async (req, res) => {
  try {
    const adminId = getAdminId(req);
    const settings = await AdminSettingsService.getOrCreateSettings(adminId);
    return res.status(200).json({ settings });
  } catch (error) {
    return handleError(res, error);
  }
};

export const updateAllSettings: Controller = async (req, res) => {
  try {
    const adminId = getAdminId(req);
    const settings = await AdminSettingsService.updateAllSettings(adminId, req.body);
    return res.status(200).json({ settings, message: 'Settings updated successfully' });
  } catch (error) {
    return handleError(res, error);
  }
};

export const deleteSettings: Controller = async (req, res) => {
  try {
    const adminId = getAdminId(req);
    const deleted = await AdminSettingsService.deleteSettings(adminId);

    if (deleted) {
      return res.status(200).json({ message: 'Settings deleted successfully' });
    }

    return res.status(404).json({ error: 'Settings not found' });
  } catch (error) {
    return handleError(res, error);
  }
};

export const updatePlatformSettings: Controller = async (req, res) => {
  try {
    const adminId = getAdminId(req);
    const settings = await AdminSettingsService.updatePlatformSettings(adminId, req.body);
    return res.status(200).json({ settings, message: 'Platform settings updated successfully' });
  } catch (error) {
    return handleError(res, error);
  }
};

export const updateSecuritySettings: Controller = async (req, res) => {
  try {
    const adminId = getAdminId(req);
    const settings = await AdminSettingsService.updateSecuritySettings(adminId, req.body);
    return res.status(200).json({ settings, message: 'Security settings updated successfully' });
  } catch (error) {
    return handleError(res, error);
  }
};

export const updateEmailSettings: Controller = async (req, res) => {
  try {
    const adminId = getAdminId(req);
    const settings = await AdminSettingsService.updateEmailSettings(adminId, req.body);
    return res.status(200).json({ settings, message: 'Email settings updated successfully' });
  } catch (error) {
    return handleError(res, error);
  }
};

export const updateBillingSettings: Controller = async (req, res) => {
  try {
    const adminId = getAdminId(req);
    const settings = await AdminSettingsService.updateBillingSettings(adminId, req.body);
    return res.status(200).json({ settings, message: 'Billing settings updated successfully' });
  } catch (error) {
    return handleError(res, error);
  }
};

export const updateDataSettings: Controller = async (req, res) => {
  try {
    const adminId = getAdminId(req);
    const settings = await AdminSettingsService.updateDataSettings(adminId, req.body);
    return res.status(200).json({ settings, message: 'Data settings updated successfully' });
  } catch (error) {
    return handleError(res, error);
  }
};

export const updateApiSettings: Controller = async (req, res) => {
  try {
    const adminId = getAdminId(req);
    const settings = await AdminSettingsService.updateApiSettings(adminId, req.body);
    return res.status(200).json({ settings, message: 'API settings updated successfully' });
  } catch (error) {
    return handleError(res, error);
  }
};

export const updateProfileSettings: Controller = async (req, res) => {
  try {
    const adminId = getAdminId(req);
    const settings = await AdminSettingsService.updateProfileSettings(adminId, req.body);
    return res.status(200).json({ settings, message: 'Profile settings updated successfully' });
  } catch (error) {
    return handleError(res, error);
  }
};

export const exportSettings: Controller = async (req, res) => {
  try {
    const adminId = getAdminId(req);
    const exportData = await AdminSettingsService.exportSettings(adminId);
    res.setHeader('Content-Type', 'application/json');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=admin-settings-${new Date().toISOString().split('T')[0]}.json`
    );
    return res.status(200).json(exportData);
  } catch (error) {
    return handleError(res, error);
  }
};
