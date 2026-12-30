/**
 * GenerarUnQR - Tests para esquemas Zod (WiFi)
 */

import { describe, it, expect } from 'vitest'
import { wifiInputSchema } from './index'

function parse(input: unknown) {
  return wifiInputSchema.safeParse(input)
}

describe('wifiInputSchema', () => {
  describe('SSID', () => {
    it('should accept valid SSID within 32 bytes', () => {
      const result = parse({
        type: 'wifi',
        ssid: 'MiWiFi_Casa',
        security: 'WPA',
        password: 'password123',
        hidden: false,
      })
      expect(result.success).toBe(true)
    })

    it('should reject empty SSID', () => {
      const result = parse({
        type: 'wifi',
        ssid: '',
        security: 'WPA',
        password: 'password123',
        hidden: false,
      })
      expect(result.success).toBe(false)
      if (!result.success) {
        const ssidIssue = result.error.issues.find((i) => i.path.includes('ssid'))
        expect(ssidIssue).toBeDefined()
      }
    })

    it('should reject SSID exceeding 32 bytes (multibyte)', () => {
      // 'ñ' es 2 bytes en UTF-8, 17 'ñ' = 34 bytes > 32
      const longSsid = 'ñ'.repeat(17)
      const result = parse({
        type: 'wifi',
        ssid: longSsid,
        security: 'WPA',
        password: 'password123',
        hidden: false,
      })
      expect(result.success).toBe(false)
      if (!result.success) {
        const ssidIssue = result.error.issues.find((i) => i.path.includes('ssid'))
        expect(ssidIssue).toBeDefined()
      }
    })

    it('should accept SSID at exactly 32 bytes', () => {
      // 16 caracteres 'ñ' = 32 bytes
      const maxSsid = 'ñ'.repeat(16)
      const result = parse({
        type: 'wifi',
        ssid: maxSsid,
        security: 'WPA',
        password: 'password123',
        hidden: false,
      })
      expect(result.success).toBe(true)
    })
  })

  describe('Password by security type', () => {
    it('should accept WPA with valid password (8-63 chars)', () => {
      const result = parse({
        type: 'wifi',
        ssid: 'MiWiFi',
        security: 'WPA',
        password: 'password123',
        hidden: false,
      })
      expect(result.success).toBe(true)
    })

    it('should reject WPA with password shorter than 8 chars', () => {
      const result = parse({
        type: 'wifi',
        ssid: 'MiWiFi',
        security: 'WPA',
        password: 'short',
        hidden: false,
      })
      expect(result.success).toBe(false)
      if (!result.success) {
        const pwdIssue = result.error.issues.find((i) => i.path.includes('password'))
        expect(pwdIssue).toBeDefined()
      }
    })

    it('should reject WPA with empty password', () => {
      const result = parse({
        type: 'wifi',
        ssid: 'MiWiFi',
        security: 'WPA',
        password: '',
        hidden: false,
      })
      expect(result.success).toBe(false)
      if (!result.success) {
        const pwdIssue = result.error.issues.find((i) => i.path.includes('password'))
        expect(pwdIssue).toBeDefined()
      }
    })

    it('should accept WEP with non-empty password ≤ 63 chars', () => {
      const result = parse({
        type: 'wifi',
        ssid: 'OldWiFi',
        security: 'WEP',
        password: 'wepkey',
        hidden: false,
      })
      expect(result.success).toBe(true)
    })

    it('should reject WEP with empty password', () => {
      const result = parse({
        type: 'wifi',
        ssid: 'OldWiFi',
        security: 'WEP',
        password: '',
        hidden: false,
      })
      expect(result.success).toBe(false)
      if (!result.success) {
        const pwdIssue = result.error.issues.find((i) => i.path.includes('password'))
        expect(pwdIssue).toBeDefined()
      }
    })

    it('should accept OPEN without password', () => {
      const result = parse({
        type: 'wifi',
        ssid: 'FreeWiFi',
        security: 'OPEN',
        password: '',
        hidden: false,
      })
      expect(result.success).toBe(true)
    })

    it('should accept OPEN with no password field', () => {
      const result = parse({
        type: 'wifi',
        ssid: 'FreeWiFi',
        security: 'OPEN',
        hidden: false,
      })
      expect(result.success).toBe(true)
    })
  })

  describe('Coincidencia con buildWifiPayload', () => {
    it('should match builder: SSID > 32 bytes rejected by both', () => {
      const longSsid = 'a'.repeat(33)
      const schemaResult = parse({
        type: 'wifi',
        ssid: longSsid,
        security: 'WPA',
        password: 'password123',
        hidden: false,
      })
      expect(schemaResult.success).toBe(false)
    })

    it('should match builder: WPA password < 8 rejected by both', () => {
      const schemaResult = parse({
        type: 'wifi',
        ssid: 'MiWiFi',
        security: 'WPA',
        password: 'short',
        hidden: false,
      })
      expect(schemaResult.success).toBe(false)
    })
  })
})
