export const PROPERTY_TYPES = [
  { value: 'apartamento', label: 'Apartamento' },
  { value: 'casa', label: 'Casa' },
  { value: 'cobertura', label: 'Cobertura' },
  { value: 'studio', label: 'Studio' },
  { value: 'comercial', label: 'Comercial' },
  { value: 'terreno', label: 'Terreno' },
];

export const TRANSACTIONS = [
  { value: 'venda', label: 'Comprar' },
  { value: 'aluguel', label: 'Alugar' },
];

export const PRICE_OPTIONS = {
  venda: [300000, 500000, 750000, 1000000, 1500000, 2000000, 3000000, 5000000],
  aluguel: [1500, 2500, 3500, 5000, 7500, 10000, 15000],
};

export const AMENITIES = [
  'Varanda gourmet', 'Piscina', 'Academia', 'Portaria 24h', 'Elevador', 'Aceita pet', 'Salão de festas',
  'Churrasqueira', 'Jardim', 'Quintal', 'Armários planejados', 'Ar-condicionado', 'Mobiliado', 'Playground',
];

export const PROPERTY_STATUS = {
  rascunho: { label: 'Rascunho', tone: 'neutral' },
  pendente: { label: 'Em análise', tone: 'warning' },
  ativo: { label: 'Ativo', tone: 'success' },
  pausado: { label: 'Pausado', tone: 'neutral' },
  vendido: { label: 'Vendido/alugado', tone: 'blue' },
  rejeitado: { label: 'Recusado', tone: 'danger' },
};

export const LEAD_STATUS = {
  novo: 'Novo',
  respondido: 'Respondido',
  visita: 'Visita agendada',
  fechado: 'Negócio fechado',
  perdido: 'Perdido',
};

export const LEAD_CHANNEL = { formulario: 'Formulário', whatsapp: 'WhatsApp', telefone: 'Telefone', visita: 'Visita' };

export const SORTS = [
  { value: 'relevance', label: 'Mais relevantes' },
  { value: 'newest', label: 'Mais recentes' },
  { value: 'price_asc', label: 'Menor preço' },
  { value: 'price_desc', label: 'Maior preço' },
  { value: 'area_desc', label: 'Maior área' },
];

// Sub-path the site is served under, e.g. '/imoveis' (empty = domain root). Must match next.config basePath.
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/$/, '');
/** Path of a file in /public. next/image does not add basePath to string src, so we add it here. */
export const asset = (path) => `${BASE_PATH}${path}`;

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
export const SALES_WHATSAPP = process.env.NEXT_PUBLIC_SALES_WHATSAPP || '5511999999999';
