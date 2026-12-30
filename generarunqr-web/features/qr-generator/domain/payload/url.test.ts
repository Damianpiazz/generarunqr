/**
 * GenerarUnQR - Tests para payload URL
 */

import { describe, it, expect } from 'vitest'
import { buildUrlPayload, normalizeUrl, isValidUrl } from './url'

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

    it('should reject javascript: scheme', () => {
      expect(() => normalizeUrl('javascript:alert(1)')).toThrow('Esquema no admitido: javascript')
    })

    it('should reject data: scheme', () => {
      expect(() => normalizeUrl('data:text/html,<script>')).toThrow('Esquema no admitido: data')
    })

    it('should reject file: scheme', () => {
      expect(() => normalizeUrl('file:///etc/passwd')).toThrow('Esquema no admitido: file')
    })

    it('should reject ftp: scheme', () => {
      expect(() => normalizeUrl('ftp://ftp.ejemplo.com')).toThrow('Esquema no admitido: ftp')
    })

    it('should reject mailto: scheme', () => {
      expect(() => normalizeUrl('mailto:test@ejemplo.com')).toThrow('Esquema no admitido: mailto')
    })

    it('should reject tel: scheme', () => {
      expect(() => normalizeUrl('tel:+34600123456')).toThrow('Esquema no admitido: tel')
    })

    it('should reject URLs exceeding 2048 characters', () => {
      // URL sin esquema para que se le anteponga https://
      const longUrl = 'ejemplo.com/' + 'a'.repeat(2040)
      expect(() => normalizeUrl(longUrl)).toThrow('La URL excede el máximo de 2048 caracteres')
    })

    it('should reject explicit http(s):// URLs exceeding 2048 characters', () => {
      const longUrl = 'https://ejemplo.com/' + 'a'.repeat(2040)
      expect(() => normalizeUrl(longUrl)).toThrow('La URL excede el máximo de 2048 caracteres')
    })

    it('should reject malformed explicit http:// URLs', () => {
      expect(() => normalizeUrl('http://')).toThrow('URL inválida')
      expect(() => normalizeUrl('http:// ')).toThrow('URL inválida')
    })

    it('should reject explicit non-web schemes with ://', () => {
      expect(() => normalizeUrl('javascript://alert(1)')).toThrow('Esquema no admitido: javascript')
      expect(() => normalizeUrl('data://text/html')).toThrow('Esquema no admitido: data')
      expect(() => normalizeUrl('ftp://ftp.ejemplo.com')).toThrow('Esquema no admitido: ftp')
    })

    it('should reject invalid URL format', () => {
      expect(() => normalizeUrl('no-es-una-url-valida')).toThrow('URL inválida')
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
