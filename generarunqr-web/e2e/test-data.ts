import path from 'node:path'

/**
 * Datos de prueba realistas y determinísticos. La app no persiste nada
 * (todo ocurre en el navegador), por lo que no hay estado compartido que
 * aislar: cada test parte de una página nueva.
 */
export const testData = {
  url: 'https://generarunqr.com/mi-negocio',
  urlRecovery: 'https://ejemplo.com/ok',
  wifi: { ssid: 'MiWiFi_Casa', password: 'clave-segura-123' },
  whatsapp: { phone: '+5491112345678', message: 'Hola, vi tu código QR' },
  phone: '+5491112345678',
  text: 'Hola mundo desde GenerarUnQR',
  email: { to: 'hola@ejemplo.com', subject: 'Consulta', body: 'Hola, te escribo por el QR.' },
  vcard: {
    firstName: 'Juan',
    lastName: 'García',
    phone: '+34600123456',
    email: 'juan@ejemplo.com',
    organization: 'Mi Empresa',
    jobTitle: 'Director',
    website: 'https://ejemplo.com',
    address: 'Calle Mayor 123, Madrid',
  },
} as const

/**
 * Imágenes fixture para el flujo de subida de logotipos.
 * Generadas una vez con sharp (vía node_modules de generarunqr-api) y
 * versionadas en e2e/test-data/assets/. Reglas validadas por la app
 * (domain/logotype.ts): PNG/JPEG/WebP, ≤1 MB, ≤1024×1024 px, firma de bytes.
 */
const assetsDir = path.join(__dirname, 'test-data', 'assets')

export const logoAssets = {
  validPng: path.join(assetsDir, 'logo-valid.png'),
  validJpg: path.join(assetsDir, 'logo-valid.jpg'),
  validWebp: path.join(assetsDir, 'logo-valid.webp'),
  /** 900×900 ruido PNG sin comprimir: supera 1 MB → FILE_TOO_LARGE. */
  oversizedPng: path.join(assetsDir, 'logo-oversized.png'),
  /** 1200×1200 gradiente <1 MB: excede 1024 px → DIMENSIONS_TOO_LARGE. */
  largeDimensionsPng: path.join(assetsDir, 'logo-large-dimensions.png'),
  /** Texto con extensión .png: firma inválida → INVALID_SIGNATURE. */
  fakeSignaturePng: path.join(assetsDir, 'logo-fake-signature.png'),
  /** GIF 1×1 real: tipo no admitido → INVALID_TYPE. */
  gif: path.join(assetsDir, 'logo-animation.gif'),
} as const

/**
 * Mensajes de error de dominio esperados en la UI (detalle del error de
 * logotipo; domain/logotype.ts). El título lo traduce getLogoErrorMessage.
 */
export const logoErrorMessages = {
  invalidType: 'Tipo de archivo no admitido. Use PNG, JPEG o WebP.',
  invalidSignature: 'El archivo no tiene una firma válida para su tipo.',
  fileTooLarge: /El archivo supera el límite de 1 MB/,
  dimensionsTooLarge: /La imagen supera el máximo de 1024×1024 px/,
} as const

/** Payloads de XSS para pruebas de seguridad: deben tratarse como datos. */
export const xssPayloads = [
  '<script>window.__xssExecuted = true</script>',
  '<img src=x onerror="window.__xssExecuted = true">',
  '"><svg/onload=window.__xssExecuted=true>',
] as const
