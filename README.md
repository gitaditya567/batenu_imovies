# Bateu Imóveis

Property listing portal for buying, renting and launching real estate in Brazil. Buyers search on a map, save favorites and alerts, and contact advertisers. Owners and brokers publish listings, track leads and buy listing plans. Admins moderate the catalog.

Stack: **MongoDB · Express · React (Next.js 14) · Node.js**, managed as a single npm-workspaces repo.

---

## Quick start (Hinglish)

```bash
# 1. Node 20+ aur MongoDB (local ya Atlas) chahiye
cp server/.env.example server/.env      # MONGODB_URI, JWT_SECRET bharo
cp client/.env.example client/.env.local

# 2. Dependencies install
npm install

# 3. Demo photos download + demo data (users, 16 imóveis, plans, leads, 56 din ke stats)
npm run seed

# 4. Dono (API + web) ek saath chalao
npm run dev
```

- Web: http://localhost:3000
- API: http://localhost:5000/api/health

Docker se: `docker compose up --build`, phir `docker compose exec api npm run seed`.

### Demo logins

| Role | E-mail | Password |
|---|---|---|
| Admin | admin@bateu.com.br | admin123 |
| Corretor (broker) | carla@primeimoveis.com.br | corretor123 |
| Proprietário (owner) | roberto@email.com | dono123 |
| Comprador (user) | mariana@email.com | usuario123 |

---

## Features, mapped to the Figma screens

| Figma screen | Route | What it does |
|---|---|---|
| Home | `/` | Search box with tabs (Comprar / Alugar / Lançamentos), categories, featured listings, popular neighborhoods, tools, and an advertiser CTA |
| Busca | `/busca` | Filters (type, price, area, rooms, baths, parking, amenities), sorting, list + map with "search this area" (bbox), pagination, save search as an alert |
| Imóvel | `/imovel/[slug]` | Gallery with lightbox, photo/video/floor-plan/tour tabs, price per m², condo fee + IPTU, amenities, location map, similar listings, lead form, WhatsApp, reveal phone, schedule visit, share, report. SSR with SEO metadata and JSON-LD |
| Login / Cadastro | `/entrar`, `/cadastrar` | JWT in an httpOnly cookie. Role picker (buyer / owner / broker with CRECI) |
| Anunciar | `/anunciar` | 4-step wizard: details → address (ViaCEP lookup + map pin) → photos (upload, cover, remove) → review. Enforces the plan's listing limit |
| Painel | `/painel` | KPIs, 8-week views chart, latest leads; pages for my listings (pause / sold / edit / delete), lead pipeline, profile |
| — | `/favoritos` | Favorites and saved-search alerts |
| — | `/planos` | Listing plans with Stripe Checkout (mock mode without a key) |
| — | `/admin` | Moderation queue (approve / reject), overview numbers, user reports |
| — | `/bairros`, `/ferramentas/financiamento` | Neighborhood index; financing simulator (SAC and Price tables) |
| — | `/sobre`, `/ajuda`, `/termos`, `/privacidade` | Institutional pages |

Mobile has its own bottom tab bar and responsive layouts for every page.

---

## Project structure

```
bateu-imoveis/
├─ server/                 Express API
│  ├─ src/
│  │  ├─ config/           env + Mongo connection
│  │  ├─ models/           User, Property, Lead, SavedSearch, Plan, Payment, PropertyStat, Report
│  │  ├─ controllers/      one file per resource
│  │  ├─ routes/           mounted under /api
│  │  ├─ middleware/       auth, zod validation, upload, errors
│  │  ├─ validators/       zod schemas
│  │  ├─ services/         storage (Cloudinary/local), email (SMTP/console), payment (Stripe/mock)
│  │  ├─ utils/            buildPropertyQuery, pagination, slugify, ApiError
│  │  └─ seed/             demo data
│  └─ tests/               Jest + supertest
├─ client/                 Next.js App Router
│  └─ src/
│     ├─ app/              pages (see table above)
│     ├─ components/       ui, layout, property, search, forms, dashboard
│     ├─ context/          AuthContext
│     └─ lib/              api client, formatters, constants
└─ docker-compose.yml      mongo + api + web
```

---

## API

Base URL `/api`. Authentication uses the `bateu_token` cookie or an `Authorization: Bearer <token>` header.

