import { Property, PropertyStat, Report } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildPropertyQuery } from '../utils/buildPropertyQuery.js';
import { getPagination, paginationMeta } from '../utils/pagination.js';
import { deleteImage } from '../services/storage.service.js';

const CARD_FIELDS =
  'title code slug transaction type price condoFee iptu area bedrooms bathrooms parking address location images videoUrl featured isLaunch publishedAt';

const toGeo = ({ lat, lng }) => ({ type: 'Point', coordinates: [lng, lat] });

export const searchProperties = asyncHandler(async (req, res) => {
  const { filter, sort } = buildPropertyQuery(req.query);
  const pg = getPagination(req.query);
  const [data, total] = await Promise.all([
    Property.find(filter).select(CARD_FIELDS).sort(sort).skip(pg.skip).limit(pg.limit).lean({ virtuals: true }),
    Property.countDocuments(filter),
  ]);
  res.json({ data, pagination: paginationMeta(total, pg) });
});

export const featuredProperties = asyncHandler(async (req, res) => {
  const filter = { status: 'ativo' };
  if (req.query.city) filter['address.city'] = req.query.city;
  const data = await Property.find(filter).select(CARD_FIELDS).sort({ featured: -1, publishedAt: -1 }).limit(8).lean();
  res.json({ data });
});

export const getPropertyBySlug = asyncHandler(async (req, res) => {
  const property = await Property.findOne({ slug: req.params.slug }).populate('owner', 'name agency creci phone avatarUrl role');
  const isOwner = req.user && property && String(property.owner._id) === String(req.user._id);
  if (!property || (property.status !== 'ativo' && !isOwner && req.user?.role !== 'admin')) throw ApiError.notFound('Imóvel não encontrado');

  if (!isOwner) {
    const day = new Date();
    day.setUTCHours(0, 0, 0, 0);
    await Promise.all([
      Property.updateOne({ _id: property._id }, { $inc: { views: 1 } }),
      PropertyStat.updateOne({ property: property._id, day }, { $inc: { views: 1 }, $setOnInsert: { owner: property.owner._id } }, { upsert: true }),
    ]);
  }

  const similar = await Property.find({
    _id: { $ne: property._id },
    status: 'ativo',
    transaction: property.transaction,
    'address.city': property.address.city,
    price: { $gte: property.price * 0.7, $lte: property.price * 1.3 },
  })
    .select(CARD_FIELDS)
    .limit(4)
    .lean();

  res.json({ data: property, similar });
});

export const createProperty = asyncHandler(async (req, res) => {
  const user = req.user;
  if (user.role !== 'admin') {
    const active = await Property.countDocuments({ owner: user._id, status: { $in: ['pendente', 'ativo', 'pausado'] } });
    const limit = user.hasActivePlan() ? user.plan.listingLimit : 0;
    if (active >= limit) {
      throw ApiError.forbidden(limit === 0 ? 'Escolha um plano para publicar seu anúncio' : `Seu plano permite ${limit} anúncios ativos`);
    }
  }
  const { location, ...rest } = req.body;
  const property = await Property.create({ ...rest, location: toGeo(location), owner: user._id, status: 'pendente' });
  res.status(201).json({ data: property });
});

async function findOwned(id, user) {
  const property = await Property.findById(id);
  if (!property) throw ApiError.notFound('Imóvel não encontrado');
  if (String(property.owner) !== String(user._id) && user.role !== 'admin') throw ApiError.forbidden();
  return property;
}

export const updateProperty = asyncHandler(async (req, res) => {
  const property = await findOwned(req.params.id, req.user);
  const { location, ...rest } = req.body;
  const removed = rest.images ? property.images.filter((img) => !rest.images.some((n) => n.url === img.url)) : [];
  Object.assign(property, rest);
  if (location) property.location = toGeo(location);
  // Material edits go back to moderation.
  if (property.status === 'ativo' && (rest.price || rest.title || rest.images) && req.user.role !== 'admin') property.status = 'pendente';
  await property.save();
  await Promise.all(removed.map((img) => deleteImage(img.publicId).catch(() => {})));
  res.json({ data: property });
});

export const setPropertyStatus = asyncHandler(async (req, res) => {
  const property = await findOwned(req.params.id, req.user);
  const allowed = { ativo: 'pausado', pausado: 'ativo', vendido: 'vendido' };
  const next = req.body.status;
  if (!['pausado', 'ativo', 'vendido'].includes(next) || (next !== 'vendido' && allowed[property.status] !== next)) {
    throw ApiError.badRequest('Mudança de status não permitida');
  }
  property.status = next;
  await property.save();
  res.json({ data: property });
});

export const deleteProperty = asyncHandler(async (req, res) => {
  const property = await findOwned(req.params.id, req.user);
  await Promise.all(property.images.map((img) => deleteImage(img.publicId).catch(() => {})));
  await property.deleteOne();
  res.status(204).end();
});

export const myProperties = asyncHandler(async (req, res) => {
  const filter = { owner: req.user._id };
  if (req.query.status) filter.status = req.query.status;
  const data = await Property.find(filter).sort({ updatedAt: -1 }).lean({ virtuals: true });
  res.json({ data });
});

export const reportProperty = asyncHandler(async (req, res) => {
  const exists = await Property.exists({ _id: req.params.id });
  if (!exists) throw ApiError.notFound('Imóvel não encontrado');
  await Report.create({ ...req.body, property: req.params.id });
  res.status(201).json({ ok: true });
});

export const trackContact = asyncHandler(async (req, res) => {
  const channel = req.body.channel === 'telefone' ? 'telefone' : 'whatsapp';
  await Property.updateOne({ _id: req.params.id, status: 'ativo' }, { $inc: { [`contactClicks.${channel}`]: 1 } });
  res.status(204).end();
});
