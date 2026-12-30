import { test, expect } from './fixtures'
import { expectPreviewReady, gotoGenerator, selectType } from './helpers/generator'
import { testData } from './test-data'

/**
 * Comportamiento responsive por breakpoint (verificado contra los classes del
 * código, no contra suposiciones):
 * - Nav desktop (lg:flex) ≥1024 | trigger Sheet (lg:hidden) <1024
 * - Sección Ventajas (hidden md:block) ≥768
 * - FAQ desktop-only (hidden md:block) ≥768
 * - Label del botón: "Generar y personalizar" (md:hidden) <768 |
 *   "Personalizar diseño"/"Ocultar personalización" ≥768
 * - Preview sticky (lg:sticky) ≥1024
 */

interface ViewportProfile {
  name: string
  width: number
  height: number
}

const VIEWPORTS: ViewportProfile[] = [
  { name: 'mobile-393', width: 393, height: 851 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'laptop-1280', width: 1280, height: 800 },
  { name: 'desktop-1440', width: 1440, height: 900 },
]

for (const viewport of VIEWPORTS) {
  test.describe(`Responsive ${viewport.name}`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } })

    const showsDesktopNav = viewport.width >= 1024
    const isWide = viewport.width >= 768
    const showsStickyPreview = viewport.width >= 1024

    test('nav: modo correcto según breakpoint', async ({ page }) => {
      await page.goto('/')
      if (showsDesktopNav) {
        await expect(page.getByRole('navigation', { name: 'Navegación principal' })).toBeVisible()
        await expect(page.getByRole('button', { name: 'Abrir menú' })).toBeHidden()
      } else {
        await expect(page.getByRole('button', { name: 'Abrir menú' })).toBeVisible()
        await expect(page.getByRole('navigation', { name: 'Navegación principal' })).toBeHidden()
      }
    })

    test('generador usable: genera QR y muestra descarga', async ({ page }) => {
      await gotoGenerator(page)
      await selectType(page, 'Enlace')
      await page.getByLabel('Enlace de destino *').fill(testData.url)
      await expectPreviewReady(page, 'Enlace')
      await expect(page.getByRole('button', { name: /^Descargar PNG/ })).toBeVisible()
    })

    test('sin overflow horizontal', async ({ page }) => {
      await page.goto('/')
      const overflowPx = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      )
      expect(overflowPx, `Overflow horizontal: ${overflowPx}px`).toBeLessThanOrEqual(1)
    })

    test('secciones y controles condicionales por breakpoint', async ({ page }) => {
      await page.goto('/')

      // Ventajas: oculta en mobile
      const ventajas = page.locator('#ventajas')
      if (isWide) {
        await expect(ventajas).toBeVisible()
      } else {
        await expect(ventajas).toBeHidden()
      }

      // FAQ desktop-only
      const desktopOnlyFaq = page
        .locator('#preguntas details')
        .filter({ hasText: '¿Puedo cambiar el destino después?' })
      if (isWide) {
        await expect(desktopOnlyFaq).toBeVisible()
      } else {
        await expect(desktopOnlyFaq).toBeHidden()
      }

      // Label del toggle según breakpoint (el nombre accesible excluye
      // contenido display:none, a diferencia de textContent)
      const toggle = page.locator('#generador').getByRole('button')
      if (isWide) {
        await expect(
          page.locator('#generador').getByRole('button', { name: 'Personalizar diseño' }),
        ).toBeVisible()
      } else {
        await expect(
          page.locator('#generador').getByRole('button', { name: 'Generar y personalizar' }),
        ).toBeVisible()
      }
      await expect(toggle.first()).toBeVisible()

      // Preview sticky solo desde lg
      const stickyWrap = page.locator('#generador div[class*="lg:sticky"]').first()
      const position = await stickyWrap.evaluate((element) => getComputedStyle(element).position)
      expect(position, `position en ${viewport.width}px`).toBe(
        showsStickyPreview ? 'sticky' : 'static',
      )
    })
  })
}