| Method | Path | Access | Purpose |
|---|---|---|---|
| POST | /auth/register, /auth/login, /auth/logout | public | Session |
| GET / PATCH | /auth/me | user | Profile |
| GET | /properties | public | Search (`transaction, type, city, neighborhood, q, minPrice, maxPrice, minArea, rooms, baths, parking, amenities, bbox, sort, page`) |
| GET | /properties/featured | public | Home highlights |
| GET | /properties/slug/:slug | public | Detail + similar listings (counts a view) |
| GET | /properties/mine | owner/broker | My listings |
| POST / PATCH / DELETE | /properties, /properties/:id | owner/broker | Manage a listing |
| PATCH | /properties/:id/status | owner/broker | Pause, mark sold, resubmit |
| POST | /properties/:id/leads | public | Send a message to the advertiser |
| POST | /properties/:id/contact | public | Track WhatsApp/phone clicks |
| POST | /properties/:id/report | public | Report a listing |
| GET / POST / DELETE | /me/favorites[/:id] | user | Favorites |
| GET / POST / DELETE | /me/alerts[/:id] | user | Saved searches |
| GET | /me/stats, /me/leads | owner/broker | Dashboard data |
| PATCH | /me/leads/:id | owner/broker | Lead status |
| GET | /plans | public | Plan catalog |
| POST | /plans/checkout | user | Start payment |
| POST | /plans/payments/:id/confirm-mock | user | Confirm in mock mode |
| POST | /plans/webhook | Stripe | Payment confirmation |
| POST | /uploads | owner/broker | Upload images (max 20, 10 MB each) |
| GET | /localities, /cities | public | Neighborhood/city aggregates |
| GET / PATCH | /admin/* | admin | Overview, moderation, reports |

---

## Environment

**server/.env**

| Variable | Notes |
|---|---|
| `MONGODB_URI` | required |
| `JWT_SECRET` | required, long random string |
| `CLIENT_URL` | CORS origin, e.g. `http://localhost:3000` |
| `API_PUBLIC_URL` | Public address of the API, used in photo URLs, e.g. `https://api.bateu.com.br` |
| `CLOUDINARY_*` | optional. Without it, files are saved to `server/uploads` |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | optional. Without them, checkout runs in mock mode |
| `SMTP_*` | optional. Without it, e-mails are printed to the console |

**client/.env.local**: `NEXT_PUBLIC_API_URL`, `API_URL_INTERNAL` (server-side fetches inside Docker), `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SALES_WHATSAPP`.

---

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | API (nodemon) + web (next dev) |
| `npm run build` | Production build of the web app |
| `npm start` | Run both in production mode |
| `npm run photos` | Download the demo photos (runs automatically before seed) |
| `npm run seed` | Reset and load demo data |
| `npm test` | API tests |
| `npm run lint` | ESLint for both workspaces |

---

## Naming conventions

- **Listing code:** every listing gets a sequential code (`BT10001`, `BT10002`, ...). It shows on the listing page and in the dashboard, and the search box accepts it.
- **Listing URL:** `/imovel/apartamento-3-quartos-venda-pinheiros-sao-paulo-sp-98m2-bt10001`
- **Edit URL:** `/anunciar?editar=BT10001`
- **Uploaded photos** keep the advertiser's file name, organised by month: `uploads/imoveis/2026/12/sala-de-estar.jpg`. A repeated name becomes `sala-de-estar-2.jpg`. Cloudinary uses the same names under `bateu/imoveis/2026/12/`.
- **Demo photos** are saved as `server/uploads/amostras/sala-01.jpg`, `cozinha-01.jpg`, `casa-01.jpg`, ... and the site images as `client/public/images/home-casa-com-piscina.jpg` and `login-fachada.jpg`.

## Deployment notes

- **API:** Render, Railway or a VPS with PM2. **Web:** Vercel or the same VPS. **Database:** MongoDB Atlas (São Paulo region for latency).
- Set `NODE_ENV=production` and serve over HTTPS. The auth cookie is `secure` + `sameSite=none` in production, so the API and web need HTTPS.
- Register the Stripe webhook at `https://<api-domain>/api/plans/webhook`.
- The 2dsphere index on `Property.location` is created automatically. Run `npm run seed` only on non-production databases.

## Before going live

- Replace the demo photos (`uploads/amostras`, `client/public/images`) with the client's real property photos.
- Have a lawyer review the Terms and Privacy pages (LGPD). The current text is a placeholder.
- Add the client's real WhatsApp sales number and support e-mail.
- Logo files are in `client/public/brand`. Use only the originals from the brand manual.
