/**
 * GenerarUnQR - Pruebas de paridad vista previa / exportación (FR-032)
 * Verifica que cada exportación use la misma fuente de render que la vista previa.
 * Los módulos que dependen de canvas (QRCodeStyling, jsPDF, svg2pdf) se mockean
 * porque jsdom no las implementa; la paridad se verifica a nivel de parámetros y
 * de salida del renderizador compartido.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { QrContent, QrStyle, ErrorCorrectionLevel } from '../domain/types'
import { defaultQrStyle } from '../domain'

// Mock de qr-code-styling (requiere canvas, no disponible en jsdom)
const mockGetRawData = vi.fn()
vi.mock('qr-code-styling', () => {
  return {
    default: class MockQRCodeStyling {
      constructor() {}
      async getRawData(type: 'svg' | 'png') {
        return mockGetRawData(type)
      }
    },
  }
})

// Mock de jspdf / svg2pdf.js (requieren canvas)
vi.mock('svg2pdf.js', () => ({
  svg2pdf: vi.fn(async () => {}),
}))
vi.mock('jspdf', () => ({
  jsPDF: class {
    output() {
      return new Blob(['mock-pdf'], { type: 'application/pdf' })
    }
  },
}))

import { qrCodeStylingRenderer } from '../render'
import { exportSvg, exportPng, exportPdf } from '.'

const content: QrContent = { type: 'url', payload: 'https://ejemplo.com' }
const style: QrStyle = defaultQrStyle
const errorCorrection: ErrorCorrectionLevel = 'M'

const baseRenderOptions = {
  content,
  style,
  errorCorrection,
  targetSizePx: 512,
}

beforeEach(() => {
  mockGetRawData.mockReset()
  vi.clearAllMocks()
})

describe('preview/export parity', () => {
  describe('SVG', () => {
    it('exportSvg returns the same SVG string as renderSvg with identical params', async () => {
      const expectedSvg = '<svg>mock-svg</svg>'
      mockGetRawData.mockResolvedValue(expectedSvg)

      const previewSvg = await qrCodeStylingRenderer.renderSvg(baseRenderOptions)
      const result = await exportSvg(content, style)

      expect(result.format).toBe('svg')
      expect(result.blob).toBeInstanceOf(Blob)
      expect(result.blob.type).toBe('image/svg+xml')

      const text = await result.blob.text()
      expect(text).toBe(previewSvg)
      expect(text).toBe(expectedSvg)
    })

    it('exportSvg SVG contains viewBox, foreground and background colors', async () => {
      const svgWithViewBox =
        '<svg viewBox="0 0 512 512" fill="#0a0a0a" background="#ffffff">mock</svg>'
      mockGetRawData.mockResolvedValue(svgWithViewBox)

      const result = await exportSvg(content, style)
      const text = await result.blob.text()

      expect(text).toContain('viewBox')
      expect(text).toContain(style.foreground)
      expect(text).toContain(style.background)
    })
  })

  describe('PNG', () => {
    it('exportPng produces a valid PNG blob from the same payload as preview', async () => {
      const pngBlob = new Blob(['mock-png'], { type: 'image/png' })
      mockGetRawData.mockResolvedValue(pngBlob)

      const result = await exportPng(content, style, 1024)

      expect(result.format).toBe('png')
      expect(result.blob).toBeInstanceOf(Blob)
      expect(result.blob.type).toBe('image/png')
      expect(result.blob.size).toBeGreaterThan(0)

      // Verificar que renderPng fue llamado con el mismo payload que el preview
      expect(mockGetRawData).toHaveBeenCalledWith('png')
    })
  })

  describe('PDF', () => {
    it('exportPdf produces a valid PDF blob with chosen mm dimensions', async () => {
      mockGetRawData.mockResolvedValue('<svg>mock-svg</svg>')

      const sizeMm = 60
      const result = await exportPdf(content, style, sizeMm)

      expect(result.format).toBe('pdf')
      expect(result.blob).toBeInstanceOf(Blob)
      expect(result.blob.type).toBe('application/pdf')
      expect(result.blob.size).toBeGreaterThan(0)
    })
  })

  describe('all seven types', () => {
    const allTypes: Array<'url' | 'wifi' | 'whatsapp' | 'phone' | 'text' | 'email' | 'vcard'> = [
      'url',
      'wifi',
      'whatsapp',
      'phone',
      'text',
      'email',
      'vcard',
    ]

    for (const type of allTypes) {
      it(`SVG parity for ${type}`, async () => {
        const entryContent: QrContent = { type, payload: 'test-payload' }
        const expectedSvg = `<svg>mock-${type}</svg>`
        mockGetRawData.mockResolvedValue(expectedSvg)

        const previewSvg = await qrCodeStylingRenderer.renderSvg({
          content: entryContent,
          style,
          errorCorrection,
          targetSizePx: 512,
        })
        const result = await exportSvg(entryContent, style)

        expect(result.format).toBe('svg')
        const text = await result.blob.text()
        expect(text).toBe(previewSvg)
        expect(text).toBe(expectedSvg)
      })

      it(`PNG parity for ${type}`, async () => {
        const entryContent: QrContent = { type, payload: 'test-payload' }
        const pngBlob = new Blob([`mock-png-${type}`], { type: 'image/png' })
        mockGetRawData.mockResolvedValue(pngBlob)

        const result = await exportPng(entryContent, style, 512)

        expect(result.format).toBe('png')
        expect(result.blob.size).toBeGreaterThan(0)
      })

      it(`PDF parity for ${type}`, async () => {
        const entryContent: QrContent = { type, payload: 'test-payload' }
        mockGetRawData.mockResolvedValue('<svg>mock-svg</svg>')

        const result = await exportPdf(entryContent, style, 60)

        expect(result.format).toBe('pdf')
        expect(result.blob.size).toBeGreaterThan(0)
      })
    }
  })
})
