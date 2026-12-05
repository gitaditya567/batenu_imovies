import { z } from 'zod';
import { PROPERTY_TYPES, TRANSACTIONS } from '../models/index.js';

const money = z.coerce.number().min(0);
const int = z.coerce.number().int().min(0);

export const propertyBodySchema = z.object({
  title: z.string().trim().min(10, 'Título muito curto').max(120),
  description: z.string().trim().max(5000).optional().default(''),
  transaction: z.enum(TRANSACTIONS),
  type: z.enum(PROPERTY_TYPES),
  isLaunch: z.coerce.boolean().optional().default(false),
  price: money.refine((v) => v > 0, 'Informe o preço'),
  condoFee: money.optional().default(0),
  iptu: money.optional().default(0),
  area: z.coerce.number().min(1, 'Informe a área'),
  bedrooms: int.optional().default(0),
  suites: int.optional().default(0),
  bathrooms: int.optional().default(0),
  parking: int.optional().default(0),
  amenities: z.array(z.string().trim().max(40)).max(40).optional().default([]),
  address: z.object({
    street: z.string().trim().max(120).optional(),
    number: z.string().trim().max(20).optional(),
    neighborhood: z.string().trim().min(2, 'Informe o bairro'),
    city: z.string().trim().min(2, 'Informe a cidade'),
    state: z.string().trim().length(2, 'UF com 2 letras'),
    zip: z.string().trim().max(10).optional(),
  }),
  location: z.object({ lat: z.coerce.number().min(-90).max(90), lng: z.coerce.number().min(-180).max(180) }),
  images: z.array(z.object({ url: z.string().url(), publicId: z.string().optional() })).max(30).optional().default([]),
  videoUrl: z.string().url().optional().or(z.literal('')),
  floorPlanUrl: z.string().url().optional().or(z.literal('')),
  tourUrl: z.string().url().optional().or(z.literal('')),
});

export const propertyUpdateSchema = propertyBodySchema.partial();

export const searchQuerySchema = z
  .object({
    transaction: z.enum(TRANSACTIONS).optional(),
    type: z.string().optional(),
    city: z.string().trim().max(60).optional(),
    neighborhood: z.string().trim().max(60).optional(),
    q: z.string().trim().max(80).optional(),
    minPrice: z.coerce.number().min(0).optional(),
    maxPrice: z.coerce.number().min(0).optional(),
    minArea: z.coerce.number().min(0).optional(),
    bedrooms: z.coerce.number().int().min(0).optional(),
    bathrooms: z.coerce.number().int().min(0).optional(),
    parking: z.coerce.number().int().min(0).optional(),
    amenities: z.string().optional(),
    launch: z.enum(['true', 'false']).optional(),
    bbox: z.string().optional(),
    sort: z.enum(['relevance', 'newest', 'price_asc', 'price_desc', 'area_desc']).optional(),
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(48).optional(),
  })
  .passthrough();

export const leadSchema = z.object({
  name: z.string().trim().min(2, 'Informe seu nome').max(80),
  email: z.string().trim().email('E-mail inválido').optional().or(z.literal('')),
  phone: z
    .string()
    .trim()
    .refine((v) => v.replace(/\D/g, '').length >= 10, 'Informe um celular com DDD'),
  message: z.string().trim().max(1000).optional().default(''),
  channel: z.enum(['formulario', 'whatsapp', 'telefone', 'visita']).default('formulario'),
  visitDate: z.coerce.date().optional(),
});

export const reportSchema = z.object({
  reason: z.enum(['fraude', 'vendido', 'preco_errado', 'fotos', 'outro']),
  comment: z.string().trim().max(500).optional(),
  reporterEmail: z.string().trim().email().optional().or(z.literal('')),
});
