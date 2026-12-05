'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import clsx from 'clsx';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, ImagePlus, Loader2, LocateFixed, Star, Trash2 } from 'lucide-react';
import RequireAuth from '@/components/layout/RequireAuth';
import { LocationMap } from '@/components/property/maps';
import PropertyCard from '@/components/property/PropertyCard';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import { Checkbox, Input, Select, Textarea } from '@/components/ui/Field';
import { Alert, Card } from '@/components/ui/misc';
import { api } from '@/lib/api';
import { AMENITIES, PROPERTY_TYPES } from '@/lib/constants';
import { onlyDigits, typeLabel } from '@/lib/format';
import { useAuth } from '@/context/AuthContext';

const STEPS = ['Tipo', 'Localização', 'Detalhes', 'Fotos e preço'];
const EMPTY = {
  transaction: 'venda', type: 'apartamento', isLaunch: false,
  address: { zip: '', street: '', number: '', neighborhood: '', city: '', state: '' },
  location: null,
  area: '', bedrooms: '', suites: '', bathrooms: '', parking: '', amenities: [],
  title: '', description: '',
  images: [], price: '', condoFee: '', iptu: '', videoUrl: '', tourUrl: '', floorPlanUrl: '',
};

function validateStep(step, f) {
  const e = {};
  if (step === 1) {
    if (!f.address.neighborhood) e.neighborhood = 'Informe o bairro';
    if (!f.address.city) e.city = 'Informe a cidade';
    if (!/^[A-Za-z]{2}$/.test(f.address.state)) e.state = 'UF com 2 letras';
    if (!f.location) e.location = 'Marque o imóvel no mapa (clique no mapa ou use "Localizar endereço")';
  }
  if (step === 2) {
    if (!Number(f.area)) e.area = 'Informe a área';
    if (f.title.trim().length < 10) e.title = 'Escreva um título com pelo menos 10 caracteres';
  }
  if (step === 3) {
    if (!Number(f.price)) e.price = 'Informe o preço';
    if (!f.images.length) e.images = 'Envie pelo menos uma foto';
  }
  return e;
}

