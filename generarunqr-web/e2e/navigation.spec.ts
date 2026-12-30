import { test, expect } from './fixtures'

/**
 * Navegación, anclajes, menú móvil, FAQ y auditoría de enlaces del footer.
 *
 * Hallazgos documentados (QA report):
 * - Las columnas de footer "Producto / Recursos / Legal" (page.tsx Footer)
 *   llevan className "hidden" sin breakpoint de recuperación: NUNCA se
 *   renderizan en ningún viewport. Los íconos sociales tampoco (otro
 *   container "hidden"). El footer desktop solo muestra marca + copyright;
 *   el footer móvil muestra las 5 links de mobileLinks.
 * - Consecuencia: los enlaces placeholder ("API", "Estado", "Contacto",
 *   sociales con href="#") no son alcanzables en ningún viewport — no hay
 *   nada que testeasene; el test de abajo fija el invariante: todo enlace
 *   alcanzable del footer apunta a un destino real (no "#").
 * - /privacidad, /terminos y /cookies no existen como ruta (404) hasta que
 *   se implementen (test KNOWN GAP abajo).
 */

const MOBILE_VIEWPORT = { width: 393, height: 851 }

test.describe('Navegación desktop', () => {
  test('header: logo y navegación principal con los 4 anclajes', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('link', { name: 'GenerarUnQR - Inicio' })).toBeVisible()

    const nav = page.getByRole('navigation', { name: 'Navegación principal' })
    await expect(nav).toBeVisible()
    for (const label of ['Generador', 'Cómo funciona', 'Ventajas', 'Preguntas']) {
      await expect(nav.getByRole('link', { name: label, exact: true })).toBeVisible()
    }
  })

  test('nav: los anclajes llevan a la sección correspondiente', async ({ page }) => {
    await page.goto('/')
    const nav = page.getByRole('navigation', { name: 'Navegación principal' })

    await nav.getByRole('link', { name: 'Cómo funciona', exact: true }).click()
    await expect(page.locator('#como-funciona')).toBeInViewport()
    await expect(page.getByRole('heading', { name: 'Tres pasos, sin fricción' })).toBeVisible()

    await nav.getByRole('link', { name: 'Preguntas', exact: true }).click()
    await expect(page.locator('#preguntas')).toBeInViewport()
  })

  test('hero CTA "Crear mi código QR" lleva al generador', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: 'Crear mi código QR' }).click()
    await expect(page.locator('#generador')).toBeInViewport()
  })

  test('FAQ: el primer item arranca abierto y el summary alterna el estado open', async ({
    page,
  }) => {
    await page.goto('/')
    const firstDetails = page.locator('#preguntas details').first()
    await expect(firstDetails).toHaveAttribute('open', '')

    await firstDetails.locator('summary').click()
    await expect(firstDetails).not.toHaveAttribute('open', '')

    await firstDetails.locator('summary').click()
    await expect(firstDetails).toHaveAttribute('open', '')
  })

  test('footer: todo enlace alcanzable apunta a un destino real (sin placeholders #)', async ({
    page,
  }) => {
    // En desktop el footer no renderiza enlaces (columnas + sociales con
    // className "hidden" — defecto documentado); el invariante se verifica
    // en mobile, donde sí hay enlaces alcanzables.
    await page.setViewportSize(MOBILE_VIEWPORT)
    await page.goto('/')
    const footer = page.getByRole('contentinfo')
    await footer.scrollIntoViewIfNeeded()

    const links = footer.getByRole('link')
    const count = await links.count()
    expect(count, 'El footer móvil debe exponer enlaces').toBeGreaterThan(0)

    for (let index = 0; index < count; index++) {
      const href = await links.nth(index).getAttribute('href')
      expect(href, `Enlace de footer #${index} sin destino real`).toBeTruthy()
      expect(href, `Enlace de footer #${index} es un placeholder (#)`).not.toBe('#')
    }
  })
})

test.describe('Navegación móvil', () => {
  test.use({ viewport: MOBILE_VIEWPORT })

  test('Sheet: abre con el trigger, lista los items (sin Ventajas), navega y cierra', async ({
    page,
  }) => {
    await page.goto('/')

    const trigger = page.getByRole('button', { name: 'Abrir menú' })
    await expect(trigger).toBeVisible()
    await trigger.click()

    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByText('Menú', { exact: true }).first()).toBeVisible()

    const mobileNav = page.getByRole('navigation', { name: 'Navegación móvil' })
    await expect(mobileNav.getByRole('link', { name: 'Generador', exact: true })).toBeVisible()
    await expect(mobileNav.getByRole('link', { name: 'Preguntas', exact: true })).toBeVisible()
    // Ventajas se oculta en mobile, por eso no está en el menú móvil
    await expect(mobileNav.getByRole('link', { name: 'Ventajas' })).toHaveCount(0)

    await mobileNav.getByRole('link', { name: 'Preguntas', exact: true }).click()
    await expect(dialog).toBeHidden()
    await expect(page.locator('#preguntas')).toBeInViewport()
  })

  test('footer móvil: anclajes funcionales', async ({ page }) => {
    await page.goto('/')
    const footer = page.getByRole('contentinfo')
    await footer.scrollIntoViewIfNeeded()

    await footer.getByRole('link', { name: 'Preguntas', exact: true }).click()
    await expect(page.locator('#preguntas')).toBeInViewport()
  })

  test('KNOWN GAP: enlaces legales apuntan a rutas inexistentes (404) hasta que se implementen', async ({
    page,
  }) => {
    // Gap conocido: /privacidad, /terminos y /cookies no existen como ruta en
    // app/. Este test fija la conducta actual (404) para que falle ruidosamente
    // cuando las páginas se implementen y obligue a actualizarlo (y a quitar
    // este comentario). Ver QA report → defectos.
    await page.goto('/')
    const footer = page.getByRole('contentinfo')
    await footer.scrollIntoViewIfNeeded()

    const responsePromise = page.waitForResponse((response) =>
      response.url().endsWith('/privacidad'),
    )
    await footer.getByRole('link', { name: 'Privacidad', exact: true }).click()
    const response = await responsePromise

    expect(response.status(), '/privacidad debería seguir sin implementarse (404)').toBe(404)
    await expect(page).toHaveURL(/\/privacidad\/?$/)
  })
})
