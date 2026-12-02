import { createHmac, timingSafeEqual } from 'node:crypto';
import { env } from '../../config/env.js';
import { AppError } from '../../lib/errors.js';
import { logger } from '../../lib/logger.js';
import type { PaymentProvider, ProviderEvent } from './provider.js';
import { InvalidSignatureError } from './signature-error.js';

/**
 * XPay adapter (api.xpay.app). A payment is a Checkout Session: the customer pays on XPay's hosted page
 * and is sent back to our return page, and the result arrives as a signed `checkout.session.*`
 * webhook. The session id is our provider reference; the payment intent id is kept for refunds.
 * Written from the public documentation; verify against a test-mode payment (docs/payments.md).
 */

type Json = Record<string, unknown>;

/** How far a webhook timestamp may be from now, as XPay documents it. */
const TOLERANCE_SECONDS = 300;

function isAuthentic(rawBody: Buffer, header: unknown, secret: string, nowSeconds: number) {
  if (typeof header !== 'string') return false;
  const parts = Object.fromEntries(
    header.split(',').map((part) => {
      const index = part.indexOf('=');
      return [part.slice(0, index).trim(), part.slice(index + 1).trim()];
    }),
  ) as Record<string, string>;
  const timestamp = Number(parts.t);
  if (!Number.isInteger(timestamp) || !parts.v1 || !/^[0-9a-f]+$/i.test(parts.v1)) return false;
  if (Math.abs(nowSeconds - timestamp) > TOLERANCE_SECONDS) return false;
  const expected = createHmac('sha256', secret)
    .update(`${timestamp}.`)
    .update(rawBody)
    .digest();
  const actual = Buffer.from(parts.v1, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

async function call(method: 'GET' | 'POST', path: string, body?: Json, idempotencyKey?: string) {
  let response: Response;
  try {
    response = await fetch(`${env.XPAY_BASE_URL}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.XPAY_API_KEY ?? ''}`,
        ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new AppError(502, 'INTERNAL_ERROR', 'The payment gateway is not reachable');
  }
  const data = (await response.json().catch(() => null)) as Json | null;
  if (!response.ok || !data) {
    // XPay's reason (no secrets: the request body and key are not logged) so a rejection can be diagnosed.
    logger.error('XPay request rejected', { method, path, status: response.status, response: data });
    throw new AppError(502, 'INTERNAL_ERROR', 'The payment gateway rejected the request');
  }
  return data;
}

/** The payment intent of a session, which is what a refund needs. */
function intentId(session: Json) {
  if (typeof session.paymentIntentId === 'string') return session.paymentIntentId;
  const intent = session.paymentIntent as Json | null | undefined;
  return typeof intent?.id === 'string' ? intent.id : undefined;
}

/** Reduces a session and the event that reported it to an outcome; null while nothing is decided. */
function toEvent(eventId: string, type: string, session: Json): ProviderEvent | null {
  if (
    typeof session.id !== 'string' ||
    !Number.isInteger(session.amountTotal) ||
    typeof session.currency !== 'string'
  ) {
    throw new InvalidSignatureError('Malformed event');
  }
  // "complete" does not mean paid: a Fawry session completes while still unpaid.
  const paid = session.paymentStatus === 'paid';
  const outcome =
    (type === 'checkout.session.completed' || type === 'checkout.session.async_payment_succeeded') &&
    paid
      ? 'SUCCEEDED'
      : type === 'checkout.session.async_payment_failed'
        ? 'FAILED'
        : type === 'checkout.session.expired'
          ? 'CANCELLED'
          : null;
  if (!outcome) return null;
  return {
    externalEventId: eventId,
    type: `payment.${outcome.toLowerCase()}`,
    providerReference: session.id,
    outcome,
    amountMinor: session.amountTotal as number,
    currency: session.currency.toUpperCase(),
    transactionId: intentId(session),
  };
}

/** Verifies a webhook and reduces it to an event; null for events that need no action. */
export function parseXpayWebhook(
  rawBody: Buffer,
  headers: Record<string, string | string[] | undefined>,
  secret: string | undefined,
  nowSeconds = Math.floor(Date.now() / 1000),
): ProviderEvent | null {
  // Without a secret nothing can be authentic; never verify against an empty key.
  if (!secret) throw new InvalidSignatureError('XPay is not configured');
  const header = headers['xpay-signature'];
  if (!isAuthentic(rawBody, Array.isArray(header) ? header[0] : header, secret, nowSeconds)) {
    throw new InvalidSignatureError('Invalid signature');
  }
  let body: Json;
  try {
    body = JSON.parse(rawBody.toString('utf8')) as Json;
  } catch {
    throw new InvalidSignatureError('Malformed event');
  }
  const type = body.type;
  if (typeof body.id !== 'string' || typeof type !== 'string') {
    throw new InvalidSignatureError('Malformed event');
  }
  if (!type.startsWith('checkout.session.')) return null;
  const session = (body.data as Json | undefined)?.object as Json | undefined;
  if (!session) throw new InvalidSignatureError('Malformed event');
  return toEvent(body.id, type, session);
}

export const xpayProvider: PaymentProvider = {
  name: 'xpay',

  async createCheckout(request) {
    const returnUrl = `${env.APP_URL}/payments/return?payment=${request.paymentId}`;
    const data = await call(
      'POST',
      '/checkout/sessions',
      {
        mode: 'payment',
        currency: request.currency,
        afterCompletion: { type: 'redirect', redirect: { url: returnUrl } },
        cancelUrl: returnUrl,
        paymentMethodTypes: env.XPAY_PAYMENT_METHODS,
        lineItems: [
          {
            priceData: {
              currency: request.currency,
              unitAmount: request.amountMinor,
              productData: { name: request.description.slice(0, 100) || 'Invitation' },
            },
            quantity: 1,
          },
        ],
        metadata: { payment_id: request.paymentId },
      },
      request.paymentId,
    );
    if (typeof data.id !== 'string' || typeof data.url !== 'string') {
      throw new AppError(502, 'INTERNAL_ERROR', 'The payment gateway returned no checkout');
    }
    return { providerReference: data.id, redirectUrl: data.url };
  },

  parseWebhook(rawBody, headers) {
    return parseXpayWebhook(rawBody, headers, env.XPAY_WEBHOOK_SECRET);
  },

  // Used when a webhook was missed: asks XPay what became of the session.
  async fetchStatus(providerReference) {
    const session = await call('GET', `/checkout/sessions/${encodeURIComponent(providerReference)}`);
    const status = session.status === 'expired' ? 'checkout.session.expired' : null;
    return toEvent(
      `reconcile:${providerReference}:${String(session.status)}:${String(session.paymentStatus)}`,
      session.paymentStatus === 'paid' ? 'checkout.session.completed' : (status ?? 'none'),
      session,
    );
  },

  async refund({ transactionId, amountMinor }) {
    await call(
      'POST',
      '/refunds',
      { paymentIntentId: transactionId, amount: amountMinor },
      `refund:${transactionId}`,
    );
  },
};
