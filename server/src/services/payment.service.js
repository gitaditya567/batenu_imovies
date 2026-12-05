import Stripe from 'stripe';
import { env } from '../config/env.js';

const stripe = env.stripe.secretKey ? new Stripe(env.stripe.secretKey) : null;
export const paymentProvider = stripe ? 'stripe' : 'mock';

/** Creates a hosted checkout. Returns { url, providerRef }. In mock mode the client is sent straight to the success page. */
export async function createCheckout({ plan, user, paymentId }) {
  if (!stripe) {
    return { url: `${env.clientUrl}/planos/sucesso?payment=${paymentId}&mock=1`, providerRef: `mock_${paymentId}` };
  }
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    customer_email: user.email,
    line_items: [
      {
        quantity: 1,
        price_data: { currency: 'brl', unit_amount: plan.priceCents, product_data: { name: `Bateu — ${plan.name}` } },
      },
    ],
    metadata: { paymentId: String(paymentId) },
    success_url: `${env.clientUrl}/planos/sucesso?payment=${paymentId}`,
    cancel_url: `${env.clientUrl}/planos?cancelado=1`,
  });
  return { url: session.url, providerRef: session.id };
}

export function parseWebhook(rawBody, signature) {
  if (!stripe || !env.stripe.webhookSecret) throw new Error('Stripe webhook não configurado');
  return stripe.webhooks.constructEvent(rawBody, signature, env.stripe.webhookSecret);
}
