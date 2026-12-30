/**
 * GenerarUnQR - Tests para payload vCard 3.0
 */

import { describe, it, expect } from 'vitest'
import { buildVcardPayload } from './vcard'

function thrownCode(fn: () => void): string {
  try {
    fn()
    throw new Error('no exception thrown')
  } catch (e) {
    return (e as { code?: string }).code ?? ''
  }
}

describe('vCard Payload', () => {
  describe('buildVcardPayload', () => {
    it('should generate valid vCard 3.0 with required fields', () => {
      const result = buildVcardPayload({
        type: 'vcard',
        firstName: 'Juan',
        lastName: 'García',
        phone: '',
        email: '',
        organization: '',
        jobTitle: '',
        website: '',
        address: '',
      })
      expect(result.type).toBe('vcard')
      expect(result.payload).toContain('BEGIN:VCARD')
      expect(result.payload).toContain('VERSION:3.0')
      expect(result.payload).toContain('N:García;Juan;;;')
      expect(result.payload).toContain('FN:Juan García')
      expect(result.payload).toContain('END:VCARD')
      expect(result.payload.endsWith('\r\n')).toBe(true)
    })

    it('should include optional fields when provided', () => {
      const result = buildVcardPayload({
        type: 'vcard',
        firstName: 'Juan',
        lastName: 'García',
        phone: '+34600123456',
        email: 'juan@ejemplo.com',
        organization: 'Mi Empresa',
        jobTitle: 'Director',
        website: 'https://ejemplo.com',
        address: 'Calle Mayor 123, Madrid',
      })
      expect(result.payload).toContain('TEL;TYPE=CELL:+34600123456')
      expect(result.payload).toContain('EMAIL:juan@ejemplo.com')
      expect(result.payload).toContain('ORG:Mi Empresa')
      expect(result.payload).toContain('TITLE:Director')
      expect(result.payload).toContain('URL:https://ejemplo.com')
      expect(result.payload).toContain('ADR:;;Calle Mayor 123\\, Madrid;;;;')
    })

    it('should omit empty optional fields', () => {
      const result = buildVcardPayload({
        type: 'vcard',
        firstName: 'Juan',
        lastName: 'García',
        phone: '',
        email: '',
        organization: '',
        jobTitle: '',
        website: '',
        address: '',
      })
      expect(result.payload).not.toContain('TEL;')
      expect(result.payload).not.toContain('EMAIL:')
      expect(result.payload).not.toContain('ORG:')
      expect(result.payload).not.toContain('TITLE:')
      expect(result.payload).not.toContain('URL:')
      expect(result.payload).not.toContain('ADR:')
    })

    it('should escape special characters in fields', () => {
      const result = buildVcardPayload({
        type: 'vcard',
        firstName: 'Juan;Test',
        lastName: 'García,Apellido',
        phone: '',
        email: '',
        organization: 'Empresa\\S.L.',
        jobTitle: '',
        website: '',
        address: 'Calle\nMayor 123',
      })
      expect(result.payload).toContain('N:García\\,Apellido;Juan\\;Test;;;')
      expect(result.payload).toContain('ORG:Empresa\\\\S.L.')
      expect(result.payload).toContain('ADR:;;Calle\\nMayor 123;;;;')
    })

    it('should fold long lines at 75 characters', () => {
      const longOrg = 'A'.repeat(100)
      const result = buildVcardPayload({
        type: 'vcard',
        firstName: 'Juan',
        lastName: 'García',
        phone: '',
        email: '',
        organization: longOrg,
        jobTitle: '',
        website: '',
        address: '',
      })
      // Verificar que las líneas largas se pliegan
      const lines = result.payload.split('\r\n')
      const orgLine = lines.find((l) => l.startsWith('ORG:'))
      expect(orgLine).toBeDefined()
      // La primera línea de ORG no debe exceder 75 caracteres
      expect(orgLine!.length).toBeLessThanOrEqual(75)
    })

    it('should throw FIELD_REQUIRED for empty firstName', () => {
      expect(
        thrownCode(() =>
          buildVcardPayload({
            type: 'vcard',
            firstName: '',
            lastName: 'García',
            phone: '',
            email: '',
            organization: '',
            jobTitle: '',
            website: '',
            address: '',
          }),
        ),
      ).toBe('FIELD_REQUIRED')
    })

    it('should throw FIELD_TOO_LONG for firstName exceeding 100 characters', () => {
      expect(
        thrownCode(() =>
          buildVcardPayload({
            type: 'vcard',
            firstName: 'A'.repeat(101),
            lastName: 'García',
            phone: '',
            email: '',
            organization: '',
            jobTitle: '',
            website: '',
            address: '',
          }),
        ),
      ).toBe('FIELD_TOO_LONG')
    })

    it('should throw FIELD_TOO_LONG for lastName exceeding 100 characters', () => {
      expect(
        thrownCode(() =>
          buildVcardPayload({
            type: 'vcard',
            firstName: 'Juan',
            lastName: 'A'.repeat(101),
            phone: '',
            email: '',
            organization: '',
            jobTitle: '',
            website: '',
            address: '',
          }),
        ),
      ).toBe('FIELD_TOO_LONG')
    })

    it('should throw FIELD_TOO_LONG for optional fields exceeding 200 characters', () => {
      expect(
        thrownCode(() =>
          buildVcardPayload({
            type: 'vcard',
            firstName: 'Juan',
            lastName: 'García',
            phone: 'A'.repeat(201),
            email: '',
            organization: '',
            jobTitle: '',
            website: '',
            address: '',
          }),
        ),
      ).toBe('FIELD_TOO_LONG')
    })

    it('should throw FIELD_INVALID_FORMAT for invalid email format', () => {
      expect(
        thrownCode(() =>
          buildVcardPayload({
            type: 'vcard',
            firstName: 'Juan',
            lastName: 'García',
            phone: '',
            email: 'correo-invalido',
            organization: '',
            jobTitle: '',
            website: '',
            address: '',
          }),
        ),
      ).toBe('FIELD_INVALID_FORMAT')
    })

    it('should throw FIELD_INVALID_FORMAT for invalid phone format', () => {
      expect(
        thrownCode(() =>
          buildVcardPayload({
            type: 'vcard',
            firstName: 'Juan',
            lastName: 'García',
            phone: 'abc',
            email: '',
            organization: '',
            jobTitle: '',
            website: '',
            address: '',
          }),
        ),
      ).toBe('FIELD_INVALID_FORMAT')
    })

    it('should throw FIELD_INVALID_FORMAT for invalid website format', () => {
      expect(
        thrownCode(() =>
          buildVcardPayload({
            type: 'vcard',
            firstName: 'Juan',
            lastName: 'García',
            phone: '',
            email: '',
            organization: '',
            jobTitle: '',
            website: 'no-es-url',
            address: '',
          }),
        ),
      ).toBe('FIELD_INVALID_FORMAT')
    })

    it('should use CRLF line endings per RFC 2426', () => {
      const result = buildVcardPayload({
        type: 'vcard',
        firstName: 'Juan',
        lastName: 'García',
        phone: '',
        email: '',
        organization: '',
        jobTitle: '',
        website: '',
        address: '',
      })
      expect(result.payload).toMatch(/\r\n$/)
      // No LF alone
      expect(result.payload).not.toMatch(/(?<!\r)\n/)
    })
  })
})
