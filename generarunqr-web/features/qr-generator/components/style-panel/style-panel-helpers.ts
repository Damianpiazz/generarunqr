export function getLogoErrorMessage(code: string): string {
  if (code === 'INVALID_TYPE') return 'Formato no compatible'
  if (code === 'FILE_TOO_LARGE') return 'Archivo demasiado grande'
  if (code === 'INVALID_SIGNATURE') return 'Firma inválida'
  if (code === 'DIMENSIONS_TOO_LARGE') return 'Dimensiones excesivas'
  if (code === 'DECODE_FAILED') return 'No se pudo decodificar'
  return 'Error al subir el logotipo'
}

export function isValidHexColor(value: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(value)
}
