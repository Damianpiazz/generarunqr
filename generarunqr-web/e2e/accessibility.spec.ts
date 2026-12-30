import { AxeBuilder } from '@axe-core/playwright'
import { test, expect, type Page } from './fixtures'
import { expectPreviewReady, gotoGenerator, openStylePanel, selectType } from './helpers/generator'
import { testData } from './test-data'

/**
 * Accesibilidad con axe-core.
 *
 * Criterio de fallo: violaciones de impacto `critical` o `serious` (las
 * moderadas/menores se documentan en el QA report pero no rompen la suite,
 * práctica estándar para evitar ruido de reglas marginales en un sitio
 * estático pequeño).
 *
 * Hallazgos de accesibilidad documentados en el QA report:
 * - DEFECTO CONOCIDO (excluido abajo, pendiente de fix): el slider de margen
 *   (Base UI) renderiza un <input type="range"> oculto SIN label accesible y
 *   coloca aria-valuetext en un root role="group" (ARIA inválido). WCAG 4.1.2.
 * - El escenario de vista previa usa role="img" envoltorio, lo que hace
 *   presentacionales a sus hijos según ARIA: los textos de estado
 *   ("Tu código QR aparecerá aquí", errores) pueden no llegar a lectores de pantalla.
 * - Los cambios de estado de la vista previa no tienen región aria-live:
 *   WCAG 4.1.3 (status messages) no cubierto para el cambio incomplete→ready.
 * - QrTypeSelector y ShapeSection: role="radiogroup" custom sin navegación
 *   con flechas (ver test fixme abajo).
 */

async function expectNoSeriousViolations(
  page: Page,
  context: string,
  excludeSelectors: string[] = [],
): Promise<void> {
  let builder = new AxeBuilder({ page })
  if (excludeSelectors.length > 0) {
    builder = builder.exclude(excludeSelectors)
  }
  const results = await builder.analyze()
  const blocking = results.violations.filter(
    (violation) => violation.impact === 'critical' || violation.impact === 'serious',
  )
  const summary = blocking
    .map((violation) => `${violation.id} (${violation.impact}): ${violation.nodes.length} nodo(s)`)
    .join('; ')
  expect(blocking, `${context} — violaciones críticas/serias: ${summary || 'ninguna'}`).toEqual([])
}

test.describe('Accesibilidad (axe-core)', () => {
  test('home en idle (light)', { tag: '@a11y' }, async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Crea tu código QR en segundos' })).toBeVisible()
    await expectNoSeriousViolations(page, 'Home idle (light)')
  })

  test('home en idle (dark)', { tag: '@a11y' }, async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Crea tu código QR en segundos' })).toBeVisible()
    await expectNoSeriousViolations(page, 'Home idle (dark)')
  })

  test('generador con QR listo', { tag: '@a11y' }, async ({ page }) => {
    await gotoGenerator(page)
    await selectType(page, 'Enlace')
    await page.getByLabel('Enlace de destino *').fill(testData.url)
    await expectPreviewReady(page, 'Enlace')
    await expectNoSeriousViolations(page, 'Generador con QR listo')
  })

  test('panel de personalización abierto', { tag: '@a11y' }, async ({ page }) => {
    await gotoGenerator(page)
    await page.getByLabel('Enlace de destino *').fill(testData.url)
    await expectPreviewReady(page, 'Enlace')
    await openStylePanel(page)

    // DEFECTO CONOCIDO (QA report — defecto a11y del slider de margen):
    // el subtree del slider se excluye pendiente de fix a nivel de componente
    // (input range oculto sin label + aria-valuetext en role="group").
    // Quitar esta exclusión cuando el defecto se corrija.
    await expectNoSeriousViolations(page, 'Panel de personalización abierto', ['#margin-slider'])
  })

  test('menú móvil abierto', { tag: '@a11y' }, async ({ page }) => {
    await page.setViewportSize({ width: 393, height: 851 })
    await page.goto('/')
    await page.getByRole('button', { name: 'Abrir menú' }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await expectNoSeriousViolations(page, 'Menú móvil abierto')
  })

  test(
    'teclado: el toggle de personalización se opera con Enter',
    { tag: '@a11y' },
    async ({ page }) => {
      await gotoGenerator(page)
      // Con el panel abierto el botón se renombra a "Ocultar personalización":
      // el regex cubre las tres variantes ("Personalizar diseño", "Generar y
      // personalizar", "Ocultar personalización").
      const toggle = page.locator('#generador').getByRole('button', { name: /personaliz/i })
      await toggle.focus()
      await expect(toggle).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(page.locator('#style-panel')).toBeVisible()
      await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    },
  )

  test(
    'teclado: las flechas navegan el radiogroup de tipos de QR',
    { tag: '@a11y' },
    async ({ page }) => {
      // HALLAZGO A11Y (ver QA report): QrTypeSelector (components/layout/
      // qr-type-selector.tsx) y ShapeSection implementan role="radiogroup"/
      // role="radio" con <button> custom SIN navegación con flechas, contra
      // el WAI-ARIA radiogroup pattern (los <input type="radio"> nativos la
      // traen de fábrica). Se marca fixme como gap documentado — no como
      // skip silencioso — hasta que el componente implemente ArrowKeys +
      // roving tabindex.
      test.fixme(
        true,
        'Gap a11y documentado: radiogroup custom sin navegación con flechas (WAI-ARIA radiogroup pattern) — ver QA report',
      )
      await gotoGenerator(page)
      const firstRadio = page.getByRole('radio', { name: 'Enlace', exact: true })
      await firstRadio.focus()
      await page.keyboard.press('ArrowDown')
      const secondRadio = page.getByRole('radio', { name: 'WiFi', exact: true })
      await expect(secondRadio).toBeFocused()
      await expect(secondRadio).toHaveAttribute('aria-checked', 'true')
    },
  )
})
