import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().default('file:./dev.db'),
  APP_ENV: z.enum(['development', 'production', 'test']).default('development'),
  NEXT_PUBLIC_APP_URL: z.string().url().default('http://localhost:3000'),
  APP_NAME: z.string().default('PriceDrop'),
  AUTH_SECRET: z.string().min(16).default('pricedrop-secret-key-super-secure-32-chars-long-2026'),
  PRICE_CHECK_INTERVAL_MINUTES: z.coerce.number().default(60),
  ALERT_DROP_THRESHOLD_PERCENT: z.coerce.number().default(2.0),
  ENABLE_BACKGROUND_MONITOR: z.coerce.boolean().default(true),
  EMAIL_FROM: z.string().email().default('notifications@pricedrop.app'),
  SMTP_HOST: z.string().optional().default(''),
  SMTP_PORT: z.string().optional().default(''),
  SMTP_USER: z.string().optional().default(''),
  SMTP_PASS: z.string().optional().default(''),
});

let parsedEnv: z.infer<typeof envSchema>;

export function getValidatedEnv() {
  if (!parsedEnv) {
    const result = envSchema.safeParse(process.env);
    if (!result.success) {
      console.warn('⚠️ [EnvValidation] Some environment variables are using default fallbacks:', result.error.format());
      parsedEnv = envSchema.parse({
        ...process.env,
        DATABASE_URL: process.env.DATABASE_URL || 'file:./dev.db',
        NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
        AUTH_SECRET: process.env.AUTH_SECRET || 'pricedrop-secret-key-super-secure-32-chars-long-2026',
      });
    } else {
      parsedEnv = result.data;
    }
  }
  return parsedEnv;
}

/**
 * Masks sensitive secrets from logs and diagnostic endpoints
 */
export function maskSecret(secret?: string | null): string {
  if (!secret) return '******';
  if (secret.length <= 6) return '******';
  return `${secret.substring(0, 3)}...${secret.substring(secret.length - 3)}`;
}

export const env = getValidatedEnv();
