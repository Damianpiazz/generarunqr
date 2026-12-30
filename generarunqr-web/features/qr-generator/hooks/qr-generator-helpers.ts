/**
 * GenerarUnQR - Helpers del controlador del generador
 * Lógica pura de generación de vista previa, exportación y analítica
 */

import type {
  ExportFormat,
  PdfSizeMm,
  PngSizePx,
  PreviewState,
  QrContent,
  QrInput,
  QrStyle,
  QrType,
} from '../domain'
import { measureQrCapacity, qrTypeRegistry, schemasByType, validateContrast } from '../domain'
import { analytics } from '../analytics'
import { checkPdfLegibility, downloadWithRetry, exportPdf, exportPng, exportSvg } from '../export'

export const defaultDrafts: Record<QrType, QrInput> = {
  url: { type: 'url', url: '' },
  wifi: { type: 'wifi', ssid: '', security: 'WPA', password: '', hidden: false },
  whatsapp: { type: 'whatsapp', phone: '', message: '' },
  phone: { type: 'phone', phone: '' },
  text: { type: 'text', text: '' },
  email: { type: 'email', to: '', subject: '', body: '' },
  vcard: {
    type: 'vcard',
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    organization: '',
    jobTitle: '',
    website: '',
    address: '',
  },
}

/**
 * True si el draft es exactamente el draft por defecto (formulario intacto).
 * Permite mantener el estado "incomplete" ("Aún faltan datos") en la carga
 * inicial sin que el debounce lo pise con "invalid".
 */
export function isPristineDraft(draft: QrInput | undefined, defaults: QrInput): boolean {
  if (!draft) return true
  return JSON.stringify(draft) === JSON.stringify(defaults)
}

export async function buildPreview(
  activeType: QrType,
  activeDraft: QrInput,
  style: QrStyle,
): Promise<PreviewState> {
  const schema = schemasByType[activeType]
  const result = schema.safeParse(activeDraft)

  if (!result.success) {
    return {
      status: 'invalid',
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        code: issue.code,
        message: issue.message,
      })),
    }
  }

  let content: QrContent
  try {
    content = qrTypeRegistry[activeType].buildPayload(result.data as QrInput)
  } catch (error) {
    const domainErr = error as { message?: string }
    return {
      status: 'error',
      error: {
        code: 'PAYLOAD_NOT_ENCODABLE',
        message:
          domainErr.message ??
          (error instanceof Error ? error.message : 'Error al construir el payload'),
      },
    }
  }

  const errorCorrection = style.logo ? 'H' : 'M'
  try {
    await measureQrCapacity(content, errorCorrection)
  } catch (error) {
    if (error instanceof Error && error.message === 'CAPACITY_EXCEEDED') {
      return {
        status: 'error',
        error: {
          code: 'CAPACITY_EXCEEDED',
          message:
            'El contenido es demasiado largo para este QR. Reduce el texto o quita el logotipo.',
        },
      }
    }
    throw error
  }

  const contrast = validateContrast(style.foreground, style.background)
  if (contrast.blocksDownload) {
    return {
      status: 'error',
      error: {
        code: 'RENDER_FAILED',
        message: 'Contraste insuficiente. Ajusta los colores para continuar.',
      },
    }
  }

  const { qrCodeStylingRenderer } = await import('../render')
  const svg = await qrCodeStylingRenderer.renderSvg({
    content,
    style,
    errorCorrection,
    targetSizePx: 512,
  })

  return { status: 'ready', content, svg, generatedAt: Date.now() }
}

export function trackStyleCustomization(styleUpdate: Partial<QrStyle>, activeType: QrType) {
  if (styleUpdate.foreground || styleUpdate.background) {
    analytics.qrCustomized('color', activeType)
  } else if (styleUpdate.pattern) {
    analytics.qrCustomized('pattern', activeType)
  } else if (styleUpdate.corner) {
    analytics.qrCustomized('corner', activeType)
  } else if (styleUpdate.marginModules) {
    analytics.qrCustomized('margin', activeType)
  } else if (styleUpdate.presetId) {
    analytics.qrCustomized('preset', activeType)
  }
}

export async function performDownload(
  format: ExportFormat,
  size: PngSizePx | PdfSizeMm | undefined,
  content: QrContent,
  style: QrStyle,
): Promise<void> {
  let result

  switch (format) {
    case 'svg':
      result = await exportSvg(content, style)
      break
    case 'png':
      result = await exportPng(content, style, (size as PngSizePx) || 1024)
      break
    case 'pdf':
      if (size) {
        await checkPdfLegibility(content, style, size as PdfSizeMm)
      }
      result = await exportPdf(content, style, (size as PdfSizeMm) || 60)
      break
  }

  const download = await downloadWithRetry(() => Promise.resolve(result!))
  if (!download.success) {
    throw new Error(download.error ?? 'Error al descargar')
  }
}
