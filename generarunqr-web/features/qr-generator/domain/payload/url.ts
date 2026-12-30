/**
 * GenerarUnQR - Constructor de payload URL
 * Implementa la normalización aprobada (D-04):
 * - Conserva http:// y https:// tal como se introducen
 * - Si falta esquema, antepone https://
 * - Valida la URL resultante
 * - No modifica ruta, parámetros ni fragmento
 * - Rechaza javascript:, data:, file:, ftp:, mailto:, tel: y esquemas no web
 * - Máximo 2048 caracteres
 */

import type { QrContent, UrlInput } from '../types'
import { domainError } from '@/lib/errors'

const ALLOWED_SCHEMES = ['http:', 'https:']

const URL_REGEX =
  /^(?:(?:https?):\/\/)(?:\S+(?::\S*)?@)?(?:(?:[1-9]\d?|1\d\d|2[01]\d|22[0-3])(?:\.(?:1?\d{1,2}|2[0-4]\d|25[0-5])){2}(?:\.(?:[0-9]\d?|1\d\d|2[0-4]\d|25[0-5]))|(?:(?:[a-z\u00a1-\uffff0-9]-*)*[a-z\u00a1-\uffff0-9]+)(?:\.(?:[a-z\u00a1-\uffff0-9]-*)*[a-z\u00a1-\uffff0-9]+)*(?:\.(?:[a-z\u00a1-\uffff]{2,})))(?::\d{2,5})?(?:\/\S*)?$/i

export function buildUrlPayload(input: UrlInput): QrContent {
  const normalized = normalizeUrl(input.url)
  return {
    type: 'url',
    payload: normalized,
  }
}

export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim()

  // 1. Rechazar esquemas no web, tanto explícitos como implícitos
  const schemeMatch = trimmed.match(/^([a-z][a-z0-9+.-]*):/i)
  if (schemeMatch) {
    const scheme = schemeMatch[1].toLowerCase()
    if (!ALLOWED_SCHEMES.includes(`${scheme}:`)) {
      throw domainError('FIELD_INVALID_FORMAT', `Esquema no admitido: ${scheme}`)
    }
  }

  // 2. Conservar http(s):// explícito; anteponer https:// si falta
  const lower = trimmed.toLowerCase()
  const normalized =
    lower.startsWith('http://') || lower.startsWith('https://') ? trimmed : `https://${trimmed}`

  // 3. Validar longitud y formato de la URL resultante (aplica también a http(s):// explícito)
  if (normalized.length > 2048) {
    throw domainError('FIELD_TOO_LONG', 'La URL excede el máximo de 2048 caracteres')
  }

  if (!URL_REGEX.test(normalized)) {
    throw domainError('FIELD_INVALID_FORMAT', 'URL inválida')
  }

  return normalized
}

/**
 * Valida si una URL ya normalizada es válida
 */
export function isValidUrl(url: string): boolean {
  if (url.length > 2048) return false
  return URL_REGEX.test(url)
}
