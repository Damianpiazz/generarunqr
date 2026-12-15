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

const ALLOWED_SCHEMES = ['http:', 'https:']
const BLOCKED_SCHEMES = [
  'javascript:',
  'data:',
  'file:',
  'ftp:',
  'mailto:',
  'tel:',
]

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
  // 1. Recortar espacios exteriores
  const trimmed = raw.trim()

  // 2. Si empieza por http:// o https:// (sin distinguir mayúsculas), conservarla
  const lower = trimmed.toLowerCase()
  if (lower.startsWith('http://') || lower.startsWith('https://')) {
    return trimmed
  }

  // 3. Rechazar esquemas no admitidos (con ://)
  const schemeMatch = trimmed.match(/^([a-z][a-z0-9+.-]*):\/\//i)
  if (schemeMatch) {
    const scheme = schemeMatch[1].toLowerCase()
    if (BLOCKED_SCHEMES.includes(`${scheme}:`)) {
      throw new Error(`Esquema no admitido: ${scheme}`)
    }
    // Cualquier otro esquema con autoridad (://) se rechaza
    throw new Error(`Esquema no admitido: ${scheme}`)
  }

  // 4. Rechazar esquemas bloqueados sin :// (javascript:, data:, mailto:, tel:)
  const simpleSchemeMatch = trimmed.match(/^([a-z][a-z0-9+.-]*):/i)
  if (simpleSchemeMatch) {
    const scheme = simpleSchemeMatch[1].toLowerCase()
    if (BLOCKED_SCHEMES.includes(`${scheme}:`)) {
      throw new Error(`Esquema no admitido: ${scheme}`)
    }
  }

  // 5. En cualquier otro caso, anteponer https:// y volver a validar
  const withScheme = `https://${trimmed}`

  // 6. Validar la URL resultante y su longitud (≤ 2048)
  if (withScheme.length > 2048) {
    throw new Error('La URL excede el máximo de 2048 caracteres')
  }

  if (!URL_REGEX.test(withScheme)) {
    throw new Error('URL inválida')
  }

  return withScheme
}

/**
 * Valida si una URL ya normalizada es válida
 */
export function isValidUrl(url: string): boolean {
  if (url.length > 2048) return false
  return URL_REGEX.test(url)
}