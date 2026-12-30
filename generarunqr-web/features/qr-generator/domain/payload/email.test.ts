/**
 * GenerarUnQR - Tests para payload Email
 */

import { describe, it, expect } from 'vitest'
import { buildEmailPayload } from './email'

function thrownCode(fn: () => void): string {
  try {
    fn()
    throw new Error('no exception thrown')
  } catch (e) {
    return (e as { code?: string }).code ?? ''
  }
}

describe('Email Payload', () => {
  describe('buildEmailPayload', () => {
    it('should generate mailto with recipient only', () => {
      const result = buildEmailPayload({
        type: 'email',
        to: 'test@ejemplo.com',
        subject: '',
        body: '',
      })
      expect(result.type).toBe('email')
      expect(result.payload).toBe('mailto:test@ejemplo.com')
    })

    it('should generate mailto with subject', () => {
      const result = buildEmailPayload({
        type: 'email',
        to: 'test@ejemplo.com',
        subject: 'Asunto del correo',
        body: '',
      })
      expect(result.payload).toBe('mailto:test@ejemplo.com?subject=Asunto%20del%20correo')
    })

    it('should generate mailto with body', () => {
      const result = buildEmailPayload({
        type: 'email',
        to: 'test@ejemplo.com',
        subject: '',
        body: 'Cuerpo del mensaje',
      })
      expect(result.payload).toBe('mailto:test@ejemplo.com?body=Cuerpo%20del%20mensaje')
    })

    it('should generate mailto with subject and body', () => {
      const result = buildEmailPayload({
        type: 'email',
        to: 'test@ejemplo.com',
        subject: 'Asunto',
        body: 'Cuerpo',
      })
      expect(result.payload).toBe('mailto:test@ejemplo.com?subject=Asunto&body=Cuerpo')
    })

    it('should percent-encode special characters', () => {
      const result = buildEmailPayload({
        type: 'email',
        to: 'test@ejemplo.com',
        subject: 'Asunto con & símbolos',
        body: 'Cuerpo con & y =',
      })
      expect(result.payload).toContain('subject=Asunto%20con%20%26%20s%C3%ADmbolos')
      expect(result.payload).toContain('body=Cuerpo%20con%20%26%20y%20%3D')
    })

    it('should throw FIELD_INVALID_FORMAT for invalid email format', () => {
      expect(
        thrownCode(() =>
          buildEmailPayload({
            type: 'email',
            to: 'correo-invalido',
            subject: '',
            body: '',
          }),
        ),
      ).toBe('FIELD_INVALID_FORMAT')
    })

    it('should throw FIELD_TOO_LONG for email exceeding 254 characters', () => {
      const longEmail = 'a'.repeat(250) + '@ejemplo.com'
      expect(
        thrownCode(() =>
          buildEmailPayload({
            type: 'email',
            to: longEmail,
            subject: '',
            body: '',
          }),
        ),
      ).toBe('FIELD_TOO_LONG')
    })

    it('should throw FIELD_TOO_LONG for subject exceeding 100 characters', () => {
      expect(
        thrownCode(() =>
          buildEmailPayload({
            type: 'email',
            to: 'test@ejemplo.com',
            subject: 'a'.repeat(101),
            body: '',
          }),
        ),
      ).toBe('FIELD_TOO_LONG')
    })

    it('should throw FIELD_TOO_LONG for body exceeding 500 characters', () => {
      expect(
        thrownCode(() =>
          buildEmailPayload({
            type: 'email',
            to: 'test@ejemplo.com',
            subject: '',
            body: 'a'.repeat(501),
          }),
        ),
      ).toBe('FIELD_TOO_LONG')
    })

    it('should omit empty subject and body parameters', () => {
      const result = buildEmailPayload({
        type: 'email',
        to: 'test@ejemplo.com',
        subject: '',
        body: '',
      })
      expect(result.payload).not.toContain('subject=')
      expect(result.payload).not.toContain('body=')
    })
  })
})
