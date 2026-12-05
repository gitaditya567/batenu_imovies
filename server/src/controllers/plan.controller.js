import { Payment, Plan, User } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createCheckout, parseWebhook, paymentProvider } from '../services/payment.service.js';

export const listPlans = asyncHandler(async (_req, res) => {
  const data = await Plan.find().sort({ order: 1 }).lean();
  res.json({ data });
});

export const checkout = asyncHandler(async (req, res) => {
  const plan = await Plan.findById(req.body.planId);
  if (!plan) throw ApiError.notFound('Plano não encontrado');
  if (plan.priceCents == null) throw ApiError.badRequest('Este plano é contratado com nossa equipe comercial');

  const payment = await Payment.create({ user: req.user._id, plan: plan._id, provider: paymentProvider, amountCents: plan.priceCents });
  const { url, providerRef } = await createCheckout({ plan, user: req.user, paymentId: payment._id });
  payment.providerRef = providerRef;
  await payment.save();
  res.status(201).json({ url, provider: paymentProvider });
});

async function activate(payment) {
  if (payment.status === 'pago') return;
  const plan = await Plan.findById(payment.plan);
  payment.status = 'pago';
  payment.paidAt = new Date();
  await payment.save();
  await User.updateOne(
    { _id: payment.user },
    { plan: { code: plan.code, listingLimit: plan.listingLimit, expiresAt: new Date(Date.now() + plan.durationDays * 864e5) } },
  );
}

/** Mock confirmation used only when no Stripe key is configured (local development). */
export const confirmMock = asyncHandler(async (req, res) => {
  if (paymentProvider !== 'mock') throw ApiError.forbidden();
  const payment = await Payment.findOne({ _id: req.params.id, user: req.user._id });
  if (!payment) throw ApiError.notFound('Pagamento não encontrado');
  await activate(payment);
  res.json({ ok: true });
});

export const stripeWebhook = asyncHandler(async (req, res) => {
  let event;
  try {
    event = parseWebhook(req.body, req.headers['stripe-signature']);
  } catch (e) {
    throw ApiError.badRequest(`Webhook inválido: ${e.message}`);
  }
  if (event.type === 'checkout.session.completed') {
    const payment = await Payment.findById(event.data.object.metadata?.paymentId);
    if (payment) await activate(payment);
  }
  res.json({ received: true });
});
