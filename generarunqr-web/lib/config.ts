import { z } from 'zod'

const configSchema = z.object({
  appUrl: z.string().url(),
  appEnv: z.enum(['local', 'preview', 'production']),
  analyticsEnabled: z
    .string()
    .default('false')
    .transform((val) => val === 'true'),
  analyticsDomain: z.string().optional(),
  analyticsWebsiteId: z.string().optional(),
  adsEnabled: z
    .string()
    .default('false')
    .transform((val) => val === 'true'),
  adsClient: z.string().optional(),
  sentryDsn: z.string().url().optional(),
  apiBaseUrl: z.string().url().optional(),
})

// Defaults for build time (CI) when env vars are not set
const isCI = process.env.CI === 'true' || process.env.GITHUB_ACTIONS === 'true'
const defaultAppUrl =
  process.env.NEXT_PUBLIC_APP_URL ?? (isCI ? 'https://generarunqr.com' : 'http://localhost:3000')
const defaultAppEnv = process.env.NEXT_PUBLIC_APP_ENV ?? (isCI ? 'production' : 'local')

export const config = configSchema.parse({
  appUrl: defaultAppUrl,
  appEnv: defaultAppEnv,
  analyticsEnabled: process.env.NEXT_PUBLIC_ANALYTICS_ENABLED,
  analyticsDomain: process.env.NEXT_PUBLIC_ANALYTICS_DOMAIN,
  analyticsWebsiteId: process.env.NEXT_PUBLIC_ANALYTICS_WEBSITE_ID,
  adsEnabled: process.env.NEXT_PUBLIC_ADS_ENABLED,
  adsClient: process.env.NEXT_PUBLIC_ADS_CLIENT,
  sentryDsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL,
})

export type Config = z.infer<typeof configSchema>
