import { Property } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// Avg sale price per m2 + listing count per bairro. Used by "Explore por bairro" and the m2 tool.
export const localities = asyncHandler(async (req, res) => {
  const match = { status: 'ativo', transaction: 'venda' };
  if (req.query.city) match['address.city'] = req.query.city;
  const data = await Property.aggregate([
    { $match: match },
    {
      $group: {
        _id: { neighborhood: '$address.neighborhood', city: '$address.city' },
        count: { $sum: 1 },
        avgPricePerSqm: { $avg: { $divide: ['$price', '$area'] } },
        cover: { $first: { $arrayElemAt: ['$images.url', 0] } },
      },
    },
    { $sort: { count: -1 } },
    { $limit: Number(req.query.limit) || 8 },
    {
      $project: {
        _id: 0,
        neighborhood: '$_id.neighborhood',
        city: '$_id.city',
        count: 1,
        cover: 1,
        avgPricePerSqm: { $round: ['$avgPricePerSqm', 0] },
      },
    },
  ]);
  res.json({ data });
});

export const cities = asyncHandler(async (_req, res) => {
  const data = await Property.aggregate([
    { $match: { status: 'ativo' } },
    { $group: { _id: '$address.city', state: { $first: '$address.state' }, count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $project: { _id: 0, city: '$_id', state: 1, count: 1 } },
  ]);
  res.json({ data });
});
