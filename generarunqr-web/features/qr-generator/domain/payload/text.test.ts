/**
 * GenerarUnQR - Tests para payload Texto
 */

import { describe, it, expect } from 'vitest'
import { buildTextPayload } from './text'

function thrownCode(fn: () => void): string {
  try {
    fn()
    throw new Error('no exception thrown')
  } catch (e) {
    return (e as { code?: string }).code ?? ''
  }
}

describe('Text Payload', () => {
  describe('buildTextPayload', () => {
    it('should generate payload with plain text', () => {
      const result = buildTextPayload({
        type: 'text',
        text: 'Hola mundo',
      })
      expect(result.type).toBe('text')
      expect(result.payload).toBe('Hola mundo')
    })

    it('should preserve newlines', () => {
      const result = buildTextPayload({
        type: 'text',
        text: 'Línea 1\nLínea 2\nLínea 3',
      })
      expect(result.payload).toBe('Línea 1\nLínea 2\nLínea 3')
    })

    it('should preserve accents and special characters', () => {
      const result = buildTextPayload({
        type: 'text',
        text: 'ÁÉÍÓÚ áéíóú ñÑ ¿¡',
      })
      expect(result.payload).toBe('ÁÉÍÓÚ áéíóú ñÑ ¿¡')
    })

    it('should preserve emojis', () => {
      const result = buildTextPayload({
        type: 'text',
        text: 'Hola 🙂🌍🎉',
      })
      expect(result.payload).toBe('Hola 🙂🌍🎉')
    })

    it('should throw FIELD_REQUIRED for empty text', () => {
      expect(
        thrownCode(() =>
          buildTextPayload({
            type: 'text',
            text: '',
          }),
        ),
      ).toBe('FIELD_REQUIRED')
    })

    it('should throw FIELD_REQUIRED for whitespace-only text', () => {
      expect(
        thrownCode(() =>
          buildTextPayload({
            type: 'text',
            text: '   \n\t  ',
          }),
        ),
      ).toBe('FIELD_REQUIRED')
    })

    it('should throw FIELD_TOO_LONG for text exceeding 1000 characters', () => {
      expect(
        thrownCode(() =>
          buildTextPayload({
            type: 'text',
            text: 'a'.repeat(1001),
          }),
        ),
      ).toBe('FIELD_TOO_LONG')
    })

    it('should accept text at exactly 1000 characters', () => {
      const result = buildTextPayload({
        type: 'text',
        text: 'a'.repeat(1000),
      })
      expect(result.payload.length).toBe(1000)
    })
  })
})
