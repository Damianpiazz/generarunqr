import type { ExportFormat, PdfSizeMm, PngSizePx } from '@/features/qr-generator/domain'
import { pdfSizes, pngSizes } from '@/features/qr-generator/domain'

export const formatLabels: Record<ExportFormat, string> = {
  png: 'PNG',
  svg: 'SVG',
  pdf: 'PDF',
}

export const formats: ExportFormat[] = ['png', 'svg', 'pdf']

export interface SizeOption {
  value: PngSizePx | PdfSizeMm
  label: string
}

export function getSizeOptions(format: ExportFormat): SizeOption[] {
  switch (format) {
    case 'png':
      return pngSizes.map((size) => ({ value: size, label: `${size} × ${size}` }))
    case 'pdf':
      return pdfSizes.map((size) => ({ value: size, label: `${size} mm` }))
    default:
      return []
  }
}

export function getSizeValue(
  format: ExportFormat,
  pngSize: PngSizePx,
  pdfSize: PdfSizeMm,
): PngSizePx | PdfSizeMm | undefined {
  if (format === 'png') return pngSize
  if (format === 'pdf') return pdfSize
  return undefined
}

export function getMobileSizeSuffix(
  format: ExportFormat,
  currentSizeValue: PngSizePx | PdfSizeMm | undefined,
): string {
  if (format === 'svg') return ''
  return ` · ${currentSizeValue} ${format === 'pdf' ? 'mm' : 'px'}`
}
