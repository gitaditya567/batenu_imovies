// Sample data for local development and demos.
// Demo photos point straight at the Unsplash CDN (free licence), so they show on any server without copying files.
// The 'demo:' publicId tells deleteImage() never to delete them (they are shared by several listings).
import { SAMPLE_PHOTOS } from './sample-photos.js';

const photo = (file) => ({ url: SAMPLE_PHOTOS[file], publicId: `demo:${file}` });
const pad = (n) => String(n).padStart(2, '0');

const sala = (i) => photo(`sala-${pad((i % 5) + 1)}.jpg`);
const cozinha = (i) => photo(`cozinha-${pad((i % 3) + 1)}.jpg`);
const quarto = (i) => photo(`quarto-${pad((i % 2) + 1)}.jpg`);
const banheiro = () => photo('banheiro-01.jpg');
const predio = (i) => photo(`predio-${pad((i % 2) + 1)}.jpg`);
const casa = (i) => photo(`casa-${pad((i % 8) + 1)}.jpg`);

const apt = (i) => [sala(i), cozinha(i), quarto(i), banheiro(), predio(i)];
const home = (i) => [casa(i), sala(i + 2), cozinha(i + 1), quarto(i + 1), banheiro()];

export const plans = [
  { code: 'proprietario', name: 'Proprietário', audience: 'owner', priceCents: 8990, durationDays: 180, listingLimit: 1, featuredSlots: 1, order: 1,
    features: ['1 imóvel anunciado', 'Destaque por 6 meses', 'Até 30 fotos e vídeo', 'Contato direto por WhatsApp'] },
  { code: 'corretor-padrao', name: 'Corretor Padrão', audience: 'broker', priceCents: null, durationDays: 30, listingLimit: 5, order: 2,
    features: ['A partir de 5 anúncios', 'Painel do corretor', 'Leads em tempo real', 'Relatório mensal'] },
  { code: 'corretor-superior', name: 'Corretor Superior', audience: 'broker', priceCents: null, durationDays: 30, listingLimit: 25, featuredSlots: 5, highlight: true, order: 3,
    features: ['A partir de 25 anúncios', 'Tudo do Padrão', '5 anúncios em destaque', 'Integração XML'] },
  { code: 'corretor-exclusivo', name: 'Corretor Exclusivo', audience: 'broker', priceCents: null, durationDays: 30, listingLimit: 80, featuredSlots: 20, order: 4,
    features: ['A partir de 80 anúncios', 'Tudo do Superior', 'Gerente de conta', 'Prioridade na busca'] },
];

export const users = [
  { name: 'Admin Bateu', email: 'admin@bateu.com.br', password: 'admin123', role: 'admin' },
  { name: 'Carla Mendes', email: 'carla@primeimoveis.com.br', password: 'corretor123', role: 'broker', phone: '11987654321',
    creci: '123456-F', agency: 'Prime Imóveis', plan: { code: 'corretor-superior', listingLimit: 25 } },
  { name: 'Roberto Alves', email: 'roberto@email.com', password: 'dono123', role: 'owner', phone: '21991234567', plan: { code: 'proprietario', listingLimit: 1 } },
  { name: 'Mariana Lopes', email: 'mariana@email.com', password: 'usuario123', role: 'user', phone: '11999990000' },
];

const AMEN_APT = ['Varanda gourmet', 'Piscina', 'Academia', 'Portaria 24h', 'Elevador', 'Aceita pet', 'Salão de festas'];
const AMEN_HOUSE = ['Piscina', 'Churrasqueira', 'Jardim', 'Quintal', 'Aceita pet', 'Armários planejados'];

// Demo property videos (public YouTube tours, used as placeholders), keyed by row index. Replace with the client's own videos.
const VIDEOS = {
  0: 'https://www.youtube.com/watch?v=o3vBqGsxJVk',
  5: 'https://www.youtube.com/watch?v=2TaiDj8158I',
};

