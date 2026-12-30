/**
 * GenerarUnQR - Tests para validación y procesamiento de logotipos
 */

import { describe, it, expect } from 'vitest'
import { getMaxLogoSize, hasValidSignature } from './logotype'

describe('Logo Validation - getMaxLogoSize', () => {
  describe('getMaxLogoSize', () => {
    it('should calculate max logo size for given QR module count', () => {
      // QR 25 módulos = 625 área, 20% = 125, sqrt = 11
      const size = getMaxLogoSize(25)
      expect(size.width).toBe(11)
      expect(size.height).toBe(11)
    })

    it('should increase with larger QR', () => {
      const size25 = getMaxLogoSize(25)
      const size57 = getMaxLogoSize(57)
      expect(size57.width).toBeGreaterThan(size25.width)
    })

    it('should handle maximum QR size (v40 = 177 módulos)', () => {
      const size = getMaxLogoSize(177)
      // 177^2 = 31329, 20% = 6265, sqrt ≈ 79
      expect(size.width).toBe(79)
      expect(size.height).toBe(79)
    })
  })
})

describe('Logo signature validation - hasValidSignature', () => {
  const webpHeader = (sizeBytes: number[]): Uint8Array =>
    Uint8Array.from([
      0x52,
      0x49,
      0x46,
      0x46, // "RIFF"
      ...sizeBytes, // chunk size LE (variable según el archivo)
      0x57,
      0x45,
      0x42,
      0x50, // "WEBP"
      0x00,
      0x00,
      0x00,
      0x00,
    ])

  it('accepts a real WebP header with non-zero chunk size', () => {
    // Regression: el campo RIFF size estaba hardcodeado en 0x00 en la firma,
    // lo que rechazaba TODO .webp real (el size field es LE y variable).
    // Archivo de 84 bytes => size field = 76 = 0x4C 0x00 0x00 0x00 (LE).
    expect(hasValidSignature(webpHeader([0x4c, 0x00, 0x00, 0x00]), 'webp')).toBe(true)
  })

  it('accepts WebP with zeroed size field (legacy behavior preserved)', () => {
    expect(hasValidSignature(webpHeader([0x00, 0x00, 0x00, 0x00]), 'webp')).toBe(true)
  })

  it('rejects a RIFF container without the WEBP tag', () => {
    // "RIFF" + size + "AVI " (contenedor AVI, no WebP)
    const avi = Uint8Array.from([
      0x52, 0x49, 0x46, 0x46, 0x01, 0x00, 0x00, 0x00, 0x41, 0x56, 0x49, 0x20,
    ])
    expect(hasValidSignature(avi, 'webp')).toBe(false)
  })

  it('rejects a text file claiming to be PNG (fake signature)', () => {
    const bytes = new TextEncoder().encode('This is plain text wearing a .png extension.')
    expect(hasValidSignature(bytes, 'png')).toBe(false)
  })

  it('accepts the PNG 8-byte signature and rejects a truncated file', () => {
    const png = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00])
    expect(hasValidSignature(png, 'png')).toBe(true)
    expect(hasValidSignature(png.subarray(0, 4), 'png')).toBe(false)
  })

  it('accepts the JPEG SOI marker and rejects non-JPEG bytes', () => {
    expect(hasValidSignature(Uint8Array.from([0xff, 0xd8, 0xff, 0xe0]), 'jpeg')).toBe(true)
    expect(hasValidSignature(Uint8Array.from([0x89, 0x50, 0x4e, 0x47]), 'jpeg')).toBe(false)
  })
})

/*
 * NOTE: Tests for validateAndProcessLogo require complex DOM mocking
 * (Image constructor, URL.createObjectURL, canvas.toDataURL) that are
 * not fully supported in jsdom. These tests should be run in a real
 * browser environment (e.g., Playwright) as part of E2E testing.
 * La firma de bytes SÍ se testea unitariamente vía hasValidSignature.
 */
