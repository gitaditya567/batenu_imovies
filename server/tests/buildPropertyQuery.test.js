import { buildPropertyQuery } from '../src/utils/buildPropertyQuery.js';

describe('buildPropertyQuery', () => {
  test('only returns active listings by default', () => {
    const { filter, sort } = buildPropertyQuery({});
    expect(filter).toEqual({ status: 'ativo' });
    expect(sort).toEqual({ featured: -1, publishedAt: -1 });
  });

  test('maps price, rooms and type filters', () => {
    const { filter } = buildPropertyQuery({ transaction: 'venda', type: 'apartamento,cobertura', minPrice: '500000', maxPrice: '1500000', bedrooms: '2' });
    expect(filter.transaction).toBe('venda');
    expect(filter.type).toEqual({ $in: ['apartamento', 'cobertura'] });
    expect(filter.price).toEqual({ $gte: 500000, $lte: 1500000 });
    expect(filter.bedrooms).toEqual({ $gte: 2 });
  });

  test('builds a map bounding box and ignores invalid ones', () => {
    expect(buildPropertyQuery({ bbox: '-46.7,-23.6,-46.6,-23.5' }).filter.location).toEqual({
      $geoWithin: { $box: [[-46.7, -23.6], [-46.6, -23.5]] },
    });
    expect(buildPropertyQuery({ bbox: 'abc' }).filter.location).toBeUndefined();
  });

  test('escapes regex characters in free text', () => {
    const { filter } = buildPropertyQuery({ q: 'Rua (A)' });
    expect(filter.$or[0].title.source).toBe('Rua \\(A\\)');
  });

  test('applies sort options', () => {
    expect(buildPropertyQuery({ sort: 'price_asc' }).sort).toEqual({ price: 1 });
  });
});

describe('listing code search', () => {
  it('searches by code when q looks like a listing code', () => {
    const { filter } = buildPropertyQuery({ q: 'bt-10007' });
    expect(filter.code).toBe('BT10007');
    expect(filter.$or).toBeUndefined();
  });
});
