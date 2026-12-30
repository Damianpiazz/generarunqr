import { test as base, expect } from '@playwright/test'
import type { Page } from '@playwright/test'
import { attachMonitoring, type PageMonitoring } from './helpers/monitoring'

export type { Page }

/**
 * Test base de la suite: extiende el fixture `page` con collectors de
 * monitoreo (errores de página/consola, requests fallidos y a terceros,
 * respuestas 4xx/5xx, diálogos nativos).
 *
 * Uso:
 *   import { test, expect } from '../fixtures'
 *   test('...', async ({ page, monitoring }) => { ... })
 *
 * Las aserciones sobre el monitoreo son explícitas en cada test (sin
 * magic teardown), para que el fallo señale exactamente la conducta rota.
 */
export const test = base.extend<{ monitoring: PageMonitoring }>({
  monitoring: async ({ page }, use) => {
    const monitoring = attachMonitoring(page)
    // eslint-disable-next-line react-hooks/rules-of-hooks -- falso positivo: `use` es el callback de fixture de Playwright, no un React hook
    await use(monitoring)
  },
})

export { expect }
