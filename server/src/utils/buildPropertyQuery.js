// Translates public search params into a MongoDB filter + sort. Kept pure so it is easy to unit test.
const SORTS = {
  relevance: { featured: -1, publishedAt: -1 },
  newest: { publishedAt: -1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  area_desc: { area: -1 },
};

const num = (v) => (v === undefined || v === '' ? undefined : Number(v));
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function buildPropertyQuery(params = {}) {
  const filter = { status: 'ativo' };

  if (params.transaction) filter.transaction = params.transaction;
  if (params.type) filter.type = { $in: String(params.type).split(',') };
  if (params.launch === 'true') filter.isLaunch = true;

  if (params.city) filter['address.city'] = new RegExp(`^${escapeRegex(params.city)}$`, 'i');
  if (params.neighborhood) filter['address.neighborhood'] = new RegExp(`^${escapeRegex(params.neighborhood)}$`, 'i');
  const codeMatch = params.q && String(params.q).trim().match(/^bt-?(\d{4,})$/i);
  if (codeMatch) {
    filter.code = `BT${codeMatch[1]}`;
  } else if (params.q) {
    const rx = new RegExp(escapeRegex(String(params.q).trim()), 'i');
    filter.$or = [{ title: rx }, { 'address.neighborhood': rx }, { 'address.city': rx }, { 'address.street': rx }];
  }

  const minPrice = num(params.minPrice);
  const maxPrice = num(params.maxPrice);
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = minPrice;
    if (maxPrice !== undefined) filter.price.$lte = maxPrice;
  }

  const minArea = num(params.minArea);
  if (minArea !== undefined) filter.area = { $gte: minArea };
  const bedrooms = num(params.bedrooms);
  if (bedrooms) filter.bedrooms = { $gte: bedrooms };
  const bathrooms = num(params.bathrooms);
  if (bathrooms) filter.bathrooms = { $gte: bathrooms };
  const parking = num(params.parking);
  if (parking) filter.parking = { $gte: parking };
  if (params.amenities) filter.amenities = { $all: String(params.amenities).split(',') };

  // Map viewport: bbox=swLng,swLat,neLng,neLat
  if (params.bbox) {
    const [swLng, swLat, neLng, neLat] = String(params.bbox).split(',').map(Number);
    if ([swLng, swLat, neLng, neLat].every(Number.isFinite)) {
      filter.location = { $geoWithin: { $box: [[swLng, swLat], [neLng, neLat]] } };
    }
  }

  const sort = SORTS[params.sort] || SORTS.relevance;
  return { filter, sort };
}
