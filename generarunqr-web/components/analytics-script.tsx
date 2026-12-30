'use client'

import { useEffect } from 'react'
import { config } from '@/lib/config'

/**
 * Carga el script de Umami de forma diferida solo cuando la analítica está
 * habilitada y se definen dominio y website id. Umami no necesita dependencias
 * de npm: es un único <script> de terceros.
 */
export function AnalyticsScript() {
  useEffect(() => {
    if (!config.analyticsEnabled || !config.analyticsDomain || !config.analyticsWebsiteId) return

    const host = config.analyticsDomain.replace(/^https?:\/\//, '').replace(/\/$/, '')
    const script = document.createElement('script')
    script.defer = true
    script.dataset.websiteId = config.analyticsWebsiteId
    script.src = `https://${host}/script.js`
    document.head.appendChild(script)

    return () => {
      document.head.removeChild(script)
    }
  }, [])

  return null
}
