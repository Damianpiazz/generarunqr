import { expect, type Page } from '@playwright/test'

/**
 * Operaciones compartidas sobre el generador de QR.
 *
 * Contratos de UI verificados contra el código fuente (no contra PRDs):
 * - Estados de vista previa (preview-panel.tsx): idle "Tu código QR aparecerá
 *   aquí", incomplete "Aún faltan datos", invalid "Revisa los datos",
 *   error "Error al generar" + mensaje de dominio, ready => <img> con
 *   alt "Código QR tipo <label>".
 * - La imagen ready se localiza por el atributo alt (contrato semántico) y no
 *   por rol: el escenario envoltorio usa role="img" (cuyos hijos son
 *   presentacionales según ARIA), lo que puede podar el <img> interno del
 *   árbol de accesibilidad según el browser.
 */

/** Etiquetas de los 7 tipos de QR tal como aparecen en el selector de tipo. */
export const QR_TYPE_LABELS = [
  'Enlace',
  'WiFi',
  'WhatsApp',
  'Teléfono',
  'Texto',
  'Email',
  'vCard',
] as const

export type QrTypeLabel = (typeof QR_TYPE_LABELS)[number]

/** Navega a la home y espera que el generador esté listo para interactuar. */
export async function gotoGenerator(page: Page): Promise<void> {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Crea tu código QR en segundos' })).toBeVisible()
  await page.locator('#generador').scrollIntoViewIfNeeded()
  await expect(page.getByRole('radiogroup', { name: 'Tipo de código QR' })).toBeVisible()

  // Espera la hidratación de la isla del generador ANTES de interactuar:
  // el SSR renderiza el estado "idle" ("Tu código QR aparecerá aquí"); al
  // hidratar, el efecto inicial lleva el draft pristine a "incomplete"
  // ("Aún faltan datos"). Llenar campos antes de ese punto pierde el evento
  // input (React aún no tiene listeners) — race observada de forma
  // determinista en WebKit con fills inmediatos post-goto.
  await expect(page.getByText('Aún faltan datos')).toBeVisible({ timeout: 15_000 })
}

/** Selecciona un tipo de QR y confirma que quedó marcado. */
export async function selectType(page: Page, label: QrTypeLabel): Promise<void> {
  const radio = page.getByRole('radio', { name: label, exact: true })
  await radio.click()
  await expect(radio).toHaveAttribute('aria-checked', 'true')
}

/** Espera el estado "ready": la imagen del QR solo se renderiza en ese estado.
 *  Timeout generoso a propósito: el primer render incluye el import dinámico
 *  del renderer y, bajo carga paralela (3 browsers × dev server), la
 *  compilación y el hidratación pueden tardar más. */
export async function expectPreviewReady(page: Page, typeLabel: QrTypeLabel): Promise<void> {
  await expect(page.locator(`img[alt="Código QR tipo ${typeLabel}"]`)).toBeVisible({
    timeout: 15_000,
  })
}

/** Espera el estado "invalid" (schema no superado tras el debounce). */
export async function expectPreviewInvalid(page: Page): Promise<void> {
  await expect(page.getByText('Revisa los datos')).toBeVisible({ timeout: 10_000 })
  await expect(page.getByText('Hay algún campo pendiente de corregir.')).toBeVisible()
}

/** Espera el estado "incomplete" (formulario vacío/parcial). */
export async function expectPreviewIncomplete(page: Page): Promise<void> {
  await expect(page.getByText('Aún faltan datos')).toBeVisible({ timeout: 10_000 })
}

/** Espera el estado "error" de dominio con su mensaje (capacity, payload, contraste). */
export async function expectPreviewError(page: Page, message: string | RegExp): Promise<void> {
  await expect(page.getByText('Error al generar')).toBeVisible({ timeout: 10_000 })
  await expect(page.getByText(message)).toBeVisible()
}

/** Abre el panel de personalización si aún está cerrado. */
export async function openStylePanel(page: Page): Promise<void> {
  const panel = page.locator('#style-panel')
  if (await panel.isVisible()) return
  // En mobile el botón se lee "Generar y personalizar"; en desktop,
  // "Personalizar diseño" (cerrado) u "Ocultar personalización" (abierto).
  const button = page
    .locator('#generador')
    .getByRole('button', { name: /personalizar|generar y personalizar/i })
  await expect(button).toBeVisible()
  await button.click()
  await expect(panel).toBeVisible()
  await expect(panel.getByRole('heading', { name: 'Personalizar diseño', level: 3 })).toBeVisible()
}

/** Rellena el flujo URL y deja la vista previa lista (precondición común). */
export async function prepareReadyUrlQr(page: Page, url: string): Promise<void> {
  await gotoGenerator(page)
  await selectType(page, 'Enlace')
  await page.getByLabel('Enlace de destino *').fill(url)
  await expectPreviewReady(page, 'Enlace')
}
