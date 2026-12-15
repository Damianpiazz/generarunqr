/**
 * GenerarUnQR - Exportador SVG
 * El SVG canónico generado por el renderizador
 */

import type { ExportResult, QrContent, QrStyle } from '../domain'
import { generateFilename } from '../domain'
import { qrCodeStylingRenderer } from '../render'

export async function exportSvg(
  content: QrContent,
  style: QrStyle
): Promise<ExportResult> {
  // Usar tamaño de presentación (512px) para el SVG canónico
  // El SVG es vectorial, el tamaño no importa para la calidad
  const svgString = await qrCodeStylingRenderer.renderSvg({
    content,
    style,
    errorCorrection: style.logo ? 'H' : 'M',
    targetSizePx: 512,
  })

  const blob = new Blob([svgString], { type: 'image/svg+xml' })
  const filename = generateFilename(content.type, 'svg')

  return {
    blob,
    filename,
    format: 'svg',
  }
}