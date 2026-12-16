/**
 * GenerarUnQR - Exportador PDF vectorial
 * Usa jspdf + svg2pdf.js para insertar el SVG canónico como vectores
 */

import { jsPDF } from 'jspdf'
import { svg2pdf } from 'svg2pdf.js'
import type { ExportResult, QrContent, QrStyle, PdfSizeMm } from '../domain'
import { generateFilename } from '../domain'
import { qrCodeStylingRenderer } from '../render'

export async function exportPdf(
  content: QrContent,
  style: QrStyle,
  sizeMm: PdfSizeMm,
): Promise<ExportResult> {
  // 1. Generar el SVG canónico
  const svgString = await qrCodeStylingRenderer.renderSvg({
    content,
    style,
    errorCorrection: style.logo ? 'H' : 'M',
    targetSizePx: 512,
  })

  // 2. Crear PDF A4 con jsPDF (unidad mm)
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  })

  const pageWidth = 210
  const pageHeight = 297
  const x = (pageWidth - sizeMm) / 2
  const y = (pageHeight - sizeMm) / 2

  // 3. Insertar SVG como vectores usando svg2pdf.js
  const parser = new DOMParser()
  const svgDoc = parser.parseFromString(svgString, 'image/svg+xml')
  const svgElement = svgDoc.documentElement

  if (!svgElement.hasAttribute('viewBox')) {
    svgElement.setAttribute('viewBox', `0 0 ${sizeMm} ${sizeMm}`)
  }
  svgElement.setAttribute('width', `${sizeMm}mm`)
  svgElement.setAttribute('height', `${sizeMm}mm`)

  await svg2pdf(svgElement, doc, {
    x,
    y,
    width: sizeMm,
    height: sizeMm,
  })

  // 4. Generar blob y filename
  const pdfBlob = doc.output('blob')
  const filename = generateFilename(content.type, 'pdf')

  return {
    blob: pdfBlob,
    filename,
    format: 'pdf',
  }
}

/**
 * Verifica si el PDF se puede generar con legibilidad en el tamaño elegido
 */
export async function checkPdfLegibility(
  content: QrContent,
  style: QrStyle,
  sizeMm: PdfSizeMm,
): Promise<{ ok: boolean; warning?: string }> {
  const svgString = await qrCodeStylingRenderer.renderSvg({
    content,
    style,
    errorCorrection: style.logo ? 'H' : 'M',
    targetSizePx: 512,
  })

  const parser = new DOMParser()
  const svgDoc = parser.parseFromString(svgString, 'image/svg+xml')
  const rects = svgDoc.querySelectorAll('rect[fill="' + style.foreground + '"]')

  // Estimación conservadora: v40 = 177 módulos, módulo mínimo ~0.3mm para impresión
  const moduleSizeMm = (sizeMm / 177) * 2

  if (moduleSizeMm < 0.3) {
    return {
      ok: true,
      warning: `Tamaño ${sizeMm}mm puede ser difícil de escanear. Módulo estimado: ${moduleSizeMm.toFixed(2)}mm (mín. recomendado 0.3mm)`,
    }
  }

  return { ok: true }
}
