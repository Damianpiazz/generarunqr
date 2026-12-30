/**
 * GenerarUnQR - Constructor de payload Email
 * Formato: mailto:<destinatario>?subject=<asunto>&body=<cuerpo>
 * - Destinatario: formato razonable email, ≤ 254 caracteres
 * - Asunto: opcional, ≤ 100 caracteres
 * - Cuerpo: opcional, ≤ 500 caracteres
 * - Parámetros con percent-encoding
 * - Parámetros vacíos se omiten
 */

import type { QrContent, EmailInput } from '../types'
import { domainError } from '@/lib/errors'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function percentEncode(str: string): string {
  return encodeURIComponent(str)
    .replace(/!/g, '%21')
    .replace(/'/g, '%27')
    .replace(/\(/g, '%28')
    .replace(/\)/g, '%29')
    .replace(/\*/g, '%2A')
    .replace(/~/g, '%7E')
}

export function buildEmailPayload(input: EmailInput): QrContent {
  const { to, subject, body } = input

  // Validar destinatario
  if (!to || !EMAIL_REGEX.test(to)) {
    throw domainError('FIELD_INVALID_FORMAT', 'Introduce un email válido')
  }

  if (to.length > 254) {
    throw domainError('FIELD_TOO_LONG', 'El email no puede exceder 254 caracteres')
  }

  // Validar asunto
  if (subject.length > 100) {
    throw domainError('FIELD_TOO_LONG', 'El asunto no puede exceder 100 caracteres')
  }

  // Validar cuerpo
  if (body.length > 500) {
    throw domainError('FIELD_TOO_LONG', 'El cuerpo no puede exceder 500 caracteres')
  }

  let payload = `mailto:${to}`
  const params: string[] = []

  if (subject) {
    params.push(`subject=${percentEncode(subject)}`)
  }

  if (body) {
    params.push(`body=${percentEncode(body)}`)
  }

  if (params.length > 0) {
    payload += `?${params.join('&')}`
  }

  return {
    type: 'email',
    payload,
  }
}
