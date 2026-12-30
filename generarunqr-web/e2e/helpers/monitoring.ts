import type { Page } from '@playwright/test'

/**
 * Collectors de salud de página: errores de página, errores de consola,
 * requests fallidos, requests a terceros, respuestas 4xx/5xx y diálogos
 * nativos. Las aserciones quedan explícitas en cada test; este módulo solo
 * observa.
 */
export interface PageMonitoring {
  /** Uncaught errors (evento pageerror). */
  pageErrors: string[]
  /** Mensajes de consola de tipo error. */
  consoleErrors: string[]
  /** Requests fallidos a nivel de red. */
  failedRequests: string[]
  /** Requests hacia origins distintos al de la app (terceros). */
  thirdPartyRequests: string[]
  /** Respuestas HTTP con status >= 400. */
  errorResponses: string[]
  /** Diálogos nativos mostrados (alert/confirm/prompt). */
  dialogs: string[]
}

const APP_HOSTNAMES = new Set(['127.0.0.1', 'localhost'])

/** Adjunta los collectors a la página. Debe llamarse antes de navegar. */
export function attachMonitoring(page: Page): PageMonitoring {
  const monitoring: PageMonitoring = {
    pageErrors: [],
    consoleErrors: [],
    failedRequests: [],
    thirdPartyRequests: [],
    errorResponses: [],
    dialogs: [],
  }

  page.on('pageerror', (error) => {
    monitoring.pageErrors.push(String(error))
  })

  page.on('console', (message) => {
    if (message.type() === 'error') {
      monitoring.consoleErrors.push(message.text())
    }
  })

  page.on('requestfailed', (request) => {
    const failure = request.failure()
    monitoring.failedRequests.push(
      `${request.method()} ${request.url()} (${failure?.errorText ?? 'unknown'})`,
    )
  })

  page.on('request', (request) => {
    const url = request.url()
    if (url.startsWith('data:') || url.startsWith('blob:') || url.startsWith('about:')) return
    let hostname: string
    try {
      hostname = new URL(url).hostname
    } catch {
      return
    }
    if (!APP_HOSTNAMES.has(hostname)) {
      monitoring.thirdPartyRequests.push(`${request.method()} ${url}`)
    }
  })

  page.on('response', (response) => {
    if (response.status() >= 400) {
      monitoring.errorResponses.push(`${response.status()} ${response.url()}`)
    }
  })

  page.on('dialog', (dialog) => {
    monitoring.dialogs.push(dialog.message())
    void dialog.dismiss().catch(() => undefined)
  })

  return monitoring
}

/**
 * Filtra ruido conocido y benigno del dev server de Next.js/Turbopack de los
 * errores de consola. Cada entrada debe justificarse; la lista se mantiene
 * mínima y visible.
 */
export const CONSOLE_ERROR_ALLOWLIST: RegExp[] = [
  // Ejemplo documented: /Failed to load resource.*favicon/i
]

export function realConsoleErrors(monitoring: PageMonitoring): string[] {
  return monitoring.consoleErrors.filter(
    (text) => !CONSOLE_ERROR_ALLOWLIST.some((pattern) => pattern.test(text)),
  )
}
