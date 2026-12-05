import { apiSafe } from '@/lib/api';
import { SITE_URL } from '@/lib/constants';

export const revalidate = 3600;

export default async function sitemap() {
  const { data = [] } = await apiSafe('/properties?limit=48&sort=newest', { data: [] }, 3600);
  const statics = ['', '/busca', '/planos', '/bairros', '/ferramentas/financiamento', '/sobre'].map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: 'daily' }));
  return [...statics, ...data.map((p) => ({ url: `${SITE_URL}/imovel/${p.slug}`, lastModified: p.publishedAt }))];
}
