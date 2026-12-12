import Image from 'next/image';
import Link from 'next/link';
import PropertyImage from '@/components/property/PropertyImage';
import { ArrowRight, BarChart3, Building2, Home, KeyRound, MapPin, Maximize, Plus, ShieldCheck, Sparkles } from 'lucide-react';
import SearchBox from '@/components/search/SearchBox';
import PropertyGrid from '@/components/property/PropertyGrid';
import Button from '@/components/ui/Button';
import { Card, EmptyState, IconBox, SectionHeader } from '@/components/ui/misc';
import { apiSafe } from '@/lib/api';
import { brl, num } from '@/lib/format';
import { asset } from '@/lib/constants';

const CATEGORIES = [
  { icon: Home, label: 'Comprar imóvel', text: 'Apartamentos, casas e coberturas', href: '/busca?transaction=venda' },
  { icon: KeyRound, label: 'Alugar', text: 'Sem complicação, direto com o dono', href: '/busca?transaction=aluguel' },
  { icon: Sparkles, label: 'Lançamentos', text: 'Imóveis na planta e em obras', href: '/busca?transaction=venda&launch=true' },
  { icon: Building2, label: 'Comercial', text: 'Salas, lojas e galpões', href: '/busca?type=comercial' },
  { icon: Maximize, label: 'Terrenos', text: 'Lotes e terrenos em condomínio', href: '/busca?type=terreno' },
  { icon: Plus, label: 'Anunciar imóvel', text: 'A partir de R$ 89,90', href: '/anunciar' },
];

const TOOLS = [
  { icon: BarChart3, title: 'Simulador de financiamento', text: 'Veja o valor da parcela e quanto você precisa de entrada.', href: '/ferramentas/financiamento' },
  { icon: Maximize, title: 'Preço do m² por bairro', text: 'Compare o valor médio do metro quadrado na sua região.', href: '/bairros' },
  { icon: MapPin, title: 'Explore os bairros', text: 'Encontre o bairro certo antes de escolher o imóvel.', href: '/bairros' },
];

