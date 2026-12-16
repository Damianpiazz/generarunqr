/**
 * GenerarUnQR - Tests para payload WhatsApp
 */

import { describe, it, expect } from 'vitest'
import { buildWhatsappPayload } from './whatsapp'

describe('WhatsApp Payload', () => {
  describe('buildWhatsappPayload', () => {
    it('should generate payload with phone only', () => {
      const result = buildWhatsappPayload({
        type: 'whatsapp',
        phone: '+34 600 123 456',
        message: '',
      })
      expect(result.type).toBe('whatsapp')
      expect(result.payload).toBe('https://wa.me/34600123456')
    })

    it('should generate payload with phone and message', () => {
      const result = buildWhatsappPayload({
        type: 'whatsapp',
        phone: '+34 600 123 456',
        message: 'Hola, vi tu código QR',
      })
      expect(result.payload).toBe(
        'https://wa.me/34600123456?text=Hola%2C%20vi%20tu%20c%C3%B3digo%20QR',
      )
    })

    it('should normalize phone by removing spaces, dashes, parentheses', () => {
      const result = buildWhatsappPayload({
        type: 'whatsapp',
        phone: '+34 (600) 123-456',
        message: '',
      })
      expect(result.payload).toBe('https://wa.me/34600123456')
    })

    it('should percent-encode special characters in message', () => {
      const result = buildWhatsappPayload({
        type: 'whatsapp',
        phone: '34600123456',
        message: 'Hola! ¿Qué tal?',
      })
      expect(result.payload).toContain('text=Hola%21%20%C2%BFQu%C3%A9%20tal%3F')
    })

    it('should throw for phone with less than 7 digits', () => {
      expect(() =>
        buildWhatsappPayload({
          type: 'whatsapp',
          phone: '123456',
          message: '',
        }),
      ).toThrow('El número debe tener entre 7 y 15 dígitos')
    })

    it('should throw for phone with more than 15 digits', () => {
      expect(() =>
        buildWhatsappPayload({
          type: 'whatsapp',
          phone: '1234567890123456',
          message: '',
        }),
      ).toThrow('El número debe tener entre 7 y 15 dígitos')
    })

    it('should throw for message exceeding 500 characters', () => {
      expect(() =>
        buildWhatsappPayload({
          type: 'whatsapp',
          phone: '34600123456',
          message: 'a'.repeat(501),
        }),
      ).toThrow('El mensaje no puede exceder 500 caracteres')
    })

    it('should handle empty message', () => {
      const result = buildWhatsappPayload({
        type: 'whatsapp',
        phone: '34600123456',
        message: '',
      })
      expect(result.payload).toBe('https://wa.me/34600123456')
    })
  })
})
