/**
 * GenerarUnQR - Tests para payload Texto
 */

import { describe, it, expect } from 'vitest'
import { buildTextPayload } from './text'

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

    it('should throw for empty text', () => {
      expect(() =>
        buildTextPayload({
          type: 'text',
          text: '',
        }),
      ).toThrow('El texto no puede estar vacío')
    })

    it('should throw for whitespace-only text', () => {
      expect(() =>
        buildTextPayload({
          type: 'text',
          text: '   \n\t  ',
        }),
      ).toThrow('El texto no puede estar vacío')
    })

    it('should throw for text exceeding 1000 characters', () => {
      expect(() =>
        buildTextPayload({
          type: 'text',
          text: 'a'.repeat(1001),
        }),
      ).toThrow('El texto no puede exceder 1000 caracteres')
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
