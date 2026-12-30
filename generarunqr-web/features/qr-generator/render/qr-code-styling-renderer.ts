/**
 * GenerarUnQR - Adaptador real de qr-code-styling
 * Implementa QrRenderer usando qr-code-styling@1.9.2
 */

import QRCodeStyling from 'qr-code-styling'
import qrcode from 'qrcode-generator'
import { domainError } from '@/lib/errors'
import type {
  QrRenderer,
  QrRenderOptions,
  QrMetrics,
  QrContent,
  QrStyle,
  ErrorCorrectionLevel,
} from '../domain'

// Tipos válidos para qr-code-styling
type DotType = 'square' | 'dots' | 'rounded' | 'classy' | 'classy-rounded' | 'extra-rounded'
type CornerSquareType = 'square' | 'extra-rounded' | 'dot'
type CornerDotType = 'square' | 'dot'

function mapDotType(pattern: QrStyle['pattern']): DotType {
  switch (pattern) {
    case 'square':
      return 'square'
    case 'rounded':
      return 'rounded'
    case 'dots':
      return 'dots'
    case 'smooth':
      return 'classy-rounded'
    default:
      return 'square'
  }
}

function mapCornerSquareType(corner: QrStyle['corner']): CornerSquareType {
  switch (corner) {
    case 'square':
      return 'square'
    case 'rounded':
      return 'extra-rounded'
    case 'circle':
      return 'dot'
    default:
      return 'square'
  }
}

function mapCornerDotType(corner: QrStyle['corner']): CornerDotType {
  switch (corner) {
    case 'square':
      return 'square'
    case 'rounded':
      return 'dot'
    case 'circle':
      return 'dot'
    default:
      return 'square'
  }
}

function mapStyleToOptions(style: QrStyle) {
  const options: Record<string, unknown> = {
    dotsOptions: {
      type: mapDotType(style.pattern),
      color: style.foreground,
    },
    cornersSquareOptions: {
      type: mapCornerSquareType(style.corner),
      color: style.foreground,
    },
    cornersDotOptions: {
      type: mapCornerDotType(style.corner),
      color: style.foreground,
    },
    backgroundOptions: {
      color: style.background,
    },
  }

  if (style.logo) {
    options.image = style.logo.dataUrl
    options.imageOptions = {
      crossOrigin: 'anonymous',
      margin: 4,
      imageSize: 0.2,
      hideBackgroundDots: true,
      imagePadding: 4,
    }
  }

  return options
}

function calculateModules(payload: string, errorCorrection: ErrorCorrectionLevel): QrMetrics {
  try {
    const qr = qrcode(0, errorCorrection === 'H' ? 'H' : 'M')
    qr.addData(payload)
    qr.make()

    const moduleCount = qr.getModuleCount()
    const version = Math.max(1, Math.ceil((moduleCount - 17) / 4))

    return {
      moduleCount,
      version: Math.min(40, version),
      marginPx: 0,
    }
  } catch (error) {
    // Payload too long for QR code (version > 40)
    // Return max values to indicate overflow
    return {
      moduleCount: 177, // Max modules for version 40
      version: 41, // Indicate overflow
      marginPx: 0,
    }
  }
}

function calculateMarginPx(
  targetSizePx: number,
  moduleCount: number,
  marginModules: number,
): number {
  return Math.round((marginModules * targetSizePx) / (moduleCount + 2 * marginModules))
}

export const qrCodeStylingRenderer: QrRenderer = {
  measure(content: QrContent, errorCorrection: ErrorCorrectionLevel): QrMetrics {
    return calculateModules(content.payload, errorCorrection)
  },

  async renderSvg(options: QrRenderOptions): Promise<string> {
    const { content, style, errorCorrection, targetSizePx } = options

    const metrics = calculateModules(content.payload, errorCorrection)
    const marginPx = calculateMarginPx(targetSizePx, metrics.moduleCount, style.marginModules)

    const qrCode = new QRCodeStyling({
      ...mapStyleToOptions(style),
      width: targetSizePx,
      height: targetSizePx,
      margin: marginPx,
      data: content.payload,
      qrOptions: {
        errorCorrectionLevel: errorCorrection,
      },
      type: 'svg',
    })

    const result = await qrCode.getRawData('svg')
    if (typeof result === 'string') return result
    if (result instanceof Blob) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result as string)
        reader.onerror = () => reject(domainError('RENDER_FAILED', 'Error al leer SVG'))
        reader.readAsText(result)
      })
    }
    throw domainError('RENDER_FAILED', 'Formato de respuesta inesperado del renderizador SVG')
  },

  async renderPng(options: QrRenderOptions): Promise<Blob> {
    const { content, style, errorCorrection, targetSizePx } = options

    const metrics = calculateModules(content.payload, errorCorrection)
    const marginPx = calculateMarginPx(targetSizePx, metrics.moduleCount, style.marginModules)

    const qrCode = new QRCodeStyling({
      ...mapStyleToOptions(style),
      width: targetSizePx,
      height: targetSizePx,
      margin: marginPx,
      data: content.payload,
      qrOptions: {
        errorCorrectionLevel: errorCorrection,
      },
      type: 'canvas',
    })

    const result = await qrCode.getRawData('png')
    if (result instanceof Blob) return result
    if (typeof result === 'string') {
      const response = await fetch(result)
      if (!response.ok) {
        throw domainError('THIRD_PARTY_FAILED', `Error al descargar PNG (${response.status})`)
      }
      return response.blob()
    }
    throw domainError('RENDER_FAILED', 'Formato de respuesta inesperado del renderizador PNG')
  },
}
