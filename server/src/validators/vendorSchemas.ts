import { z } from 'zod';

export const vendorSchema = z.object({
  name: z.string().min(2, 'Vendor name is required').trim(),
  contactName: z.string().trim().optional(),
  email: z.string().email().optional(),
  phone: z.string().trim().optional(),
  address: z.string().trim().optional(),
  categories: z.array(z.string().trim()).optional(),
  notes: z.string().trim().optional(),
  rating: z.coerce.number().min(0).max(5).optional(),
  preferred: z.coerce.boolean().optional(),
  leadTimeDays: z.coerce.number().int().min(0).optional(),
  lastOrderDate: z
    .string()
    .optional()
    .refine((value: string | undefined) => !value || !Number.isNaN(Date.parse(value)), 'Invalid last order date'),
});

export type VendorInput = z.infer<typeof vendorSchema>;
