import { VendorModel, VendorDocument } from '../models/Vendor';
import { VendorInput } from '../validators/vendorSchemas';

const toDTO = (doc: VendorDocument) => ({
  id: doc._id.toString(),
  name: doc.name,
  contactName: doc.contactName,
  email: doc.email,
  phone: doc.phone,
  address: doc.address,
  categories: doc.categories,
  notes: doc.notes,
  rating: doc.rating,
  preferred: doc.preferred,
  leadTimeDays: doc.leadTimeDays,
  lastOrderDate: doc.lastOrderDate?.toISOString(),
  createdAt: doc.createdAt.toISOString(),
  updatedAt: doc.updatedAt.toISOString(),
});

export const listVendors = async () => {
  const vendors = await VendorModel.find().sort({ createdAt: -1 }).exec();
  return vendors.map(toDTO);
};

export const createVendor = async (payload: VendorInput) => {
  const created = await VendorModel.create({
    ...payload,
    categories: payload.categories ?? [],
    preferred: payload.preferred ?? false,
    lastOrderDate: payload.lastOrderDate ? new Date(payload.lastOrderDate) : undefined,
  });
  return toDTO(created);
};
