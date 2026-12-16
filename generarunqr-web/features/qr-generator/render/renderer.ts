/**
 * GenerarUnQR - Interfaz del renderizador QR
 * Contrato que implementa el adaptador de qr-code-styling
 */

import type {
  QrContent,
  QrStyle,
  QrMetrics,
  QrRenderOptions,
  QrRenderer,
  ErrorCorrectionLevel,
} from '../domain'

// Esta interfaz se implementa en qr-code-styling-renderer.ts
// El dominio solo conoce esta interfaz, no la librería concreta

export type { QrRenderer, QrMetrics, QrRenderOptions, QrContent, QrStyle, ErrorCorrectionLevel }
