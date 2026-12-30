import { test, expect } from './fixtures'

/**
 * SEO y metadatos: title/description/canonical, OpenGraph, lang, JSON-LD,
 * robots.txt, sitemap.xml y meta robots condicional por entorno.
 *
 * conductas por entorno (lib/config.ts + app/robots.ts + app/page.tsx):
 * - local/preview: robots.txt bloquea todo (Disallow: /) y meta robots noindex
 *   (index solo en production).
 */

const BASE_URL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:3000'
const IS_LOCAL = /\/\/(127\.0\.0\.1|localhost)/.test(BASE_URL)

test.describe('SEO y metadatos', () => {
  test('title, meta description y canonical', { tag: '@seo' }, async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle('GenerarUnQR — Generador de códigos QR gratis')
    const description = page.locator('meta[name="description"]')
    await expect(description).toHaveAttribute('content', /Crea códigos QR personalizados gratis/)

    const canonical = page.locator('link[rel="canonical"]')
    await expect(canonical).toHaveCount(1)
    const href = await canonical.getAttribute('href')
    expect(href).not.toBeNull()
    expect(new URL(href!).pathname, 'Canonical debe apuntar a la home').toBe('/')
  })

  test('OpenGraph, locale y lang del documento', { tag: '@seo' }, async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('lang', 'es')
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      'content',
      /GenerarUnQR/,
    )
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
      'content',
      /gratis/,
    )
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute('content', 'es_ES')
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'website')
    // El meta property renderizado es og:site_name (snake_case), no la clave
    // del objeto metadata de Next (og:siteName).
    await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute(
      'content',
      'GenerarUnQR',
    )
  })

  test('JSON-LD: WebApplication con oferta gratuita', { tag: '@seo' }, async ({ page }) => {
    await page.goto('/')
    const raw = await page.evaluate(
      () => document.querySelector('script[type="application/ld+json"]')?.textContent ?? '',
    )
    const parsed = JSON.parse(raw) as {
      '@type'?: string
      name?: string
      offers?: { price?: string; priceCurrency?: string }
    }
    expect(parsed['@type']).toBe('WebApplication')
    expect(parsed.name).toBe('GenerarUnQR')
    expect(parsed.offers?.price).toBe('0')
    expect(parsed.offers?.priceCurrency).toBe('EUR')
  })

  test('robots.txt: reglas y referencia al sitemap', { tag: '@seo' }, async ({ request }) => {
    const response = await request.get('/robots.txt')
    expect(response.status()).toBe(200)
    const body = await response.text()
    // Next 16 renderiza "User-Agent:" (mayúscula); la comparación es
    // insensible a mayúsculas para no acoplarse al casing exacto.
    expect(body).toMatch(/user-agent:\s*\*/i)
    expect(body).toContain('Sitemap:')
    if (IS_LOCAL) {
      expect(body, 'Entorno local: todo bloqueado (Disallow: /)').toContain('Disallow: /')
    }
  })

  test(
    'sitemap.xml: incluye la home con frecuencia weekly',
    { tag: '@seo' },
    async ({ request }) => {
      const response = await request.get('/sitemap.xml')
      expect(response.status()).toBe(200)
      const body = await response.text()
      expect(body).toContain('<loc>')
      expect(body).toContain('weekly')
      expect(body).toMatch(/<priority>1(\.0)?<\/priority>/)
    },
  )

  test(
    'meta robots: noindex en entorno local (index solo en production)',
    { tag: '@seo' },
    async ({ page }) => {
      test.skip(!IS_LOCAL, 'Conducta dependiente del entorno (appEnv !== production)')
      await page.goto('/')
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    },
  )
})
