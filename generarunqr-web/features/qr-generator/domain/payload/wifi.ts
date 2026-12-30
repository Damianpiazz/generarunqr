/**
 * GenerarUnQR - Constructor de payload WiFi
 * Implementa el mapeo de seguridad aprobado (D-03):
 * - WPA/WPA2/WPA3 → identificador `WPA`
 * - WEP → identificador `WEP` (compatibilidad heredada)
 * - OPEN → identificador `nopass` sin contraseña
 * - Formato: WIFI:T:<WPA|WEP|nopass>;S:<ssid>;P:<password>;H:<true|false>;;
 * - Escape de `\`, `;`, `,`, `:` y `"` en SSID y contraseña
 * - SSID 1–32 bytes
 * - Contraseña obligatoria en WPA (8-63) y WEP (no vacía, ≤63)
 * - En OPEN no se pide ni se emite P:
 */

import type { QrContent, WifiInput, WifiSecurity } from '../types'
import { domainError } from '@/lib/errors'

function escapeWifiValue(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/:/g, '\\:')
    .replace(/"/g, '\\"')
}

function getSecurityIdentifier(security: WifiSecurity): string {
  switch (security) {
    case 'WPA':
      return 'WPA' // Cubre WPA, WPA2, WPA3
    case 'WEP':
      return 'WEP'
    case 'OPEN':
      return 'nopass'
  }
}

export function buildWifiPayload(input: WifiInput): QrContent {
  const { ssid, security, password, hidden } = input

  // Validar SSID (1-32 bytes)
  const ssidBytes = new TextEncoder().encode(ssid)
  if (ssidBytes.length < 1 || ssidBytes.length > 32) {
    throw domainError('FIELD_INVALID_FORMAT', 'El SSID debe tener entre 1 y 32 bytes')
  }

  // Validar contraseña según seguridad
  if (security === 'WPA') {
    if (!password || password.length < 8 || password.length > 63) {
      throw domainError(
        'FIELD_INVALID_FORMAT',
        'La contraseña WPA debe tener entre 8 y 63 caracteres',
      )
    }
  } else if (security === 'WEP') {
    if (!password || password.length > 63) {
      throw domainError(
        'FIELD_INVALID_FORMAT',
        'La contraseña WEP no puede estar vacía y debe tener máximo 63 caracteres',
      )
    }
  } else if (security === 'OPEN') {
    // En OPEN no se valida ni se usa la contraseña
  }

  const escapedSsid = escapeWifiValue(ssid)
  const securityId = getSecurityIdentifier(security)
  const hiddenStr = hidden ? 'true' : 'false'

  let payload = `WIFI:T:${securityId};S:${escapedSsid}`

  if (security !== 'OPEN') {
    const escapedPassword = escapeWifiValue(password)
    payload += `;P:${escapedPassword}`
  }

  payload += `;H:${hiddenStr};;`

  return {
    type: 'wifi',
    payload,
  }
}

/**
 * Obtiene los requisitos de contraseña para un tipo de seguridad
 */
export function getPasswordRequirements(security: WifiSecurity): {
  required: boolean
  minLength: number
  maxLength: number
} {
  switch (security) {
    case 'WPA':
      return { required: true, minLength: 8, maxLength: 63 }
    case 'WEP':
      return { required: true, minLength: 1, maxLength: 63 }
    case 'OPEN':
      return { required: false, minLength: 0, maxLength: 0 }
  }
}
