import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Informe seu nome').max(80),
  email: z.string().trim().email('E-mail inválido'),
  phone: z.string().trim().min(10, 'Celular com DDD').max(20).optional().or(z.literal('')),
  password: z.string().min(6, 'A senha precisa ter pelo menos 6 caracteres').max(100),
  role: z.enum(['user', 'owner', 'broker']).default('user'),
  creci: z.string().trim().max(20).optional(),
  agency: z.string().trim().max(80).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email('E-mail inválido'),
  password: z.string().min(1, 'Informe a senha'),
});

export const updateMeSchema = registerSchema
  .pick({ name: true, phone: true, creci: true, agency: true })
  .extend({ role: z.enum(['owner', 'broker']).optional() }) // a buyer can upgrade to owner/broker, never to admin
  .partial();
