import { config } from '@/lib/config'
import type { MetadataRoute } from 'next'

export const dynamic = 'force-static'

export default function robots(): MetadataRoute.Robots {
  const baseUrl = config.appUrl

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: config.appEnv !== 'production' ? '/' : undefined,
    },
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  }
}
