import mongoose from 'mongoose';
import { Lead, Property, PropertyStat, SavedSearch } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listFavorites = asyncHandler(async (req, res) => {
  await req.user.populate({
    path: 'favorites',
    match: { status: 'ativo' },
    select: 'title slug transaction type price condoFee iptu area bedrooms bathrooms parking address images featured',
  });
  res.json({ data: req.user.favorites, ids: req.user.favorites.map((p) => p._id) });
});

export const addFavorite = asyncHandler(async (req, res) => {
  if (!(await Property.exists({ _id: req.params.id }))) throw ApiError.notFound('Imóvel não encontrado');
  await req.user.updateOne({ $addToSet: { favorites: req.params.id } });
  res.status(201).json({ ok: true });
});

export const removeFavorite = asyncHandler(async (req, res) => {
  await req.user.updateOne({ $pull: { favorites: req.params.id } });
  res.status(204).end();
});

export const listAlerts = asyncHandler(async (req, res) => {
  const data = await SavedSearch.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
  res.json({ data });
});

export const createAlert = asyncHandler(async (req, res) => {
  const count = await SavedSearch.countDocuments({ user: req.user._id });
  if (count >= 20) throw ApiError.badRequest('Você já tem 20 alertas. Apague algum para criar outro.');
  const alert = await SavedSearch.create({ ...req.body, user: req.user._id });
  res.status(201).json({ data: alert });
});

export const deleteAlert = asyncHandler(async (req, res) => {
  await SavedSearch.deleteOne({ _id: req.params.id, user: req.user._id });
  res.status(204).end();
});

/** Dashboard numbers for owners and brokers (last 30 days, weekly views for the chart). */
export const myStats = asyncHandler(async (req, res) => {
  const owner = new mongoose.Types.ObjectId(req.user._id);
  const since = new Date(Date.now() - 30 * 864e5);
  const prevSince = new Date(Date.now() - 60 * 864e5);
  const weeksSince = new Date(Date.now() - 8 * 7 * 864e5);

  const [active, viewsAgg, prevViewsAgg, leads30, leadsPrev, weekly] = await Promise.all([
    Property.countDocuments({ owner, status: 'ativo' }),
    PropertyStat.aggregate([{ $match: { owner, day: { $gte: since } } }, { $group: { _id: null, v: { $sum: '$views' } } }]),
    PropertyStat.aggregate([{ $match: { owner, day: { $gte: prevSince, $lt: since } } }, { $group: { _id: null, v: { $sum: '$views' } } }]),
    Lead.countDocuments({ owner, createdAt: { $gte: since } }),
    Lead.countDocuments({ owner, createdAt: { $gte: prevSince, $lt: since } }),
    PropertyStat.aggregate([
      { $match: { owner, day: { $gte: weeksSince } } },
      { $group: { _id: { $dateTrunc: { date: '$day', unit: 'week' } }, views: { $sum: '$views' } } },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const views = viewsAgg[0]?.v || 0;
  const prevViews = prevViewsAgg[0]?.v || 0;
  const pct = (a, b) => (b ? Math.round(((a - b) / b) * 100) : null);

  res.json({
    data: {
      activeListings: active,
      views30d: views,
      viewsChange: pct(views, prevViews),
      leads30d: leads30,
      leadsChange: pct(leads30, leadsPrev),
      contactRate: views ? Number(((leads30 / views) * 100).toFixed(1)) : 0,
      weeklyViews: weekly.map((w) => ({ week: w._id, views: w.views })),
      plan: req.user.plan,
    },
  });
});
