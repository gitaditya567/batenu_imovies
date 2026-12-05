import { Lead, Property, Report, User } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getPagination, paginationMeta } from '../utils/pagination.js';

export const listForModeration = asyncHandler(async (req, res) => {
  const filter = { status: req.query.status || 'pendente' };
  const pg = getPagination(req.query, { defaultLimit: 20 });
  const [data, total] = await Promise.all([
    Property.find(filter).sort({ createdAt: 1 }).skip(pg.skip).limit(pg.limit).populate('owner', 'name email role').lean(),
    Property.countDocuments(filter),
  ]);
  res.json({ data, pagination: paginationMeta(total, pg) });
});

export const moderate = asyncHandler(async (req, res) => {
  const { action, reason, featured } = req.body;
  const property = await Property.findById(req.params.id);
  if (!property) throw ApiError.notFound('Imóvel não encontrado');
  if (action === 'approve') {
    property.status = 'ativo';
    property.rejectionReason = undefined;
    property.publishedAt = property.publishedAt || new Date();
  } else if (action === 'reject') {
    if (!reason) throw ApiError.badRequest('Informe o motivo da recusa');
    property.status = 'rejeitado';
    property.rejectionReason = reason;
  }
  if (typeof featured === 'boolean') property.featured = featured;
  await property.save();
  res.json({ data: property });
});

export const overview = asyncHandler(async (_req, res) => {
  const [users, active, pending, leads, reports] = await Promise.all([
    User.countDocuments(),
    Property.countDocuments({ status: 'ativo' }),
    Property.countDocuments({ status: 'pendente' }),
    Lead.countDocuments({ createdAt: { $gte: new Date(Date.now() - 30 * 864e5) } }),
    Report.countDocuments({ resolved: false }),
  ]);
  res.json({ data: { users, active, pending, leads30d: leads, openReports: reports } });
});

export const listReports = asyncHandler(async (_req, res) => {
  const data = await Report.find({ resolved: false }).sort({ createdAt: -1 }).populate('property', 'title slug').lean();
  res.json({ data });
});

export const resolveReport = asyncHandler(async (req, res) => {
  await Report.updateOne({ _id: req.params.id }, { resolved: true });
  res.json({ ok: true });
});