function Wizard() {
  const { user, refresh } = useAuth();
  const router = useRouter();
  const editCode = useSearchParams().get('editar'); // /anunciar?editar=BT10001
  const [editId, setEditId] = useState(null);
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | saving | done | plan | error
  const [message, setMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [geoBusy, setGeoBusy] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    if (!editCode) return;
    api('/properties/mine').then(({ data }) => {
      const p = data.find((x) => x.code === editCode.toUpperCase());
      if (!p) return;
      setEditId(p._id);
      const s = (v) => (v === undefined || v === null ? '' : String(v));
      setForm({
        ...EMPTY, ...p,
        address: { ...EMPTY.address, ...p.address },
        location: { lat: p.location.coordinates[1], lng: p.location.coordinates[0] },
        area: s(p.area), bedrooms: s(p.bedrooms), suites: s(p.suites), bathrooms: s(p.bathrooms), parking: s(p.parking),
        price: s(p.price), condoFee: s(p.condoFee), iptu: s(p.iptu),
        videoUrl: p.videoUrl || '', tourUrl: p.tourUrl || '', floorPlanUrl: p.floorPlanUrl || '',
      });
    });
  }, [editCode]);

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };
  const setAddr = (k, v) => {
    setForm((f) => ({ ...f, address: { ...f.address, [k]: v } }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  async function lookupCep(cep) {
    const d = onlyDigits(cep);
    if (d.length !== 8) return;
    try {
      const r = await fetch(`https://viacep.com.br/ws/${d}/json/`).then((x) => x.json());
      if (!r.erro) setForm((f) => ({ ...f, address: { ...f.address, street: r.logradouro, neighborhood: r.bairro, city: r.localidade, state: r.uf } }));
    } catch {
      /* the user can still type the address */
    }
  }

  async function geocode() {
    const a = form.address;
    const q = [a.street && `${a.street} ${a.number}`, a.neighborhood, a.city, a.state, 'Brasil'].filter(Boolean).join(', ');
    setGeoBusy(true);
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`, { headers: { 'Accept-Language': 'pt-BR' } }).then((x) => x.json());
      if (r[0]) set('location', { lat: Number(r[0].lat), lng: Number(r[0].lon) });
      else setErrors((e) => ({ ...e, location: 'Endereço não encontrado. Clique no mapa para marcar o local.' }));
    } finally {
      setGeoBusy(false);
    }
  }

  async function upload(files) {
    if (!files?.length) return;
    const fd = new FormData();
    [...files].slice(0, 20 - form.images.length).forEach((f) => fd.append('images', f));
    setUploading(true);
    try {
      const { data } = await api('/uploads', { method: 'POST', body: fd });
      set('images', [...form.images, ...data]);
    } catch (err) {
      setErrors((e) => ({ ...e, images: err.message }));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  const next = () => {
    const e = validateStep(step, form);
    setErrors(e);
    if (!Object.keys(e).length) {
      setStep((s) => s + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  async function submit() {
    const e = validateStep(3, form);
    setErrors(e);
    if (Object.keys(e).length) return;
    setStatus('saving');
    const n = (v) => Number(onlyDigits(v)) || 0;
    const body = {
      ...form,
      address: { ...form.address, state: form.address.state.toUpperCase() },
      area: Number(form.area), bedrooms: n(form.bedrooms), suites: n(form.suites), bathrooms: n(form.bathrooms), parking: n(form.parking),
      price: n(form.price), condoFee: n(form.condoFee), iptu: n(form.iptu),
      images: form.images.map(({ url, publicId }) => ({ url, publicId })),
    };
    ['_id', 'slug', 'owner', 'status', 'views', 'leadsCount', 'createdAt', 'updatedAt', 'publishedAt', 'featured', 'pricePerSqm', 'id', 'contactClicks', 'rejectionReason', 'featuredUntil'].forEach((k) => delete body[k]);
    try {
      await api(editId ? `/properties/${editId}` : '/properties', { method: editId ? 'PATCH' : 'POST', body });
      setStatus('done');
    } catch (err) {
      if (err.status === 403) {
        setStatus('plan');
        setMessage(err.message);
      } else {
        setErrors(err.fieldErrors || {});
        setMessage(err.message);
        setStatus('error');
      }
    }
  }

  const preview = useMemo(
    () => ({
      _id: 'preview', slug: '', title: form.title || `${typeLabel(form.type)} em ${form.address.neighborhood || 'seu bairro'}`,
      transaction: form.transaction, type: form.type, price: Number(onlyDigits(form.price)) || 0,
      condoFee: Number(onlyDigits(form.condoFee)) || 0, iptu: Number(onlyDigits(form.iptu)) || 0,
      area: Number(form.area) || 0, bedrooms: Number(form.bedrooms) || 0, bathrooms: Number(form.bathrooms) || 0, parking: Number(form.parking) || 0,
      address: form.address, images: form.images, isLaunch: form.isLaunch,
    }),
    [form],
  );

  if (user.role === 'user') {
    return (
      <div className="container max-w-xl py-16">
        <Card className="p-8 text-center">
          <h1 className="text-2xl font-bold">Anuncie seu imóvel</h1>
          <p className="mt-2 text-mute">Sua conta é de comprador. Mude para conta de proprietário para publicar anúncios — seus favoritos continuam salvos.</p>
          <Button className="mt-6" onClick={async () => { await api('/auth/me', { method: 'PATCH', body: { role: 'owner' } }); await refresh(); }}>
            Mudar para proprietário
          </Button>
        </Card>
      </div>
    );
  }

  if (status === 'done' || status === 'plan') {
    return (
      <div className="container max-w-xl py-16">
        <Card className="p-8 text-center">
          {status === 'done' ? (
            <>
              <CheckCircle2 className="mx-auto h-14 w-14 text-success" />
              <h1 className="mt-4 text-2xl font-bold">{editCode ? 'Alterações salvas!' : 'Anúncio enviado para análise!'}</h1>
              <p className="mt-2 text-mute">Nossa equipe revisa em até 24 horas. Você acompanha o status no painel.</p>
              <div className="mt-6 flex justify-center gap-3">
                <Button href="/painel/imoveis">Ir para meus imóveis</Button>
                {!editCode && <Button variant="secondary" onClick={() => { setForm(EMPTY); setStep(0); setStatus('idle'); }}>Novo anúncio</Button>}
              </div>
            </>
          ) : (
            <>
              <h1 className="text-2xl font-bold">Falta só escolher um plano</h1>
              <p className="mt-2 text-mute">{message}. Seus dados ficam guardados nesta página enquanto você contrata.</p>
              <div className="mt-6 flex justify-center gap-3">
                <Button href="/planos">Ver planos</Button>
                <Button variant="secondary" onClick={() => setStatus('idle')}>Voltar ao anúncio</Button>
              </div>
            </>
          )}
        </Card>
      </div>
    );
  }

  return (
    <div className="container max-w-6xl py-10">
      <h1 className="text-3xl font-bold tracking-tight">{editCode ? 'Editar anúncio' : 'Anunciar imóvel'}</h1>
      <p className="mt-1.5 text-mute">Leva menos de 5 minutos. O anúncio entra no ar após a revisão da nossa equipe.</p>

      <ol className="my-8 flex flex-wrap items-center gap-3">
        {STEPS.map((s, i) => (
          <li key={s} className="flex flex-1 items-center gap-3">
            <button type="button" disabled={i > step} onClick={() => setStep(i)} className={clsx('flex items-center gap-2.5 text-sm font-semibold', i <= step ? 'text-ink' : 'text-mute')}>
              <span className={clsx('grid h-8 w-8 place-items-center rounded-full border text-[13px]', i < step ? 'border-success bg-success text-white' : i === step ? 'border-brand-blue bg-brand-blue text-white' : 'border-line bg-white')}>
                {i < step ? <Check className="h-4 w-4" /> : i + 1}
              </span>
              <span className="whitespace-nowrap">{s}</span>
            </button>
            {i < STEPS.length - 1 && <span className={clsx('hidden h-0.5 flex-1 sm:block', i < step ? 'bg-success' : 'bg-line')} />}
          </li>
        ))}
      </ol>

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="p-6 md:p-8">
          {status === 'error' && <div className="mb-5"><Alert>{message}</Alert></div>}

          {step === 0 && (
            <div className="space-y-7">
              <div>
                <h2 className="mb-3 text-lg font-bold">Qual é o negócio?</h2>
                <div className="flex gap-2">
                  <Chip active={form.transaction === 'venda'} onClick={() => set('transaction', 'venda')}>Venda</Chip>
                  <Chip active={form.transaction === 'aluguel'} onClick={() => set('transaction', 'aluguel')}>Aluguel</Chip>
                </div>
              </div>
              <div>
                <h2 className="mb-3 text-lg font-bold">Tipo de imóvel</h2>
                <div className="flex flex-wrap gap-2">
                  {PROPERTY_TYPES.map((t) => (
                    <Chip key={t.value} active={form.type === t.value} onClick={() => set('type', t.value)}>{t.label}</Chip>
                  ))}
                </div>
              </div>
              {form.transaction === 'venda' && <Checkbox label="É um lançamento (na planta ou em obras)" checked={form.isLaunch} onChange={(e) => set('isLaunch', e.target.checked)} />}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold">Onde fica o imóvel?</h2>
              <div className="grid gap-4 sm:grid-cols-[180px_minmax(0,1fr)_120px]">
                <Input label="CEP" inputMode="numeric" placeholder="00000-000" value={form.address.zip} onChange={(e) => setAddr('zip', e.target.value)} onBlur={(e) => lookupCep(e.target.value)} />
                <Input label="Rua" value={form.address.street} onChange={(e) => setAddr('street', e.target.value)} />
                <Input label="Número" value={form.address.number} onChange={(e) => setAddr('number', e.target.value)} />
              </div>
              <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_100px]">
                <Input label="Bairro" value={form.address.neighborhood} onChange={(e) => setAddr('neighborhood', e.target.value)} error={errors.neighborhood} />
                <Input label="Cidade" value={form.address.city} onChange={(e) => setAddr('city', e.target.value)} error={errors.city} />
                <Input label="UF" maxLength={2} value={form.address.state} onChange={(e) => setAddr('state', e.target.value.toUpperCase())} error={errors.state} />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <p className="text-sm text-mute">Confirme a posição no mapa. Clique para ajustar o pino.</p>
                <Button variant="secondary" size="sm" icon={geoBusy ? Loader2 : LocateFixed} onClick={geocode} disabled={geoBusy || !form.address.city}>Localizar endereço</Button>
              </div>
              <div className="h-72 overflow-hidden rounded-2xl border border-line">
                <LocationMap lat={form.location?.lat ?? -23.5505} lng={form.location?.lng ?? -46.6333} zoom={form.location ? 16 : 11} onPick={(loc) => set('location', loc)} />
              </div>
              {errors.location && <p className="text-[13px] font-medium text-danger">{errors.location}</p>}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold">Detalhes do imóvel</h2>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
                <Input label="Área (m²)" inputMode="numeric" value={form.area} onChange={(e) => set('area', onlyDigits(e.target.value))} error={errors.area} />
                {[['bedrooms', 'Quartos'], ['suites', 'Suítes'], ['bathrooms', 'Banheiros'], ['parking', 'Vagas']].map(([k, l]) => (
                  <Select key={k} label={l} value={form[k]} onChange={(e) => set(k, e.target.value)} options={[0, 1, 2, 3, 4, 5, 6].map((n) => ({ value: String(n), label: n === 6 ? '6+' : String(n) }))} placeholder="—" />
                ))}
              </div>
              <div>
                <p className="mb-2 text-[13px] font-semibold">Comodidades</p>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {AMENITIES.map((a) => (
                    <Checkbox key={a} label={a} checked={form.amenities.includes(a)} onChange={() => set('amenities', form.amenities.includes(a) ? form.amenities.filter((x) => x !== a) : [...form.amenities, a])} />
                  ))}
                </div>
              </div>
              <Input label="Título do anúncio" hint={`${form.title.length}/120`} maxLength={120} placeholder="Ex: Apartamento com 3 quartos e varanda perto do metrô" value={form.title} onChange={(e) => set('title', e.target.value)} error={errors.title} />
              <Textarea label="Descrição" hint="opcional" rows={6} placeholder="Conte o que o imóvel tem de melhor: luz, vista, reforma, o que fica perto…" value={form.description} onChange={(e) => set('description', e.target.value)} />
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <div className="mb-3 flex items-baseline justify-between">
                  <h2 className="text-lg font-bold">Fotos</h2>
                  <span className="text-xs text-mute">{form.images.length}/20 · a primeira é a capa</span>
                </div>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => { e.preventDefault(); upload(e.dataTransfer.files); }}
                  className="flex w-full flex-col items-center gap-2 rounded-2xl border-[1.5px] border-dashed border-brand-blue bg-soft px-6 py-8 text-center"
                >
                  {uploading ? <Loader2 className="h-7 w-7 animate-spin text-brand-blue" /> : <ImagePlus className="h-7 w-7 text-brand-blue" />}
                  <span className="font-bold">{uploading ? 'Enviando fotos…' : 'Arraste suas fotos aqui ou clique para escolher'}</span>
                  <span className="text-xs text-mute">JPG, PNG ou WEBP até 10 MB cada. Fotos na horizontal ficam melhores.</span>
                </button>
                <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => upload(e.target.files)} />
                {errors.images && <p className="mt-2 text-[13px] font-medium text-danger">{errors.images}</p>}
                {form.images.length > 0 && (
                  <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
                    {form.images.map((img, i) => (
                      <div key={img.url} className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-elevated">
                        <img src={img.url} alt="" className="h-full w-full object-cover" />
                        {i === 0 && <span className="absolute left-1.5 top-1.5 rounded-md bg-brand-blue px-2 py-0.5 text-[11px] font-semibold text-white">Capa</span>}
                        <div className="absolute inset-x-1.5 bottom-1.5 flex justify-end gap-1 opacity-0 transition group-hover:opacity-100">
                          {i > 0 && (
                            <button type="button" title="Usar como capa" onClick={() => set('images', [img, ...form.images.filter((_, j) => j !== i)])} className="grid h-7 w-7 place-items-center rounded-lg bg-white/95">
                              <Star className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button type="button" title="Remover" onClick={() => set('images', form.images.filter((_, j) => j !== i))} className="grid h-7 w-7 place-items-center rounded-lg bg-white/95 text-danger">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <Input label={form.transaction === 'aluguel' ? 'Aluguel (R$/mês)' : 'Preço de venda (R$)'} inputMode="numeric" value={form.price} onChange={(e) => set('price', onlyDigits(e.target.value))} error={errors.price} />
                <Input label="Condomínio (R$/mês)" inputMode="numeric" value={form.condoFee} onChange={(e) => set('condoFee', onlyDigits(e.target.value))} />
                <Input label="IPTU (R$/mês)" inputMode="numeric" value={form.iptu} onChange={(e) => set('iptu', onlyDigits(e.target.value))} />
              </div>
              <details className="rounded-xl border border-line p-4">
                <summary className="cursor-pointer text-sm font-semibold">Vídeo, tour 360° e planta (opcional)</summary>
                <div className="mt-4 grid gap-4">
                  <Input label="Link do vídeo (YouTube ou Vimeo)" placeholder="https://youtube.com/…" value={form.videoUrl} onChange={(e) => set('videoUrl', e.target.value)} error={errors.videoUrl} />
                  <Input label="Link do tour 360°" placeholder="https://…" value={form.tourUrl} onChange={(e) => set('tourUrl', e.target.value)} error={errors.tourUrl} />
                  <Input label="Link da imagem da planta" placeholder="https://…" value={form.floorPlanUrl} onChange={(e) => set('floorPlanUrl', e.target.value)} error={errors.floorPlanUrl} />
                </div>
              </details>
            </div>
          )}

          <div className="mt-8 flex justify-between border-t border-line pt-6">
            <Button variant="secondary" icon={ArrowLeft} onClick={() => (step ? setStep(step - 1) : router.back())}>Voltar</Button>
            {step < 3 ? (
              <Button onClick={next}>Continuar <ArrowRight className="h-[18px] w-[18px]" /></Button>
            ) : (
              <Button onClick={submit} loading={status === 'saving'}>{editCode ? 'Salvar alterações' : 'Enviar para análise'}</Button>
            )}
          </div>
        </Card>

        <aside className="hidden space-y-4 lg:block">
          <p className="text-[13px] font-semibold text-mute">Pré-visualização</p>
          <div className="pointer-events-none"><PropertyCard property={preview} /></div>
          <div className="rounded-2xl bg-soft p-5 text-sm">
            <p className="font-bold">Dicas para vender mais rápido</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-mute">
              <li>Fotos com luz natural, na horizontal</li>
              <li>Condomínio e IPTU com valores reais</li>
              <li>Cite metrô, escolas e parques próximos</li>
            </ul>
          </div>
          <p className="text-xs text-mute">Precisa de ajuda? <Link href="/ajuda" className="font-semibold text-brand-blue">Fale com a gente</Link></p>
        </aside>
      </div>
    </div>
  );
}

export default function ListingWizard() {
  return (
    <RequireAuth>
      <Wizard />
    </RequireAuth>
  );
}
