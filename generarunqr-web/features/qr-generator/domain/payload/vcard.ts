/**
 * GenerarUnQR - Constructor de payload vCard 3.0
 * Implementa el mapeo aprobado (D-02):
 * - vCard 3.0 con BEGIN:VCARD / VERSION:3.0 / END:VCARD
 * - N y FN obligatorios (derivados de nombre y apellido)
 * - UTF-8
 * - Escape RFC 2426 de `\`, `;`, `,` y saltos de línea
 * - Campos opcionales vacíos se omiten
 * - Plegado de líneas ≤ 75 octetos
 * - Una tarjeta por QR
 */

import type { QrContent, VcardInput } from '../types'
import { domainError } from '@/lib/errors'

function escapeVCardValue(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '')
}

function foldLine(line: string, maxLength = 75): string {
  if (line.length <= maxLength) {
    return line
  }

  const lines: string[] = []
  let remaining = line

  while (remaining.length > maxLength) {
    lines.push(remaining.slice(0, maxLength))
    remaining = ` ${remaining.slice(maxLength)}`
  }

  if (remaining.length > 0) {
    lines.push(remaining)
  }

  return lines.join('\r\n')
}

function buildVCardLine(name: string, value: string): string {
  const escaped = escapeVCardValue(value)
  const line = `${name}:${escaped}`
  return foldLine(line)
}

export function buildVcardPayload(input: VcardInput): QrContent {
  const { firstName, lastName, phone, email, organization, jobTitle, website, address } = input

  // Validar nombre obligatorio
  if (!firstName || !firstName.trim()) {
    throw domainError('FIELD_REQUIRED', 'El nombre es obligatorio')
  }

  if (firstName.length > 100) {
    throw domainError('FIELD_TOO_LONG', 'El nombre no puede exceder 100 caracteres')
  }

  if (lastName.length > 100) {
    throw domainError('FIELD_TOO_LONG', 'El apellido no puede exceder 100 caracteres')
  }

  // Validar campos opcionales si se informan
  const optionalFields = { phone, email, organization, jobTitle, website, address }
  for (const [key, value] of Object.entries(optionalFields)) {
    if (value && value.length > 200) {
      throw domainError('FIELD_TOO_LONG', `El campo ${key} no puede exceder 200 caracteres`)
    }
  }

  // Validar email si se informa
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    throw domainError('FIELD_INVALID_FORMAT', 'El email no tiene un formato válido')
  }

  // Validar teléfono si se informa
  if (phone && !/^[\d\s\-()+]{7,20}$/.test(phone)) {
    throw domainError('FIELD_INVALID_FORMAT', 'El teléfono no tiene un formato válido')
  }

  // Validar website si se informa
  if (website && !/^https?:\/\/.+/.test(website)) {
    throw domainError(
      'FIELD_INVALID_FORMAT',
      'El sitio web debe ser una URL válida con http:// o https://',
    )
  }

  const lines: string[] = ['BEGIN:VCARD', 'VERSION:3.0']

  // N: Apellido;Nombre;;;
  const nValue = `${escapeVCardValue(lastName)};${escapeVCardValue(firstName)};;;`
  lines.push(`N:${nValue}`)

  // FN: Nombre Apellido
  const fnValue = `${escapeVCardValue(firstName)} ${escapeVCardValue(lastName)}`.trim()
  lines.push(`FN:${fnValue}`)

  // Campos opcionales (solo si tienen valor)
  if (organization) {
    lines.push(buildVCardLine('ORG', organization))
  }

  if (jobTitle) {
    lines.push(buildVCardLine('TITLE', jobTitle))
  }

  if (phone) {
    // Formato: TEL;TYPE=CELL:<teléfono>
    lines.push(`TEL;TYPE=CELL:${escapeVCardValue(phone)}`)
  }

  if (email) {
    lines.push(buildVCardLine('EMAIL', email))
  }

  if (website) {
    lines.push(buildVCardLine('URL', website))
  }

  if (address) {
    // ADR:;;dirección;;;;
    lines.push(`ADR:;;${escapeVCardValue(address)};;;;`)
  }

  lines.push('END:VCARD')

  // Unir con CRLF según RFC 2426
  const payload = lines.join('\r\n') + '\r\n'

  return {
    type: 'vcard',
    payload,
  }
}
