/**
 * GenerarUnQR - Constructor de payload WhatsApp
 * Formato: https://wa.me/<dígitos>?text=<mensaje codificado>
 * - Número: 7-15 dígitos, sin + ni separadores
 * - Mensaje: opcional, ≤ 500 caracteres, percent-encoding
 */

import type { QrContent, WhatsappInput } from '../types'
import { domainError } from '@/lib/errors'

function normalizePhone(phone: string): string {
  // Eliminar espacios, guiones, paréntesis y prefijo +
  return phone.replace(/[\s\-()+]/g, '')
}

function percentEncode(str: string): string {
  return encodeURIComponent(str)
    .replace(/!/g, '%21')
    .replace(/'/g, '%27')
    .replace(/\(/g, '%28')
    .replace(/\)/g, '%29')
    .replace(/\*/g, '%2A')
    .replace(/~/g, '%7E')
}

export function buildWhatsappPayload(input: WhatsappInput): QrContent {
  const { phone, message } = input

  const normalizedPhone = normalizePhone(phone)

  // Validar: 7-15 dígitos
  if (!/^\d{7,15}$/.test(normalizedPhone)) {
    throw domainError('FIELD_INVALID_FORMAT', 'El número debe tener entre 7 y 15 dígitos')
  }

  // Validar mensaje: ≤ 500 caracteres
  if (message.length > 500) {
    throw domainError('FIELD_TOO_LONG', 'El mensaje no puede exceder 500 caracteres')
  }

  let payload = `https://wa.me/${normalizedPhone}`

  if (message) {
    payload += `?text=${percentEncode(message)}`
  }

  return {
    type: 'whatsapp',
    payload,
  }
}
