/**
 * GenerarUnQR - Validación y procesamiento de logotipos
 * Reglas (ADR-008, PRD 3.4, FR-019):
 * - Acepta PNG, JPEG, WebP
 * - ≤ 1 MB (1 048 576 bytes)
 * - ≤ 1024 × 1024 px
 * - Rechaza SVG (riesgo de scripts) y GIF (animación)
 * - Valida firma de bytes (magic numbers)
 * - Recodifica en canvas a PNG data: URI
 * - El área ≤ 20 % del QR se garantiza al renderizar (el renderizador escala el logo)
 * - Fuerza ECC H
 */

import type { LogoAsset, LogoKind } from './types'

// Magic numbers para validación de firma de bytes.
// `null` = byte comodín (acepta cualquier valor en esa posición).
const MAGIC_NUMBERS: Record<LogoKind, (number | null)[][]> = {
  png: [[0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]],
  jpeg: [[0xff, 0xd8, 0xff]],
  // WebP: "RIFF" + tamaño de chunk LE de 4 bytes (variable según el archivo) + "WEBP".
  // El campo de tamaño NO puede fijarse en la firma: hardcodearlo en 0x00
  // rechazaba todo .webp real (defecto corregido; ver test de regresión).
  webp: [[0x52, 0x49, 0x46, 0x46, null, null, null, null, 0x57, 0x45, 0x42, 0x50]],
}

const MAX_FILE_SIZE = 1_048_576 // 1 MB
const MAX_DIMENSION = 1024
const MAX_AREA_RATIO = 0.2 // 20%

export type LogoValidationResult =
  { valid: true; asset: LogoAsset } | { valid: false; error: LogoValidationError }

export type LogoValidationError =
  | { code: 'INVALID_TYPE'; message: string }
  | { code: 'INVALID_SIGNATURE'; message: string }
  | { code: 'FILE_TOO_LARGE'; message: string }
  | { code: 'DIMENSIONS_TOO_LARGE'; message: string }
  | { code: 'DECODE_FAILED'; message: string }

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
 * Valida la firma de bytes (magic numbers) contra bytes crudos.
 * Exportada para tests de regresión de dominio (sin DOM).
 */
export function hasValidSignature(bytes: Uint8Array, kind: LogoKind): boolean {
  const magicNumbers = MAGIC_NUMBERS[kind]

  for (const magic of magicNumbers) {
    if (bytes.length < magic.length) continue
    let matches = true
    for (let i = 0; i < magic.length; i++) {
      const expected = magic[i]
      if (expected !== null && bytes[i] !== expected) {
        matches = false
        break
      }
    }
    if (matches) return true
  }

  return false
}

/**
 * Identifica el tipo por firma de bytes cuando el browser no reporta un MIME
 * mapeado (p. ej. WebKit/Safari puede reportar '' o un tipo desconocido para
 * archivos .webp). La firma de bytes es la validación real de seguridad; el
 * MIME declarado es solo un atajo. No debilita la validación: todo archivo
 * aún requiere una firma PNG/JPEG/WebP válida (SVG y GIF siguen rechazados).
 */
function identifyKindBySignature(bytes: Uint8Array): LogoKind | null {
  if (hasValidSignature(bytes, 'png')) return 'png'
  if (hasValidSignature(bytes, 'jpeg')) return 'jpeg'
  if (hasValidSignature(bytes, 'webp')) return 'webp'
  return null
}

/**
 * Valida la firma de bytes (magic numbers) de un File
 */
async function validateSignature(file: File, kind: LogoKind): Promise<boolean> {
  const magicNumbers = MAGIC_NUMBERS[kind]
  const buffer = await file.slice(0, Math.max(...magicNumbers.map((m) => m.length))).arrayBuffer()
  return hasValidSignature(new Uint8Array(buffer), kind)
}

/**
 * Lee la imagen como data URL para evitar crear object URLs sin liberar
 */
function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
      } else {
        reject(new Error('No se pudo leer la imagen'))
      }
    }
    reader.onerror = () => reject(reader.error ?? new Error('No se pudo leer la imagen'))
    reader.readAsDataURL(file)
  })
}

/**
 * Decodifica la imagen y obtiene sus dimensiones
 */
async function decodeImage(file: File): Promise<HTMLImageElement> {
  const dataUrl = await readFileAsDataUrl(file)
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('No se pudo decodificar la imagen'))
    img.src = dataUrl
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
export async function validateAndProcessLogo(file: File): Promise<LogoValidationResult> {
  // 1. Identificar el tipo: MIME declarado (atajo) o firma de bytes. Algunos
  //    browsers no mapean la extensión .webp a un MIME conocido (WebKit puede
  //    reportar ''); rechazar por MIME solo rompería uploads legítimos, así
  //    que se identifica por firma cuando el MIME no mapea.
  let kind = validateMimeType(file)
  if (!kind) {
    const header = new Uint8Array(await file.slice(0, 12).arrayBuffer())
    kind = identifyKindBySignature(header)
  }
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

  // 5. Recodificar a PNG en canvas (el renderizador lo escala para caber dentro del QR)
  const dataUrl = recodeToPng(image)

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
