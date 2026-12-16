/**
 * GenerarUnQR - Adaptador de analítica
 * Seis eventos tipados con parámetros cerrados, sin payload
 */

import { config } from '@/lib/config'

// Extender Window para Plausible
declare global {
  interface Window {
    plausible: (eventName: string, options?: { props: Record<string, unknown> }) => void
  }
}

// Tipos de eventos permitidos (copia literal del PRD 5.5)
export type AnalyticsEvent =
  | {
      name: 'qr_type_selected'
      params: { qr_type: string; device_category: 'mobile' | 'tablet' | 'desktop' }
    }
  | {
      name: 'qr_generated'
      params: { qr_type: string; device_category: 'mobile' | 'tablet' | 'desktop' }
    }
  | { name: 'qr_customized'; params: { customization_type: string; qr_type: string } }
  | { name: 'logo_uploaded'; params: { file_type: string; qr_type: string } }
  | { name: 'download_format_selected'; params: { format: 'png' | 'svg' | 'pdf'; qr_type: string } }
  | {
      name: 'qr_downloaded'
      params: {
        format: 'png' | 'svg' | 'pdf'
        qr_type: string
        device_category: 'mobile' | 'tablet' | 'desktop'
      }
    }

type EventName = AnalyticsEvent['name']

// Mapeo de eventos a sus parámetros
type EventParams = {
  qr_type_selected: { qr_type: string; device_category: 'mobile' | 'tablet' | 'desktop' }
  qr_generated: { qr_type: string; device_category: 'mobile' | 'tablet' | 'desktop' }
  qr_customized: { customization_type: string; qr_type: string }
  logo_uploaded: { file_type: string; qr_type: string }
  download_format_selected: { format: 'png' | 'svg' | 'pdf'; qr_type: string }
  qr_downloaded: {
    format: 'png' | 'svg' | 'pdf'
    qr_type: string
    device_category: 'mobile' | 'tablet' | 'desktop'
  }
}

// Detectar categoría de dispositivo
function getDeviceCategory(): 'mobile' | 'tablet' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop'
  const width = window.innerWidth
  if (width < 768) return 'mobile'
  if (width < 1280) return 'tablet'
  return 'desktop'
}

/**
 * Rastrea un evento de analítica
 * Si la analítica no está habilitada o el script no cargó, es no-op silencioso
 */
export function track<K extends EventName>(eventName: K, params: EventParams[K]): void {
  // Verificar si la analítica está habilitada en build
  if (!config.analyticsEnabled) {
    return
  }

  // Verificar si el script de analítica está disponible (Plausible)
  if (typeof window === 'undefined' || !window.plausible) {
    return
  }

  // Añadir device_category a todos los eventos
  const enrichedParams = {
    ...params,
    device_category: getDeviceCategory(),
  }

  try {
    window.plausible(eventName, { props: enrichedParams })
  } catch {
    // Silencioso: nunca lanzar errores de analítica
  }
}

// Funciones de conveniencia para cada evento
export const analytics = {
  qrTypeSelected: (qrType: string) =>
    track('qr_type_selected', { qr_type: qrType, device_category: getDeviceCategory() }),
  qrGenerated: (qrType: string) =>
    track('qr_generated', { qr_type: qrType, device_category: getDeviceCategory() }),
  qrCustomized: (customizationType: string, qrType: string) =>
    track('qr_customized', { customization_type: customizationType, qr_type: qrType }),
  logoUploaded: (fileType: string, qrType: string) =>
    track('logo_uploaded', { file_type: fileType, qr_type: qrType }),
  downloadFormatSelected: (format: 'png' | 'svg' | 'pdf', qrType: string) =>
    track('download_format_selected', { format, qr_type: qrType }),
  qrDownloaded: (format: 'png' | 'svg' | 'pdf', qrType: string) =>
    track('qr_downloaded', { format, qr_type: qrType, device_category: getDeviceCategory() }),
}