export default async function HomePage() {
  const [featured, localities] = await Promise.all([apiSafe('/properties/featured', { data: [] }), apiSafe('/localities?limit=4', { data: [] })]);

  return (
    <>
      <section className="relative isolate overflow-hidden bg-white">
        <Image
          src={asset('/images/home-hero-sao-paulo.jpg')}
          alt="Ponte Estaiada e o skyline de São Paulo"
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover object-[45%_35%]"
        />
        {/* Light wash: white behind the text on the left, fading out so the bridge and the skyline stay bright */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-white/95 via-white/60 to-transparent md:from-white/90 md:via-white/45" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-soft/60 via-transparent to-transparent" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-32 bg-gradient-to-t from-white to-transparent" />

        {/* Compact on purpose: the search box must be visible on the first screen, even on 768px-tall laptops */}
        <div className="container py-8 md:py-10 lg:py-12">
          <div className="max-w-4xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-blue/20 bg-white/80 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-brand-blue shadow-sm backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-blue" /> Imóveis na palma da sua mão
            </span>
            <h1 className="mt-4 text-[34px] font-bold leading-[1.08] tracking-tight text-brand-graphite md:text-[46px] lg:text-[54px]">
              Encontrou. Gostou. <span className="text-brand-blue">Bateu.</span>
            </h1>
            <p className="mt-3 max-w-2xl text-[15px] text-brand-graphite/75 md:text-base">Imóveis para comprar e alugar com fotos revisadas, mapa e contato direto com o corretor ou proprietário.</p>
            <div className="mt-6">
              <SearchBox />
            </div>
          </div>
        </div>

        {/* Photo credit, required by the CC BY 2.0 licence */}
        <a
          href="https://commons.wikimedia.org/wiki/File:Ponte_Estaiada_e_CENU.jpg"
          target="_blank"
          rel="noopener noreferrer"
          className="absolute bottom-2 right-3 rounded bg-white/70 px-1.5 py-0.5 text-[10px] text-brand-graphite/70 backdrop-blur hover:text-brand-blue"
        >
          Foto: Palácio do Planalto · CC BY 2.0
        </a>

        <div className="absolute bottom-8 right-8 hidden items-center gap-3 rounded-2xl border border-white/60 bg-white/85 p-3 pr-4 shadow-pop backdrop-blur-md 2xl:flex">
          <IconBox icon={ShieldCheck} className="h-10 w-10" />
          <div>
            <p className="text-[13px] font-semibold">Anúncios revisados</p>
            <p className="text-xs text-mute">Cada anúncio passa por moderação</p>
          </div>
        </div>
      </section>

      <section className="container pt-16">
        <SectionHeader title="Comece por aqui" subtitle="O que você está procurando hoje?" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
          {CATEGORIES.map((c) => (
            <Link key={c.label} href={c.href} className="rounded-2xl border border-line bg-white p-5 transition hover:border-brand-blue hover:shadow-card">
              <IconBox icon={c.icon} />
              <p className="mt-3 font-bold">{c.label}</p>
              <p className="mt-1 text-xs text-mute">{c.text}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="container pt-16">
        <SectionHeader
          title="Imóveis em destaque"
          subtitle="Selecionados pela equipe Bateu"
          action={<Button href="/busca" variant="outline" icon={ArrowRight}>Ver todos</Button>}
        />
        {featured.data.length ? (
          <PropertyGrid items={featured.data.slice(0, 8)} />
        ) : (
          <EmptyState icon={Home} title="Nenhum imóvel publicado ainda" text="Assim que os primeiros anúncios forem aprovados, eles aparecem aqui." action={<Button href="/anunciar">Anunciar imóvel</Button>} />
        )}
      </section>

      {localities.data.length > 0 && (
        <section className="container pt-16">
          <SectionHeader title="Explore por bairro" subtitle="Preço médio do m² e imóveis à venda" action={<Button href="/bairros" variant="outline" icon={ArrowRight}>Ver todos os bairros</Button>} />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {localities.data.map((l) => (
              <Link key={`${l.city}-${l.neighborhood}`} href={`/busca?transaction=venda&neighborhood=${encodeURIComponent(l.neighborhood)}&city=${encodeURIComponent(l.city)}`} className="flex items-center gap-4 rounded-2xl border border-line bg-white p-3.5 transition hover:border-brand-blue">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-elevated"><PropertyImage src={l.cover} alt="" sizes="64px" /></div>
                <div className="min-w-0">
                  <p className="font-bold">{l.neighborhood}</p>
                  <p className="text-[13px] font-semibold">{brl(l.avgPricePerSqm)}/m²</p>
                  <p className="text-xs text-mute">
                    {num(l.count)} {l.count === 1 ? 'imóvel' : 'imóveis'} · {l.city}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="container pt-16">
        <SectionHeader title="Ferramentas para decidir melhor" />
        <div className="grid gap-5 md:grid-cols-3">
          {TOOLS.map((t) => (
            <Link key={t.title} href={t.href} className="group rounded-2xl border border-line bg-white p-6 transition hover:border-brand-blue">
              <IconBox icon={t.icon} />
              <h3 className="mt-4 text-lg font-bold">{t.title}</h3>
              <p className="mt-1.5 text-sm text-mute">{t.text}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand-blue">
                Usar agora <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container pt-16">
        <Card className="grid items-center gap-8 border-[1.5px] border-brand-blue p-8 md:grid-cols-[minmax(0,1fr)_auto] md:p-12">
          <div>
            <p className="text-[13px] font-semibold text-brand-blue">Para proprietários e corretores</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight md:text-[28px]">Tem um imóvel? Anuncie na Bateu e venda mais rápido.</h2>
            <p className="mt-2 text-mute">Seu anúncio aparece para quem está procurando agora. Planos a partir de R$ 89,90.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button href="/anunciar" icon={Plus}>Anunciar meu imóvel</Button>
              <Button href="/planos" variant="secondary">Ver planos</Button>
            </div>
          </div>
          <ul className="grid gap-3 text-sm sm:grid-cols-3 md:grid-cols-1">
            {['Contato direto pelo WhatsApp', 'Painel com visitas e contatos', 'Anúncio revisado e destacado'].map((t) => (
              <li key={t} className="flex items-center gap-2.5 rounded-xl bg-soft px-4 py-3 font-semibold">
                <ShieldCheck className="h-[18px] w-[18px] text-brand-blue" /> {t}
              </li>
            ))}
          </ul>
        </Card>
      </section>
    </>
  );
}
