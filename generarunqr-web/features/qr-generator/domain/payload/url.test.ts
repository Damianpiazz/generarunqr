/**
 * GenerarUnQR - Tests para payload URL
 */

import { describe, it, expect } from 'vitest'
import { buildUrlPayload, normalizeUrl, isValidUrl } from './url'

function thrownCode(fn: () => void): string {
  try {
    fn()
    throw new Error('no exception thrown')
  } catch (e) {
    return (e as { code?: string }).code ?? ''
  }
}

describe('URL Payload', () => {
  describe('normalizeUrl', () => {
    it('should preserve http:// URLs', () => {
      expect(normalizeUrl('http://ejemplo.com')).toBe('http://ejemplo.com')
    })

    it('should preserve https:// URLs', () => {
      expect(normalizeUrl('https://ejemplo.com')).toBe('https://ejemplo.com')
    })

    it('should prepend https:// when scheme is missing', () => {
      expect(normalizeUrl('www.ejemplo.com')).toBe('https://www.ejemplo.com')
      expect(normalizeUrl('ejemplo.com/contacto')).toBe('https://ejemplo.com/contacto')
    })

    it('should trim whitespace', () => {
      expect(normalizeUrl('  https://ejemplo.com  ')).toBe('https://ejemplo.com')
    })

    it('should reject javascript: scheme with FIELD_INVALID_FORMAT code', () => {
      expect(thrownCode(() => normalizeUrl('javascript:alert(1)'))).toBe('FIELD_INVALID_FORMAT')
    })

    it('should reject data: scheme with FIELD_INVALID_FORMAT code', () => {
      expect(thrownCode(() => normalizeUrl('data:text/html,<script>'))).toBe('FIELD_INVALID_FORMAT')
    })

    it('should reject file: scheme with FIELD_INVALID_FORMAT code', () => {
      expect(thrownCode(() => normalizeUrl('file:///etc/passwd'))).toBe('FIELD_INVALID_FORMAT')
    })

    it('should reject ftp: scheme with FIELD_INVALID_FORMAT code', () => {
      expect(thrownCode(() => normalizeUrl('ftp://ftp.ejemplo.com'))).toBe('FIELD_INVALID_FORMAT')
    })

    it('should reject mailto: scheme with FIELD_INVALID_FORMAT code', () => {
      expect(thrownCode(() => normalizeUrl('mailto:test@ejemplo.com'))).toBe('FIELD_INVALID_FORMAT')
    })

    it('should reject tel: scheme with FIELD_INVALID_FORMAT code', () => {
      expect(thrownCode(() => normalizeUrl('tel:+34600123456'))).toBe('FIELD_INVALID_FORMAT')
    })

    it('should reject URLs exceeding 2048 characters with FIELD_TOO_LONG code', () => {
      // URL sin esquema para que se le anteponga https://
      const longUrl = 'ejemplo.com/' + 'a'.repeat(2040)
      expect(thrownCode(() => normalizeUrl(longUrl))).toBe('FIELD_TOO_LONG')
    })

    it('should reject explicit http(s):// URLs exceeding 2048 characters with FIELD_TOO_LONG code', () => {
      const longUrl = 'https://ejemplo.com/' + 'a'.repeat(2040)
      expect(thrownCode(() => normalizeUrl(longUrl))).toBe('FIELD_TOO_LONG')
    })

    it('should reject malformed explicit http:// URLs with FIELD_INVALID_FORMAT code', () => {
      expect(thrownCode(() => normalizeUrl('http://'))).toBe('FIELD_INVALID_FORMAT')
      expect(thrownCode(() => normalizeUrl('http:// '))).toBe('FIELD_INVALID_FORMAT')
    })

    it('should reject explicit non-web schemes with :// with FIELD_INVALID_FORMAT code', () => {
      expect(thrownCode(() => normalizeUrl('javascript://alert(1)'))).toBe('FIELD_INVALID_FORMAT')
      expect(thrownCode(() => normalizeUrl('data://text/html'))).toBe('FIELD_INVALID_FORMAT')
      expect(thrownCode(() => normalizeUrl('ftp://ftp.ejemplo.com'))).toBe('FIELD_INVALID_FORMAT')
    })

    it('should reject invalid URL format with FIELD_INVALID_FORMAT code', () => {
      expect(thrownCode(() => normalizeUrl('no-es-una-url-valida'))).toBe('FIELD_INVALID_FORMAT')
    })

    it('should preserve query parameters and fragments', () => {
      expect(normalizeUrl('ejemplo.com/path?param=value#fragment')).toBe(
        'https://ejemplo.com/path?param=value#fragment',
      )
    })
  })

  describe('isValidUrl', () => {
    it('should return true for valid URLs', () => {
      expect(isValidUrl('https://ejemplo.com')).toBe(true)
      expect(isValidUrl('http://ejemplo.com/path?query=1')).toBe(true)
    })

    it('should return false for URLs exceeding 2048 characters', () => {
      const longUrl = 'https://ejemplo.com/' + 'a'.repeat(2040)
      expect(isValidUrl(longUrl)).toBe(false)
    })

    it('should return false for invalid URLs', () => {
      expect(isValidUrl('no-es-url')).toBe(false)
    })
  })

  describe('buildUrlPayload', () => {
    it('should create QrContent with normalized URL', () => {
      const result = buildUrlPayload({ type: 'url', url: 'ejemplo.com' })
      expect(result.type).toBe('url')
      expect(result.payload).toBe('https://ejemplo.com')
    })

    it('should preserve http:// scheme', () => {
      const result = buildUrlPayload({ type: 'url', url: 'http://ejemplo.com' })
      expect(result.payload).toBe('http://ejemplo.com')
    })
  })
})
