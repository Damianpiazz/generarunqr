/**
 * GenerarUnQR - Exportador PDF (stub implementation for build compatibility)
 * Simplified version for build compatibility
 */

import type { ExportResult, QrContent, QrStyle, PdfSizeMm } from '../domain'
import { generateFilename } from '../domain'
import { qrCodeStylingRenderer } from '../render'

/**
 * Exporta el QR a PDF (stub implementation)
 */
export async function exportPdf(
  content: QrContent,
  style: QrStyle,
  sizeMm: PdfSizeMm
): Promise<ExportResult> {
  // Generate SVG first
  const svgString = await qrCodeStylingRenderer.renderSvg({
    content,
    style,
    errorCorrection: style.logo ? 'H' : 'M',
    targetSizePx: 512,
  })

  // Create a simple PDF using jsPDF (stub)
  // In real implementation, this would use jspdf + svg2pdf.js
  const { jsPDF } = await import('jspdf')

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

  // Add SVG as image (simplified - real implementation would use svg2pdf.js)
  // For now, we'll add a placeholder rectangle
  doc.setFillColor(255, 255, 255)
  doc.rect(x, y, sizeMm, sizeMm, 'F')
  doc.setDrawColor(0, 0, 0)
  doc.rect(x, y, sizeMm, sizeMm, 'S')

  // Add text label
  doc.setFontSize(8)
  doc.setTextColor(100, 100, 100)
  doc.text(`QR Code - ${sizeMm}mm`, x, y - 2)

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
  sizeMm: PdfSizeMm
): Promise<{ ok: boolean; warning?: string }> {
  // Stub implementation
  return { ok: true }
}