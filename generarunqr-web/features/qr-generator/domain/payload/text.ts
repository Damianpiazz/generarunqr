/**
 * GenerarUnQR - Constructor de payload Texto
 * - Texto UTF-8 sin transformar
 * - No vacío ni solo espacios
 * - Máximo 1000 caracteres
 * - Saltos de línea preservados
 */

import type { QrContent, TextInput } from '../types'
import { domainError } from '@/lib/errors'

export function buildTextPayload(input: TextInput): QrContent {
  const { text } = input

  // Validar: no vacío ni solo espacios
  if (!text || !text.trim()) {
    throw domainError('FIELD_REQUIRED', 'El texto no puede estar vacío')
  }

  // Validar: máximo 1000 caracteres
  if (text.length > 1000) {
    throw domainError('FIELD_TOO_LONG', 'El texto no puede exceder 1000 caracteres')
  }

  // El texto se preserva tal cual (incluyendo saltos de línea, acentos, emojis)
  return {
    type: 'text',
    payload: text,
  }
}
