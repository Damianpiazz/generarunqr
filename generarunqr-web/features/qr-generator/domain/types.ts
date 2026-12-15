/**
 * GenerarUnQR - QR Domain Types
 * TypeScript puro: sin React, sin DOM, sin Next, sin librería de render
 */

export type QrType =
  | 'url'
  | 'wifi'
  | 'whatsapp'
  | 'phone'
  | 'text'
  | 'email'
  | 'vcard'

/** Contenido listo para codificar. `payload` es texto opaco: nunca HTML. */
export type QrContent = {
  readonly type: QrType
  readonly payload: string
}

export type ErrorCorrectionLevel = 'M' | 'H'

export type HexColor = `#${string}` // validado en runtime con /^#[0-9a-fA-F]{6}$/

export type ModulePattern = 'square' | 'rounded' | 'dots' | 'smooth'
export type CornerStyle = 'square' | 'rounded' | 'circle'
export type MarginModules = 4 | 5 | 6 | 7 | 8 | 9 | 10

export type LogoKind = 'png' | 'jpeg' | 'webp'

export type LogoAsset = {
  readonly kind: LogoKind
  readonly width: number // ≤ 1024
  readonly height: number // ≤ 1024
  readonly bytes: number // ≤ 1 MB (1 048 576 bytes)
  readonly dataUrl: string // image/png recodificado en canvas; solo en memoria
}

export type QrStyle = {
  foreground: HexColor
  background: HexColor
  pattern: ModulePattern
  corner: CornerStyle
  marginModules: MarginModules
  logo: LogoAsset | null
  /** Identifica el preset aplicado; null si los colores son manuales. */
  presetId: PresetId | null
}

export type PresetId = 'classic' | 'inverted-safe' | 'brand-blue' | 'brand-green' | 'warm' | 'mono'

/** Entradas por tipo (unión discriminada) */
export type UrlInput = {
  type: 'url'
  url: string // normalizada: se conserva http/https o se antepone https://
}

export type WifiSecurity = 'WPA' | 'WEP' | 'OPEN'

export type WifiInput = {
  type: 'wifi'
  ssid: string // 1–32 bytes
  security: WifiSecurity
  password: string // obligatoria en WPA/WEP; vacía en OPEN
  hidden: boolean
}

export type WhatsappInput = {
  type: 'whatsapp'
  phone: string // 7–15 dígitos, sin + ni separadores tras normalizar
  message: string // '' si no se informa
}

export type PhoneInput = {
  type: 'phone'
  phone: string // 7–15 dígitos
}

export type TextInput = {
  type: 'text'
  text: string // 1–1000 caracteres, no solo espacios
}

export type EmailInput = {
  type: 'email'
  to: string // ≤ 254 caracteres
  subject: string // '' o ≤ 100
  body: string // '' o ≤ 500
}

export type VcardInput = {
  type: 'vcard'
  firstName: string // obligatorio, 1–100
  lastName: string
  phone: string
  email: string
  organization: string
  jobTitle: string
  website: string
  address: string // cada campo libre ≤ 200
}

export type QrInput =
  | UrlInput
  | WifiInput
  | WhatsappInput
  | PhoneInput
  | TextInput
  | EmailInput
  | VcardInput

/** Métricas del QR para cálculo de margen y capacidad */
export type QrMetrics = {
  readonly moduleCount: number
  readonly version: number // 1..40
  readonly marginPx: number // zona de silencio ya convertida desde módulos
}

/** Opciones de renderizado */
export type QrRenderOptions = {
  readonly content: QrContent
  readonly style: QrStyle
  readonly errorCorrection: ErrorCorrectionLevel
  readonly targetSizePx: number // presentación o exportación
}

/** Interfaz del renderizador (implementada en render/) */
export interface QrRenderer {
  measure(content: QrContent, errorCorrection: ErrorCorrectionLevel): QrMetrics
  renderSvg(options: QrRenderOptions): Promise<string>
  renderPng(options: QrRenderOptions): Promise<Blob>
}

/** Estados de la vista previa */
export type FieldError = { field: string; code: string; message: string }

export type DomainError =
  | { code: 'CAPACITY_EXCEEDED'; message: string }
  | { code: 'PAYLOAD_NOT_ENCODABLE'; message: string }
  | { code: 'LOGO_INVALID'; message: string }
  | { code: 'LOGO_TOO_LARGE'; message: string }
  | { code: 'EXPORT_FAILED'; message: string }
  | { code: 'RENDER_FAILED'; message: string }

export type PreviewState =
  | { status: 'idle' }
  | { status: 'incomplete'; missing: string[] }
  | { status: 'invalid'; errors: FieldError[] }
  | { status: 'stale'; lastValid: QrContent }
  | { status: 'ready'; content: QrContent; svg: string; generatedAt: number }
  | { status: 'error'; error: DomainError }

/** Formatos de exportación */
export type ExportFormat = 'png' | 'svg' | 'pdf'

export type PngSizePx = 256 | 512 | 1024 | 2048 | 4096
/** Ancho total del símbolo incluida la zona de silencio; se dibuja cuadrado y centrado en A4. */
export type PdfSizeMm = 20 | 40 | 60 | 100 | 150

export type ExportRequest =
  | { format: 'png'; sizePx: PngSizePx; content: QrContent; style: QrStyle }
  | { format: 'svg'; content: QrContent; style: QrStyle }
  | { format: 'pdf'; sizeMm: PdfSizeMm; content: QrContent; style: QrStyle }

export type ExportResult = {
  readonly blob: Blob
  readonly filename: string // generarunqr-<tipo>-<aaaammdd-hhmm>.<ext>
  readonly format: ExportFormat
}

/** Regla derivada: ECC H con logotipo, M sin logotipo */
export const errorCorrectionFor = (style: QrStyle): ErrorCorrectionLevel =>
  style.logo ? 'H' : 'M'

/** Valores por defecto del estilo */
export const defaultQrStyle: QrStyle = {
  foreground: '#0a0a0a',
  background: '#ffffff',
  pattern: 'square',
  corner: 'square',
  marginModules: 4,
  logo: null,
  presetId: 'classic',
}