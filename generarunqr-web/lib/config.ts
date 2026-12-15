import { z } from 'zod'

const configSchema = z.object({
  appUrl: z.string().url(),
  appEnv: z.enum(['local', 'preview', 'production']),
  analyticsEnabled: z
    .string()
    .default('false')
    .transform((val) => val === 'true'),
  analyticsDomain: z.string().optional(),
  adsEnabled: z
    .string()
    .default('false')
    .transform((val) => val === 'true'),
  adsClient: z.string().optional(),
  sentryDsn: z.string().url().optional(),
  apiBaseUrl: z.string().url().optional(),
})

export const config = configSchema.parse({
  appUrl: process.env.NEXT_PUBLIC_APP_URL,
  appEnv: process.env.NEXT_PUBLIC_APP_ENV,
  analyticsEnabled: process.env.NEXT_PUBLIC_ANALYTICS_ENABLED,
  analyticsDomain: process.env.NEXT_PUBLIC_ANALYTICS_DOMAIN,
  adsEnabled: process.env.NEXT_PUBLIC_ADS_ENABLED,
  adsClient: process.env.NEXT_PUBLIC_ADS_CLIENT,
  sentryDsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL,
})

export type Config = z.infer<typeof configSchema>