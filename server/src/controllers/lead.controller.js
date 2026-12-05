import { Lead, Property } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { env } from '../config/env.js';
import { newLeadEmail, sendMail } from '../services/email.service.js';

export const createLead = asyncHandler(async (req, res) => {
  const property = await Property.findOne({ _id: req.params.id, status: 'ativo' }).populate('owner', 'name email');
  if (!property) throw ApiError.notFound('Imóvel não encontrado');

  const lead = await Lead.create({ ...req.body, property: property._id, owner: property.owner._id, user: req.user?._id });
  await Property.updateOne({ _id: property._id }, { $inc: { leadsCount: 1 } });

  sendMail(newLeadEmail({ owner: property.owner, property, lead, link: `${env.clientUrl}/imovel/${property.slug}` })).catch((e) =>
    console.error('[mail]', e.message),
  );
  res.status(201).json({ data: { id: lead._id } });
});

export const myLeads = asyncHandler(async (req, res) => {
  const filter = { owner: req.user._id };
  if (req.query.status) filter.status = req.query.status;
  const data = await Lead.find(filter).sort({ createdAt: -1 }).limit(200).populate('property', 'title slug images').lean();
  res.json({ data });
});

export const updateLeadStatus = asyncHandler(async (req, res) => {
  const lead = await Lead.findOne({ _id: req.params.id, owner: req.user._id });
  if (!lead) throw ApiError.notFound('Contato não encontrado');
  lead.status = req.body.status;
  await lead.save();
  res.json({ data: lead });
});
