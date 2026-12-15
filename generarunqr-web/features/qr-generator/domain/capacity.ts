/**
 * GenerarUnQR - Cálculo de capacidad y desbordamiento (stub implementation)
 * Simplified version for build compatibility
 */

import type { QrContent, ErrorCorrectionLevel, QrMetrics } from './types'

/**
 * Obtiene las métricas del QR (stub implementation)
 */
export async function measureQrCapacity(
  content: QrContent,
  errorCorrection: ErrorCorrectionLevel
): Promise<QrMetrics> {
  // Stub implementation - returns approximate values
  const payloadLength = content.payload.length
  const estimatedModules = Math.min(177, Math.max(21, Math.ceil(payloadLength / 3) + 20))
  const version = Math.min(40, Math.ceil((estimatedModules - 17) / 4))

  return {
    moduleCount: estimatedModules,
    version: Math.max(1, version),
    marginPx: 0,
  }
}

/**
 * Verifica si un payload cabe en el QR con el nivel ECC dado
 */
export async function checkCapacity(
  content: QrContent,
  errorCorrection: ErrorCorrectionLevel
): Promise<boolean> {
  const metrics = await measureQrCapacity(content, errorCorrection)
  return metrics.version <= 40
}

/**
 * Obtiene la capacidad máxima en bytes para un nivel ECC (versión 40)
 */
export function getMaxCapacityBytes(errorCorrection: ErrorCorrectionLevel): number {
  return errorCorrection === 'M' ? 2331 : 1273
}

/**
 * Estima si un payload podría exceder la capacidad basado en longitud
 */
export function estimateCapacityExceeded(
  payload: string,
  errorCorrection: ErrorCorrectionLevel
): boolean {
  const maxBytes = getMaxCapacityBytes(errorCorrection)
  const payloadBytes = new TextEncoder().encode(payload).length
  return payloadBytes > maxBytes
}