import { Request, Response } from 'express';
import { vendorSchema } from '../validators/vendorSchemas';
import { createVendor, listVendors } from '../services/vendorService';

const handleError = (res: Response, error: unknown) => {
  console.error('Vendor controller error:', error);
  return res.status(500).json({ error: 'Internal server error' });
};

export const handleListVendors = async (_req: Request, res: Response) => {
  try {
    const vendors = await listVendors();
    return res.status(200).json(vendors);
  } catch (error) {
    return handleError(res, error);
  }
};

export const handleCreateVendor = async (req: Request, res: Response) => {
  const parseResult = vendorSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ error: parseResult.error.flatten() });
  }

  try {
    const created = await createVendor(parseResult.data);
    return res.status(201).json(created);
  } catch (error) {
    return handleError(res, error);
  }
};
