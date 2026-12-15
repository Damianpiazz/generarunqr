/**
 * GenerarUnQR - Dominio QR (API pública del feature)
 * TypeScript puro: sin React, sin DOM, sin Next, sin librería de render
 */

// Tipos fundamentales
export type {
  QrType,
  QrContent,
  ErrorCorrectionLevel,
  HexColor,
  ModulePattern,
  CornerStyle,
  MarginModules,
  LogoKind,
  LogoAsset,
  QrStyle,
  PresetId,
  QrInput,
  UrlInput,
  WifiInput,
  WhatsappInput,
  PhoneInput,
  TextInput,
  EmailInput,
  VcardInput,
  QrMetrics,
  QrRenderOptions,
  QrRenderer,
  FieldError,
  DomainError,
  PreviewState,
  ExportFormat,
  PngSizePx,
  PdfSizeMm,
  ExportRequest,
  ExportResult,
} from './types'

export {
  errorCorrectionFor,
  defaultQrStyle,
} from './types'

// Registro de tipos QR
export {
  qrTypeRegistry,
  qrTypeOrder,
  getQrTypeEntry,
  getAllQrTypes,
  type QrTypeRegistryEntry,
} from './qr-types'

// Constructores de payload
export {
  buildUrlPayload,
  normalizeUrl,
  isValidUrl,
  buildWifiPayload,
  getPasswordRequirements,
  buildWhatsappPayload,
  buildPhonePayload,
  buildTextPayload,
  buildEmailPayload,
  buildVcardPayload,
} from './payload'

// Esquemas de validación
export {
  qrInputSchema,
  type QrFormData,
  schemasByType,
  getSchemaForType,
  urlInputSchema,
  wifiInputSchema,
  whatsappInputSchema,
  phoneInputSchema,
  textInputSchema,
  emailInputSchema,
  vcardInputSchema,
} from './schemas'

// Contraste
export {
  getRelativeLuminance,
  getContrastRatio,
  meetsContrastAA,
  meetsContrastAALarge,
  isForegroundLighter,
  validateContrast,
  formatContrastRatio,
  type ContrastResult,
} from './contrast'

// Capacidad
export {
  measureQrCapacity,
  checkCapacity,
  getMaxCapacityBytes,
  estimateCapacityExceeded,
} from './capacity'

// Nombres de archivo
export { generateFilename } from './filename'

// Estilos y presets
export {
  modulePatterns,
  modulePatternLabels,
  cornerStyles,
  cornerStyleLabels,
  marginOptions,
  colorPresets,
  presetIds,
  getPreset,
  applyPreset,
  removePreset,
  pngSizes,
  pdfSizes,
  defaultPngSize,
  defaultPdfSize,
} from './style'

// Logotipo
export {
  validateAndProcessLogo,
  getMaxLogoSize,
  type LogoValidationResult,
  type LogoValidationError,
} from './logotype'