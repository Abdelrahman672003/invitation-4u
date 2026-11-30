import { createHmac } from 'node:crypto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { InvalidSignatureError } from '../src/modules/payments/signature-error.js';
import { parseXpayWebhook, xpayProvider } from '../src/modules/payments/xpay.js';

const SECRET = 'whsec_test_secret';
const NOW = 1_730_000_000;

function webhook(type: string, session: Record<string, unknown>, at = NOW, secret = SECRET) {
  const raw = Buffer.from(
    JSON.stringify({ id: 'evt_test_1', object: 'event', type, data: { object: session } }),
  );
  const v1 = createHmac('sha256', secret).update(`${at}.`).update(raw).digest('hex');
  return { raw, headers: { 'xpay-signature': `t=${at},v1=${v1}` } };
}

const paid = {
  id: 'cs_test_1',
  paymentStatus: 'paid',
  amountTotal: 29900,
  currency: 'egp',
  paymentIntentId: 'pi_test_1',
};

describe('xpay webhooks', () => {
  it('turns a paid session into a success carrying the payment intent for refunds', () => {
    const { raw, headers } = webhook('checkout.session.completed', paid);
    expect(parseXpayWebhook(raw, headers, SECRET, NOW)).toMatchObject({
      externalEventId: 'evt_test_1',
      outcome: 'SUCCEEDED',
      providerReference: 'cs_test_1',
      amountMinor: 29900,
      currency: 'EGP',
      transactionId: 'pi_test_1',
    });
  });

  it('does not treat a completed but unpaid (Fawry) session as paid, until it is', () => {
    const unpaid = { ...paid, paymentStatus: 'unpaid' };
    const first = webhook('checkout.session.completed', unpaid);
    expect(parseXpayWebhook(first.raw, first.headers, SECRET, NOW)).toBeNull();
    const later = webhook('checkout.session.async_payment_succeeded', paid);
    expect(parseXpayWebhook(later.raw, later.headers, SECRET, NOW)?.outcome).toBe('SUCCEEDED');
    const failed = webhook('checkout.session.async_payment_failed', unpaid);
    expect(parseXpayWebhook(failed.raw, failed.headers, SECRET, NOW)?.outcome).toBe('FAILED');
    const expired = webhook('checkout.session.expired', unpaid);
    expect(parseXpayWebhook(expired.raw, expired.headers, SECRET, NOW)?.outcome).toBe('CANCELLED');
  });

  it('ignores events that are not about checkout sessions', () => {
    const { raw, headers } = webhook('customer.created', { id: 'cus_1' });
    expect(parseXpayWebhook(raw, headers, SECRET, NOW)).toBeNull();
  });

  it('rejects a wrong secret, a tampered body, a stale timestamp and a missing secret', () => {
    const good = webhook('checkout.session.completed', paid);
    const wrong = webhook('checkout.session.completed', paid, NOW, 'whsec_other');
    expect(() => parseXpayWebhook(wrong.raw, wrong.headers, SECRET, NOW)).toThrow(
      InvalidSignatureError,
    );
    const tampered = Buffer.from(good.raw.toString().replace('29900', '1'));
    expect(() => parseXpayWebhook(tampered, good.headers, SECRET, NOW)).toThrow(
      InvalidSignatureError,
    );
    expect(() => parseXpayWebhook(good.raw, good.headers, SECRET, NOW + 301)).toThrow(
      InvalidSignatureError,
    );
    expect(() => parseXpayWebhook(good.raw, {}, SECRET, NOW)).toThrow(InvalidSignatureError);
    expect(() => parseXpayWebhook(good.raw, good.headers, undefined, NOW)).toThrow(
      InvalidSignatureError,
    );
  });
});

describe('xpay checkout', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('creates a session in piasters that returns to our payment, and keeps the session id', async () => {
    const fetchMock = vi.fn(async (_url: string, _init?: RequestInit) => ({
      ok: true,
      json: async () => ({ id: 'cs_test_9', url: 'https://checkout.xpay.app/c/cs_test_9' }),
    })) as unknown as typeof fetch & ReturnType<typeof vi.fn>;
    vi.stubGlobal('fetch', fetchMock);
    const result = await xpayProvider.createCheckout({
      paymentId: 'pay-1',
      amountMinor: 29900,
      currency: 'EGP',
      description: 'Wedding',
      customer: { name: 'Sara', email: 's@example.com' },
    });
    expect(result).toEqual({
      providerReference: 'cs_test_9',
      redirectUrl: 'https://checkout.xpay.app/c/cs_test_9',
    });
    const call = (fetchMock as unknown as ReturnType<typeof vi.fn>).mock.calls[0] as [
      string,
      RequestInit,
    ];
    expect(call[0]).toMatch(/\/checkout\/sessions$/);
    const sent = JSON.parse(call[1].body as string);
    expect(sent.lineItems[0].priceData.unitAmount).toBe(29900);
    expect(sent.afterCompletion.redirect.url).toMatch(/\/payments\/return\?payment=pay-1$/);
    expect((call[1].headers as Record<string, string>)['Idempotency-Key']).toBe('pay-1');
  });
});
