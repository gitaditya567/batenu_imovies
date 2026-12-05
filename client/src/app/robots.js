import { SITE_URL } from '@/lib/constants';

export default function robots() {
  return { rules: [{ userAgent: '*', allow: '/', disallow: ['/painel', '/admin', '/anunciar', '/favoritos'] }], sitemap: `${SITE_URL}/sitemap.xml` };
}
