import { PROPERTY_TYPES } from './constants';

const brlFmt = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const numFmt = new Intl.NumberFormat('pt-BR');

export const brl = (n) => brlFmt.format(n || 0).replace(/ /g, ' ');
export const num = (n) => numFmt.format(n || 0);

export const priceLabel = (p) => `${brl(p.price)}${p.transaction === 'aluguel' ? '/mês' : ''}`;

export function feesLabel(p) {
  return [p.condoFee ? `Cond. ${brl(p.condoFee)}` : null, p.iptu ? `IPTU ${brl(p.iptu)}` : null].filter(Boolean).join(' · ');
}

/** Short price for map pins: R$ 1,25 mi · R$ 890 mil · R$ 4,5 mil/mês */
export function compactPrice(p) {
  const v = p.price;
  const fmt = (x) => x.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
  const base = v >= 1e6 ? `R$ ${fmt(v / 1e6)} mi` : v >= 1e3 ? `R$ ${fmt(Math.round(v / 100) / 10)} mil` : brl(v);
  return p.transaction === 'aluguel' ? `${base}/mês` : base;
}

export const typeLabel = (t) => PROPERTY_TYPES.find((x) => x.value === t)?.label || t;

export function propertyHeadline(p) {
  const rooms = p.bedrooms ? ` com ${p.bedrooms} ${p.bedrooms === 1 ? 'quarto' : 'quartos'}` : '';
  return `${typeLabel(p.type)}${rooms} ${p.transaction === 'aluguel' ? 'para alugar' : 'à venda'}`;
}

export const addressLine = (a = {}) => [a.neighborhood, a.city].filter(Boolean).join(', ');

export function timeAgo(date) {
  const s = Math.round((Date.now() - new Date(date).getTime()) / 1000);
  if (s < 3600) return `há ${Math.max(1, Math.round(s / 60))} min`;
  if (s < 86400) return `há ${Math.round(s / 3600)} h`;
  const d = Math.round(s / 86400);
  return d === 1 ? 'ontem' : `há ${d} dias`;
}

export const onlyDigits = (s = '') => String(s).replace(/\D/g, '');

export function formatPhone(s = '') {
  const d = onlyDigits(s).slice(0, 11);
  if (d.length <= 10) return d.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3').replace(/-$/, '');
  return d.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3');
}
