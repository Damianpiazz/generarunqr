/**
 * GenerarUnQR - Tests para payload Teléfono
 */

import { describe, it, expect } from 'vitest'
import { buildPhonePayload } from './phone'

describe('Phone Payload', () => {
  describe('buildPhonePayload', () => {
    it('should generate tel: with + for international numbers', () => {
      const result = buildPhonePayload({
        type: 'phone',
        phone: '+34 600 123 456',
      })
      expect(result.type).toBe('phone')
      expect(result.payload).toBe('tel:+34600123456')
    })

    it('should generate tel: without + for numbers starting with 0', () => {
      const result = buildPhonePayload({
        type: 'phone',
        phone: '0600123456',
      })
      expect(result.payload).toBe('tel:0600123456')
    })

    it('should normalize phone by removing spaces, dashes, parentheses', () => {
      const result = buildPhonePayload({
        type: 'phone',
        phone: '+34 (600) 123-456',
      })
      expect(result.payload).toBe('tel:+34600123456')
    })

    it('should throw for phone with less than 7 digits', () => {
      expect(() =>
        buildPhonePayload({
          type: 'phone',
          phone: '123456',
        }),
      ).toThrow('El número debe tener entre 7 y 15 dígitos')
    })

    it('should throw for phone with more than 15 digits', () => {
      expect(() =>
        buildPhonePayload({
          type: 'phone',
          phone: '1234567890123456',
        }),
      ).toThrow('El número debe tener entre 7 y 15 dígitos')
    })

    it('should throw for phone with letters', () => {
      expect(() =>
        buildPhonePayload({
          type: 'phone',
          phone: 'abc123',
        }),
      ).toThrow('El número debe tener entre 7 y 15 dígitos')
    })
  })
})
