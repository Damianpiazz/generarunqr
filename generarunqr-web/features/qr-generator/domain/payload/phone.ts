/**
 * GenerarUnQR - Constructor de payload Teléfono
 * Formato: tel:+<dígitos> o tel:<dígitos>
 * - Número: 7-15 dígitos, sin espacios, guiones ni paréntesis
 * - Se preserva el `+` explícito que el usuario tipeó. Sin `+` explícito,
 *   no se agrega `tel:+` (no hay heurística por dígito inicial).
 * - Regla PRD FR-007: `tel:+<dígitos>` cuando el número incluye prefijo
 *   internacional (`+`), `tel:<dígitos>` en caso contrario.
 */

import type { QrContent, PhoneInput } from '../types'
import { domainError } from '@/lib/errors'

export function buildPhonePayload(input: PhoneInput): QrContent {
  const { phone } = input

  // Eliminar espacios, guiones y paréntesis (se conserva el `+` si lo hay)
  const stripped = phone.replace(/[\s\-()]/g, '')

  // Validar: 7-15 dígitos (ignorando el `+` inicial si lo hay)
  const digits = stripped.replace(/^\+/, '')
  if (!/^\d{7,15}$/.test(digits)) {
    throw domainError('FIELD_INVALID_FORMAT', 'El número debe tener entre 7 y 15 dígitos')
  }

  // Preservar `+` solo si el usuario lo tipeó explícitamente
  const hasExplicitPlus = phone.trimStart().startsWith('+')
  const payload = hasExplicitPlus ? `tel:+${digits}` : `tel:${digits}`

  return {
    type: 'phone',
    payload,
  }
}