// [title, transaction, type, price, condo, iptu, area, bed, suites, bath, park, street, neighborhood, city, state, lat, lng, featured, launch]
const rows = [
  ['Apartamento com 3 quartos e varanda gourmet', 'venda', 'apartamento', 1250000, 980, 320, 98, 3, 1, 2, 2, 'Rua dos Pinheiros, 1200', 'Pinheiros', 'São Paulo', 'SP', -23.5664, -46.6853, true],
  ['Apartamento com varanda perto do metrô Fradique', 'venda', 'apartamento', 890000, 720, 210, 74, 2, 1, 2, 1, 'Rua Cardeal Arcoverde, 900', 'Pinheiros', 'São Paulo', 'SP', -23.5612, -46.6826],
  ['Cobertura duplex com vista para a cidade', 'venda', 'cobertura', 1480000, 1250, 410, 120, 3, 2, 3, 2, 'Rua Fradique Coutinho, 650', 'Pinheiros', 'São Paulo', 'SP', -23.5598, -46.6881, true],
  ['Studio mobiliado a 300 m do metrô', 'aluguel', 'studio', 4500, 1100, 280, 42, 1, 0, 1, 1, 'Rua Harmonia, 88', 'Vila Madalena', 'São Paulo', 'SP', -23.5537, -46.6918],
  ['Apartamento com cozinha integrada e sacada', 'venda', 'apartamento', 980000, 690, 250, 78, 2, 1, 2, 1, 'Rua Domingos de Morais, 2100', 'Vila Mariana', 'São Paulo', 'SP', -23.5893, -46.6346],
  ['Apartamento alto padrão em Moema, andar alto', 'venda', 'apartamento', 1690000, 1400, 520, 115, 3, 2, 3, 2, 'Alameda dos Maracatins, 400', 'Moema', 'São Paulo', 'SP', -23.6012, -46.6676, true],
  ['Casa térrea com piscina e jardim', 'venda', 'casa', 2890000, 0, 740, 320, 4, 3, 5, 4, 'Rua Arcipreste Andrade, 450', 'Alto da Boa Vista', 'São Paulo', 'SP', -23.6379, -46.6996, true],
  ['Apartamento reformado em Perdizes', 'venda', 'apartamento', 1120000, 890, 300, 92, 3, 1, 2, 2, 'Rua Cardoso de Almeida, 1500', 'Perdizes', 'São Paulo', 'SP', -23.5376, -46.6744],
  ['Apartamento para alugar com 2 quartos em Moema', 'aluguel', 'apartamento', 6200, 1300, 240, 70, 2, 1, 2, 1, 'Avenida Ibirapuera, 2500', 'Moema', 'São Paulo', 'SP', -23.6045, -46.6653],
  ['Sala comercial pronta na Faria Lima', 'aluguel', 'comercial', 14500, 2900, 900, 95, 0, 0, 2, 2, 'Avenida Brigadeiro Faria Lima, 3000', 'Itaim Bibi', 'São Paulo', 'SP', -23.5869, -46.6822],
  ['Lançamento: apartamentos de 2 e 3 quartos na Vila Mariana', 'venda', 'apartamento', 760000, 650, 190, 64, 2, 1, 2, 1, 'Rua Vergueiro, 3600', 'Vila Mariana', 'São Paulo', 'SP', -23.5848, -46.6381, false, true],
  ['Apartamento com vista para o mar em Botafogo', 'venda', 'apartamento', 1350000, 1150, 380, 88, 2, 1, 2, 1, 'Rua Voluntários da Pátria, 190', 'Botafogo', 'Rio de Janeiro', 'RJ', -22.9519, -43.1869, true],
  ['Apartamento mobiliado de 2 quartos em Copacabana', 'aluguel', 'apartamento', 5800, 1250, 230, 75, 2, 0, 2, 0, 'Rua Barata Ribeiro, 500', 'Copacabana', 'Rio de Janeiro', 'RJ', -22.9681, -43.1858],
  ['Sobrado reformado com quintal no Batel', 'venda', 'casa', 1120000, 0, 290, 160, 3, 1, 3, 2, 'Rua Bispo Dom José, 300', 'Batel', 'Curitiba', 'PR', -25.4422, -49.2894],
  ['Apartamento compacto na Savassi, ótimo para investir', 'venda', 'apartamento', 620000, 520, 150, 52, 1, 1, 1, 1, 'Rua Pernambuco, 1000', 'Savassi', 'Belo Horizonte', 'MG', -19.9381, -43.9346],
  ['Terreno plano em condomínio fechado', 'venda', 'terreno', 480000, 450, 120, 450, 0, 0, 0, 0, 'Alameda das Palmeiras, s/n', 'Alphaville', 'Barueri', 'SP', -23.4986, -46.8494],
];

export function buildProperties(ownerIds) {
  return rows.map((r, i) => {
    const [title, transaction, type, price, condoFee, iptu, area, bedrooms, suites, bathrooms, parking, street, neighborhood, city, state, lat, lng, featured = false, isLaunch = false] = r;
    const isHouse = type === 'casa';
    const images = type === 'comercial' ? [photo('escritorio-01.jpg'), photo('escritorio-02.jpg')] : type === 'terreno' ? [photo('terreno-01.jpg')] : isHouse ? home(i) : apt(i);
    return {
      title, transaction, type, price, condoFee, iptu, area, bedrooms, suites, bathrooms, parking, featured, isLaunch,
      description:
        type === 'terreno'
          ? `Terreno plano de ${area} m² em condomínio com segurança 24h, área verde e clube. Documentação em dia, pronto para construir.`
          : `${title} em ${neighborhood}. Imóvel bem iluminado, com ambientes integrados e acabamento de qualidade. Perto de comércio, transporte e escolas. Agende uma visita e conheça pessoalmente.`,
      amenities: type === 'terreno' ? ['Portaria 24h', 'Área verde'] : isHouse ? AMEN_HOUSE : AMEN_APT.slice(0, 4 + (i % 4)),
      address: { street, neighborhood, city, state },
      location: { type: 'Point', coordinates: [lng, lat] },
      images,
      videoUrl: VIDEOS[i],
      owner: ownerIds[i % ownerIds.length],
      status: 'ativo',
      views: 200 + ((i * 137) % 900),
      publishedAt: new Date(Date.now() - (i + 1) * 2 * 864e5),
    };
  });
}

export const leadNames = ['Rafael Souza', 'Juliana Costa', 'Marcos Lima', 'Ana Paula Reis', 'Bruno Carvalho', 'Fernanda Rocha', 'Lucas Martins', 'Patrícia Gomes'];
