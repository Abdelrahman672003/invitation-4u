import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  API_PORT: z.coerce.number().int().positive().default(4001),
  DATABASE_URL: z.string().url(),
  APP_URL: z.string().url().default('http://localhost:5173'),
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:5173')
    .transform((value) =>
      value
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean),
    ),
  SESSION_TTL_DAYS: z.coerce.number().int().positive().default(30),
  COOKIE_SECURE: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  /**
   * Lets a production deployment run over plain http (COOKIE_SECURE=false). Passwords and session
   * cookies then cross the network unencrypted, so this must be an explicit choice.
   */
  ALLOW_INSECURE_HTTP: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  /** Payment provider adapter. Only the simulated 'test' provider exists until a real one is chosen. */
  PAYMENT_PROVIDER: z.enum(['test', 'paymob', 'xpay']).default('test'),
  /** XPay; the API key and the webhook secret are required once PAYMENT_PROVIDER=xpay. */
  XPAY_API_KEY: z.string().optional(),
  /** The `whsec_` signing secret of the webhook endpoint registered in the XPay dashboard. */
  XPAY_WEBHOOK_SECRET: z.string().optional(),
  XPAY_BASE_URL: z.string().url().default('https://api.xpay.app'),
  /** Comma-separated: card, fawry, valu, apple_pay. */
  XPAY_PAYMENT_METHODS: z
    .string()
    .default('card')
    .transform((value) =>
      value
        .split(',')
        .map((method) => method.trim())
        .filter(Boolean),
    ),
  /** Paymob (Accept) credentials; all required once PAYMENT_PROVIDER=paymob. */
  PAYMOB_BASE_URL: z.string().url().default('https://accept.paymob.com'),
  PAYMOB_SECRET_KEY: z.string().optional(),
  PAYMOB_PUBLIC_KEY: z.string().optional(),
  PAYMOB_API_KEY: z.string().optional(),
  PAYMOB_HMAC_SECRET: z.string().optional(),
  /** Comma-separated integration ids of the enabled payment methods (cards only for now). */
  PAYMOB_INTEGRATION_IDS: z
    .string()
    .default('')
    .transform((value) =>
      value
        .split(',')
        .map((id) => Number(id.trim()))
        .filter((id) => Number.isInteger(id) && id > 0),
    ),
  /** Public URL Paymob calls with transaction results; defaults to this site's own API. */
  PAYMOB_NOTIFICATION_URL: z.string().url().optional(),
  /** Periodically re-checks stuck pending payments with the gateway and expires abandoned ones. */
  PAYMENT_SWEEP_ENABLED: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  /** Shared secret used to sign and verify payment webhooks. */
  PAYMENT_WEBHOOK_SECRET: z.string().min(16).default('dev-only-webhook-secret-change-me'),
  /** Where customer photos are stored on disk. Back this directory up and mount it on a volume in production. */
  UPLOAD_DIR: z.string().default('./uploads'),
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
  /** `smtp` sends through any SMTP server (a free Gmail or Brevo account works); `console` only logs. */
  EMAIL_PROVIDER: z.enum(['console', 'smtp']).default('console'),
  EMAIL_FROM: z.string().default('Invitation 4u <no-reply@example.com>'),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().positive().default(465),
  SMTP_USER: z.string().optional(),
  SMTP_PASSWORD: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  throw new Error('Invalid environment configuration');
}

export const env = parsed.data;
export const isProduction = env.NODE_ENV === 'production';
export const isTest = env.NODE_ENV === 'test';

if (isProduction && !env.COOKIE_SECURE && !env.ALLOW_INSECURE_HTTP) {
  throw new Error(
    'COOKIE_SECURE must be true in production (set ALLOW_INSECURE_HTTP=true to serve over plain http).',
  );
}

if (env.PAYMENT_PROVIDER === 'paymob') {
  const missing: string[] = (
    ['PAYMOB_SECRET_KEY', 'PAYMOB_PUBLIC_KEY', 'PAYMOB_API_KEY', 'PAYMOB_HMAC_SECRET'] as const
  ).filter((key) => !env[key]);
  if (env.PAYMOB_INTEGRATION_IDS.length === 0) missing.push('PAYMOB_INTEGRATION_IDS');
  if (missing.length > 0) {
    throw new Error(`PAYMENT_PROVIDER=paymob needs ${missing.join(', ')}.`);
  }
}

if (env.EMAIL_PROVIDER === 'smtp') {
  const missing = (['SMTP_HOST', 'SMTP_USER', 'SMTP_PASSWORD'] as const).filter((key) => !env[key]);
  if (missing.length > 0) {
    throw new Error(`EMAIL_PROVIDER=smtp needs ${missing.join(', ')}.`);
  }
}

if (env.PAYMENT_PROVIDER === 'xpay') {
  const missing = (['XPAY_API_KEY', 'XPAY_WEBHOOK_SECRET'] as const).filter((key) => !env[key]);
  if (missing.length > 0) {
    throw new Error(`PAYMENT_PROVIDER=xpay needs ${missing.join(', ')}.`);
  }
}

if (isProduction && env.PAYMENT_PROVIDER === 'test') {
  throw new Error('The simulated test payment provider cannot be used in production.');
}
