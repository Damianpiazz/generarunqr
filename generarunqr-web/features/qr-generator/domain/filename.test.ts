/**
 * GenerarUnQR - Tests para generación de nombres de archivo
 */

import { describe, it, expect } from 'vitest'
import { generateFilename } from './filename'

describe('Filename Generation', () => {
  describe('generateFilename', () => {
    it('should generate correct format for URL PNG', () => {
      const date = new Date('2026-12-15T14:30:00')
      const filename = generateFilename('url', 'png', date)
      expect(filename).toBe('generarunqr-url-20261215-1430.png')
    })

    it('should generate correct format for WiFi SVG', () => {
      const date = new Date('2026-12-15T14:30:00')
      const filename = generateFilename('wifi', 'svg', date)
      expect(filename).toBe('generarunqr-wifi-20261215-1430.svg')
    })

    it('should generate correct format for vCard PDF', () => {
      const date = new Date('2026-12-15T14:30:00')
      const filename = generateFilename('vcard', 'pdf', date)
      expect(filename).toBe('generarunqr-vcard-20261215-1430.pdf')
    })

    it('should use lowercase for all types', () => {
      const date = new Date('2026-12-15T14:30:00')
      expect(generateFilename('url', 'png', date)).toBe('generarunqr-url-20261215-1430.png')
      expect(generateFilename('wifi', 'svg', date)).toBe('generarunqr-wifi-20261215-1430.svg')
      expect(generateFilename('whatsapp', 'pdf', date)).toBe(
        'generarunqr-whatsapp-20261215-1430.pdf',
      )
      expect(generateFilename('phone', 'png', date)).toBe('generarunqr-phone-20261215-1430.png')
      expect(generateFilename('text', 'svg', date)).toBe('generarunqr-text-20261215-1430.svg')
      expect(generateFilename('email', 'pdf', date)).toBe('generarunqr-email-20261215-1430.pdf')
      expect(generateFilename('vcard', 'png', date)).toBe('generarunqr-vcard-20261215-1430.png')
    })

    it('should use lowercase extensions', () => {
      const date = new Date('2026-12-15T14:30:00')
      // generateFilename uses ExportFormat type which is lowercase, so test with valid types
      expect(generateFilename('url', 'png', date)).toBe('generarunqr-url-20261215-1430.png')
      expect(generateFilename('url', 'svg', date)).toBe('generarunqr-url-20261215-1430.svg')
      expect(generateFilename('url', 'pdf', date)).toBe('generarunqr-url-20261215-1430.pdf')
    })

    it('should not contain personal data', () => {
      const date = new Date('2026-12-15T14:30:00')
      const filename = generateFilename('wifi', 'png', date)
      // No SSID, no password, no personal info - only type slug and timestamp
      expect(filename).toMatch(/^generarunqr-\w+-\d{8}-\d{4}\.(png|svg|pdf)$/)
      // The type slug (wifi, url, etc.) is expected, not personal data
      expect(filename).not.toMatch(/password|ssid|email|phone|address/i)
    })

    it('should use current date when not provided', () => {
      const filename = generateFilename('url', 'png')
      const today = new Date()
      const expectedPrefix = `generarunqr-url-${today.getFullYear()}${(today.getMonth() + 1).toString().padStart(2, '0')}${today.getDate().toString().padStart(2, '0')}-`
      expect(filename.startsWith(expectedPrefix)).toBe(true)
    })
  })
})
