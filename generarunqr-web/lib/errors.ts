/**
 * GenerarUnQR - Unified error taxonomy (Arquitectura §7, §12)
 * TypeScript puro: sin React, sin DOM, sin Next.
 *
 * Todos los errores de dominio, render y export se construyen con
 * domainError(code, message) para que la UI pueda mostrar un mensaje
 * de usuario no técnico en español basado en el código.
 */

export type DomainErrorCode =
  | 'FIELD_REQUIRED'
  | 'FIELD_INVALID_FORMAT'
  | 'FIELD_TOO_LONG'
  | 'CAPACITY_EXCEEDED'
  | 'PAYLOAD_NOT_ENCODABLE'
  | 'LOGO_INVALID'
  | 'LOGO_TOO_LARGE'
  | 'RENDER_FAILED'
  | 'EXPORT_FAILED'
  | 'THIRD_PARTY_FAILED'
  | 'UNEXPECTED'

export interface DomainError {
  readonly code: DomainErrorCode
  readonly message: string
}

export function domainError(code: DomainErrorCode, message: string): DomainError {
  return { code, message }
}

/**
 * Mensajes de usuario no técnicos en español, uno por código de error.
 * La UI debería mostrar el mensaje asociado al código, nunca el mensaje
 * interno del desarrollador.
 */
export const ERROR_MESSAGES: Record<DomainErrorCode, string> = {
  FIELD_REQUIRED: 'Este campo es obligatorio.',
  FIELD_INVALID_FORMAT: 'El formato de este campo no es válido.',
  FIELD_TOO_LONG: 'Este campo excede la longitud máxima permitida.',
  CAPACITY_EXCEEDED: 'El contenido es demasiado grande para el código QR.',
  PAYLOAD_NOT_ENCODABLE: 'El contenido no se puede codificar en un código QR.',
  LOGO_INVALID: 'El logotipo no es válido.',
  LOGO_TOO_LARGE: 'El logotipo es demasiado grande.',
  RENDER_FAILED: 'No se pudo generar el código QR.',
  EXPORT_FAILED: 'No se pudo exportar el archivo.',
  THIRD_PARTY_FAILED: 'Un servicio externo no respondió correctamente.',
  UNEXPECTED: 'Ocurrió un error inesperado.',
}
