/**
 * GenerarUnQR - Validación y procesamiento de logotipos
 * Reglas (ADR-008, PRD 3.4, FR-019):
 * - Acepta PNG, JPEG, WebP
 * - ≤ 1 MB (1 048 576 bytes)
 * - ≤ 1024 × 1024 px
 * - Rechaza SVG (riesgo de scripts) y GIF (animación)
 * - Valida firma de bytes (magic numbers)
 * - Recodifica en canvas a PNG data: URI
 * - Área ≤ 20 % del QR
 * - Fuerza ECC H
 */

import type { LogoAsset, LogoKind } from './types'

// Magic numbers para validación de firma de bytes
const MAGIC_NUMBERS: Record<LogoKind, number[][]> = {
  png: [[0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]],
  jpeg: [[0xff, 0xd8, 0xff]],
  webp: [[0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50]],
}

const MAX_FILE_SIZE = 1_048_576 // 1 MB
const MAX_DIMENSION = 1024
const MAX_AREA_RATIO = 0.2 // 20%

export type LogoValidationResult =
  | { valid: true; asset: LogoAsset }
  | { valid: false; error: LogoValidationError }

export type LogoValidationError =
  | { code: 'INVALID_TYPE'; message: string }
  | { code: 'INVALID_SIGNATURE'; message: string }
  | { code: 'FILE_TOO_LARGE'; message: string }
  | { code: 'DIMENSIONS_TOO_LARGE'; message: string }
  | { code: 'DECODE_FAILED'; message: string }
  | { code: 'AREA_TOO_LARGE'; message: string; qrModuleCount: number; logoArea: number }

/**
 * Valida el tipo MIME declarado
 */
function validateMimeType(file: File): LogoKind | null {
  const allowedTypes = ['image/png', 'image/jpeg', 'image/webp']
  if (!allowedTypes.includes(file.type)) {
    return null
  }

  switch (file.type) {
    case 'image/png':
      return 'png'
    case 'image/jpeg':
      return 'jpeg'
    case 'image/webp':
      return 'webp'
    default:
      return null
  }
}

/**
 * Valida la firma de bytes (magic numbers)
 */
async function validateSignature(file: File, kind: LogoKind): Promise<boolean> {
  const magicNumbers = MAGIC_NUMBERS[kind]
  const buffer = await file.slice(0, Math.max(...magicNumbers.map((m) => m.length))).arrayBuffer()
  const bytes = new Uint8Array(buffer)

  for (const magic of magicNumbers) {
    let matches = true
    for (let i = 0; i < magic.length; i++) {
      if (bytes[i] !== magic[i]) {
        matches = false
        break
      }
    }
    if (matches) return true
  }

  return false
}

/**
 * Decodifica la imagen y obtiene sus dimensiones
 */
function decodeImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('No se pudo decodificar la imagen'))
    }
    img.src = url
  })
}

/**
 * Recodifica la imagen en canvas a PNG data: URI
 * Neutraliza metadatos y contenido inesperado
 */
function recodeToPng(image: HTMLImageElement): string {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  canvas.width = image.width
  canvas.height = image.height

  // Fondo blanco por defecto para transparencias
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(image, 0, 0)

  return canvas.toDataURL('image/png')
}

/**
 * Valida y procesa un archivo de logotipo
 */
export async function validateAndProcessLogo(
  file: File,
  qrModuleCount: number
): Promise<LogoValidationResult> {
  // 1. Validar tipo MIME declarado
  const kind = validateMimeType(file)
  if (!kind) {
    return {
      valid: false,
      error: {
        code: 'INVALID_TYPE',
        message: 'Tipo de archivo no admitido. Use PNG, JPEG o WebP.',
      },
    }
  }

  // 2. Validar peso
  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: {
        code: 'FILE_TOO_LARGE',
        message: `El archivo supera el límite de 1 MB (${(file.size / 1024 / 1024).toFixed(1)} MB)`,
      },
    }
  }

  // 3. Validar firma de bytes
  const validSignature = await validateSignature(file, kind)
  if (!validSignature) {
    return {
      valid: false,
      error: {
        code: 'INVALID_SIGNATURE',
        message: 'El archivo no tiene una firma válida para su tipo.',
      },
    }
  }

  // 4. Decodificar y validar dimensiones
  let image: HTMLImageElement
  try {
    image = await decodeImage(file)
  } catch {
    return {
      valid: false,
      error: {
        code: 'DECODE_FAILED',
        message: 'No se pudo decodificar la imagen. Verifique que no esté corrupta.',
      },
    }
  }

  if (image.width > MAX_DIMENSION || image.height > MAX_DIMENSION) {
    return {
      valid: false,
      error: {
        code: 'DIMENSIONS_TOO_LARGE',
        message: `La imagen supera el máximo de ${MAX_DIMENSION}×${MAX_DIMENSION} px (${image.width}×${image.height})`,
      },
    }
  }

  // 5. Recodificar a PNG en canvas
  const dataUrl = recodeToPng(image)

  // 6. Validar área (≤ 20% del QR)
  const qrArea = qrModuleCount * qrModuleCount
  const logoArea = image.width * image.height
  const areaRatio = logoArea / qrArea

  if (areaRatio > MAX_AREA_RATIO) {
    return {
      valid: false,
      error: {
        code: 'AREA_TOO_LARGE',
        message: `El logotipo ocupa el ${(areaRatio * 100).toFixed(0)}% del QR (máximo 20%)`,
        qrModuleCount,
        logoArea,
      },
    }
  }

  // Éxito: retornar asset procesado
  return {
    valid: true,
    asset: {
      kind,
      width: image.width,
      height: image.height,
      bytes: file.size,
      dataUrl,
    },
  }
}

/**
 * Calcula el tamaño máximo recomendado del logotipo para un QR dado
 */
export function getMaxLogoSize(qrModuleCount: number): { width: number; height: number } {
  const qrArea = qrModuleCount * qrModuleCount
  const maxLogoArea = qrArea * MAX_AREA_RATIO
  const maxSide = Math.floor(Math.sqrt(maxLogoArea))
  return { width: maxSide, height: maxSide }
}