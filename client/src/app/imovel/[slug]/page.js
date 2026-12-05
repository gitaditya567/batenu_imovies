import { notFound } from 'next/navigation';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { Bath, BedDouble, Car, Check, MapPin, Maximize, Hash } from 'lucide-react';
import Gallery from '@/components/property/Gallery';
import MediaTabs from '@/components/property/MediaTabs';
import ContactCard from '@/components/property/ContactCard';
import FavoriteButton from '@/components/property/FavoriteButton';
import ReportButton from '@/components/property/ReportButton';
import ShareButton from '@/components/property/ShareButton';
import PropertyGrid from '@/components/property/PropertyGrid';
import { LocationMap } from '@/components/property/maps';
import Badge from '@/components/ui/Badge';
import { api } from '@/lib/api';
import { SITE_URL } from '@/lib/constants';
import { priceLabel, typeLabel } from '@/lib/format';

async function getProperty(slug) {
  try {
    const token = cookies().get('bateu_token')?.value;
    return await api(`/properties/slug/${encodeURIComponent(slug)}`, { cache: 'no-store', headers: token ? { Authorization: `Bearer ${token}` } : {} });
  } catch (e) {
    if (e.status === 404 || e.status === 400) return null;
    throw e;
  }
}

export async function generateMetadata({ params }) {
  const res = await getProperty(params.slug);
  if (!res) return { title: 'Imóvel não encontrado' };
  const p = res.data;
  const description = `${typeLabel(p.type)} com ${p.area} m², ${p.bedrooms} quartos em ${p.address.neighborhood}, ${p.address.city}. ${priceLabel(p)}.`;
  return {
    title: p.title,
    description,
    alternates: { canonical: `/imovel/${p.slug}` },
    openGraph: { title: p.title, description, images: p.images?.[0] ? [p.images[0].url] : [] },
  };
}

export default async function PropertyPage({ params }) {
  const res = await getProperty(params.slug);
  if (!res) notFound();
  const { data: p, similar } = res;
  const [lng, lat] = p.location.coordinates;

  const specs = [
    { icon: Maximize, value: `${p.area} m²`, label: 'Área útil' },
    p.bedrooms > 0 && { icon: BedDouble, value: p.bedrooms, label: p.suites ? `Quartos (${p.suites} suíte${p.suites > 1 ? 's' : ''})` : 'Quartos' },
    p.bathrooms > 0 && { icon: Bath, value: p.bathrooms, label: 'Banheiros' },
    p.parking > 0 && { icon: Car, value: p.parking, label: p.parking === 1 ? 'Vaga' : 'Vagas' },
  ].filter(Boolean);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: p.title,
    url: `${SITE_URL}/imovel/${p.slug}`,
    image: p.images?.map((i) => i.url),
    offers: { '@type': 'Offer', price: p.price, priceCurrency: 'BRL' },
    address: { '@type': 'PostalAddress', addressLocality: p.address.city, addressRegion: p.address.state, streetAddress: p.address.street },
  };

  return (
    <div className="container pt-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {p.status !== 'ativo' && (
        <div className="mb-4 rounded-xl bg-warning/10 px-4 py-3 text-sm font-medium text-warning">Este anúncio não está público (status: {p.status}). Só você e a equipe Bateu podem vê-lo.</div>
      )}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <nav className="text-xs text-mute" aria-label="Você está em">
          <Link href="/" className="hover:text-brand-blue">Início</Link> /{' '}
          <Link href={`/busca?city=${encodeURIComponent(p.address.city)}`} className="hover:text-brand-blue">{p.address.city}</Link> /{' '}
          <Link href={`/busca?neighborhood=${encodeURIComponent(p.address.neighborhood)}&city=${encodeURIComponent(p.address.city)}`} className="hover:text-brand-blue">{p.address.neighborhood}</Link>
        </nav>
        <div className="flex gap-2">
          <ShareButton title={p.title} />
          <FavoriteButton id={p._id} variant="button" />
        </div>
      </div>

      <Gallery images={p.images} title={p.title} hasVideo={Boolean(p.videoUrl)} />

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div>
          <div className="flex flex-wrap gap-2">
            {p.featured && <Badge>Destaque</Badge>}
            {p.isLaunch && <Badge tone="success">Lançamento</Badge>}
            <Badge tone="dark">{p.transaction === 'aluguel' ? 'Aluguel' : 'Venda'}</Badge>
            <Badge tone="neutral">{typeLabel(p.type)}</Badge>
          </div>
          <h1 className="mt-3 text-[28px] font-bold leading-tight tracking-tight md:text-4xl">{p.title}</h1>
          <p className="mt-2 flex items-center gap-1.5 text-mute">
            <MapPin className="h-[18px] w-[18px] shrink-0" />
            {[p.address.street, p.address.neighborhood, `${p.address.city} - ${p.address.state}`].filter(Boolean).join(', ')}
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {specs.map((s) => (
              <div key={s.label} className="rounded-2xl border border-line bg-white p-4">
                <s.icon className="h-5 w-5 text-brand-blue" />
                <p className="mt-2 text-xl font-bold">{s.value}</p>
                <p className="text-xs text-mute">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Video / floor plan / 360° tour, right after the key numbers so buyers see it early */}
          <MediaTabs property={p} />

          {p.description && (
            <section className="mt-10">
              <h2 className="mb-3 text-xl font-bold">Sobre o imóvel</h2>
              <p className="max-w-[70ch] whitespace-pre-line leading-relaxed text-mute">{p.description}</p>
            </section>
          )}

          {p.amenities?.length > 0 && (
            <section className="mt-10">
              <h2 className="mb-4 text-xl font-bold">Comodidades</h2>
              <ul className="flex flex-wrap gap-2.5">
                {p.amenities.map((a) => (
                  <li key={a} className="flex items-center gap-2 rounded-xl border border-line bg-white px-3.5 py-2 text-sm">
                    <Check className="h-4 w-4 text-success" /> {a}
                  </li>
                ))}
              </ul>
            </section>
          )}


          <section className="mt-10">
            <h2 className="mb-4 text-xl font-bold">Localização</h2>
            <div className="h-80 overflow-hidden rounded-2xl border border-line">
              <LocationMap lat={lat} lng={lng} approximate={!p.address.street} />
            </div>
            <p className="mt-2 text-xs text-mute">A localização exata é confirmada pelo anunciante na visita.</p>
          </section>

          <div className="mt-8 flex items-center justify-between border-t border-line pt-5 text-xs text-mute">
            <span>
              <Hash className="mr-1 inline h-3.5 w-3.5" />
              Código do anúncio: {p.code}
            </span>
            <ReportButton propertyId={p._id} />
          </div>
        </div>

        <ContactCard property={p} />
      </div>

      {similar?.length > 0 && (
        <section className="pt-16">
          <h2 className="mb-6 text-2xl font-bold tracking-tight">Imóveis parecidos</h2>
          <PropertyGrid items={similar} />
        </section>
      )}
    </div>
  );
}
