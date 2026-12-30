/**
 * GenerarUnQR - Tests para payload Teléfono
 */

import { describe, it, expect } from 'vitest'
import { buildPhonePayload } from './phone'

function thrownCode(fn: () => void): string {
  try {
    fn()
    throw new Error('no exception thrown')
  } catch (e) {
    return (e as { code?: string }).code ?? ''
  }
}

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

    it('should preserve explicit + prefix from user input', () => {
      const result = buildPhonePayload({
        type: 'phone',
        phone: '+5491112345678',
      })
      expect(result.payload).toBe('tel:+5491112345678')
    })

    it('should not add + when user did not type it', () => {
      const result = buildPhonePayload({
        type: 'phone',
        phone: '01155551234',
      })
      expect(result.payload).toBe('tel:01155551234')
    })

    it('should not double + when user typed it', () => {
      const result = buildPhonePayload({
        type: 'phone',
        phone: '+34 600 123 456',
      })
      expect(result.payload).not.toBe('tel:++34600123456')
      expect(result.payload).toBe('tel:+34600123456')
    })

    it('should throw FIELD_INVALID_FORMAT for phone with less than 7 digits', () => {
      expect(
        thrownCode(() => {
          buildPhonePayload({
            type: 'phone',
            phone: '123456',
          })
        }),
      ).toBe('FIELD_INVALID_FORMAT')
    })

    it('should throw FIELD_INVALID_FORMAT for phone with more than 15 digits', () => {
      expect(
        thrownCode(() => {
          buildPhonePayload({
            type: 'phone',
            phone: '1234567890123456',
          })
        }),
      ).toBe('FIELD_INVALID_FORMAT')
    })

    it('should throw FIELD_INVALID_FORMAT for phone with letters', () => {
      expect(
        thrownCode(() => {
          buildPhonePayload({
            type: 'phone',
            phone: 'abc123',
          })
        }),
      ).toBe('FIELD_INVALID_FORMAT')
    })
  })
})
