/**
 * GenerarUnQR - Constructor de payload Teléfono
 * Formato: tel:+<dígitos> o tel:<dígitos>
 * - Número: 7-15 dígitos, sin espacios, guiones ni paréntesis
 * - Se recomienda incluir prefijo internacional
 */

import type { QrContent, PhoneInput } from '../types'
import { domainError } from '@/lib/errors'

function normalizePhone(phone: string): string {
  // Eliminar espacios, guiones, paréntesis y prefijo +
  return phone.replace(/[\s\-()+]/g, '')
}

export function buildPhonePayload(input: PhoneInput): QrContent {
  const { phone } = input

  const normalizedPhone = normalizePhone(phone)

  // Validar: 7-15 dígitos
  if (!/^\d{7,15}$/.test(normalizedPhone)) {
    throw domainError('FIELD_INVALID_FORMAT', 'El número debe tener entre 7 y 15 dígitos')
  }

  // Si empieza con un código de país conocido (empieza con dígito no cero típico), usar +
  // Heurística simple: si el número parece tener código de país (no empieza con 0 en muchos países)
  // Usamos + si el número no parece ser local (no empieza con 0)
  const hasInternationalPrefix = !normalizedPhone.startsWith('0')

  const payload = hasInternationalPrefix ? `tel:+${normalizedPhone}` : `tel:${normalizedPhone}`

  return {
    type: 'phone',
    payload,
  }
}
