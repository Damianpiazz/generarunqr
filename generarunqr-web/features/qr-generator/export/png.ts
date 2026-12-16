/**
 * GenerarUnQR - Exportador PNG
 * Rasterizado desde el mismo renderizador al tamaño solicitado
 */

import type { ExportResult, QrContent, QrStyle, PngSizePx } from '../domain'
import { generateFilename } from '../domain'
import { qrCodeStylingRenderer } from '../render'

export async function exportPng(
  content: QrContent,
  style: QrStyle,
  sizePx: PngSizePx,
): Promise<ExportResult> {
  const blob = await qrCodeStylingRenderer.renderPng({
    content,
    style,
    errorCorrection: style.logo ? 'H' : 'M',
    targetSizePx: sizePx,
  })

  const filename = generateFilename(content.type, 'png')

  return {
    blob,
    filename,
    format: 'png',
  }
}
