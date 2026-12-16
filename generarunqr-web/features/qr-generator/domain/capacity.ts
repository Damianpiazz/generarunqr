/**
 * GenerarUnQR - Cálculo de capacidad y desbordamiento
 * Usa qrcode-generator para obtener métricas reales del QR
 */

import qrcode from 'qrcode-generator'
import type { QrContent, ErrorCorrectionLevel, QrMetrics } from './types'

/**
 * Obtiene las métricas reales del QR (versión, moduleCount, capacidad)
 */
export function measureQrCapacity(
  content: QrContent,
  errorCorrection: ErrorCorrectionLevel,
): QrMetrics {
  try {
    const typeNumber = 0 // auto-determine version
    const qr = qrcode(typeNumber, errorCorrection)
    qr.addData(content.payload)
    qr.make()

    const moduleCount = qr.getModuleCount()
    const version = (moduleCount - 17) / 4 + 1 // version 1 = 21 modules, each version adds 4 modules

    return {
      moduleCount,
      version: Math.max(1, Math.round(version)),
      marginPx: 0, // se calcula en el renderizador según el tamaño objetivo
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

/**
 * Verifica si un payload cabe en el QR con el nivel ECC dado
 */
export function checkCapacity(content: QrContent, errorCorrection: ErrorCorrectionLevel): boolean {
  const metrics = measureQrCapacity(content, errorCorrection)
  return metrics.version <= 40
}

/**
 * Obtiene la capacidad máxima en bytes para un nivel ECC (versión 40)
 */
export function getMaxCapacityBytes(errorCorrection: ErrorCorrectionLevel): number {
  // Capacidad real de QR versión 40 (177x177 módulos) según ISO/IEC 18004
  const capacities: Record<ErrorCorrectionLevel, number> = {
    M: 2953, // 2953 bytes alfanuméricos / 2331 bytes binarios (modo Byte)
    H: 1528, // 1528 bytes alfanuméricos / 1273 bytes binarios (modo Byte)
  }
  return capacities[errorCorrection]
}

/**
 * Estima si un payload podría exceder la capacidad basado en longitud
 */
export function estimateCapacityExceeded(
  payload: string,
  errorCorrection: ErrorCorrectionLevel,
): boolean {
  const maxBytes = getMaxCapacityBytes(errorCorrection)
  const payloadBytes = new TextEncoder().encode(payload).length
  return payloadBytes > maxBytes
}

/**
 * Obtiene información detallada de capacidad para mensajes de error
 */
export function getCapacityInfo(
  content: QrContent,
  errorCorrection: ErrorCorrectionLevel,
): {
  fits: boolean
  version: number
  moduleCount: number
  maxBytes: number
  payloadBytes: number
  usagePercent: number
} {
  const metrics = measureQrCapacity(content, errorCorrection)
  const maxBytes = getMaxCapacityBytes(errorCorrection)
  const payloadBytes = new TextEncoder().encode(content.payload).length

  return {
    fits: metrics.version <= 40,
    version: metrics.version,
    moduleCount: metrics.moduleCount,
    maxBytes,
    payloadBytes,
    usagePercent: Math.round((payloadBytes / maxBytes) * 100),
  }
}
