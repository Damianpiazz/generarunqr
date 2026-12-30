/**
 * GenerarUnQR - Tests para payload WiFi
 */

import { describe, it, expect } from 'vitest'
import { buildWifiPayload, getPasswordRequirements } from './wifi'

function thrownCode(fn: () => void): string {
  try {
    fn()
    throw new Error('no exception thrown')
  } catch (e) {
    return (e as { code?: string }).code ?? ''
  }
}

describe('WiFi Payload', () => {
  describe('buildWifiPayload', () => {
    it('should generate WPA payload with correct format', () => {
      const result = buildWifiPayload({
        type: 'wifi',
        ssid: 'MiWiFi',
        security: 'WPA',
        password: 'password123',
        hidden: false,
      })
      expect(result.type).toBe('wifi')
      expect(result.payload).toBe('WIFI:T:WPA;S:MiWiFi;P:password123;H:false;;')
    })

    it('should generate WPA payload with hidden network', () => {
      const result = buildWifiPayload({
        type: 'wifi',
        ssid: 'MiWiFi',
        security: 'WPA',
        password: 'password123',
        hidden: true,
      })
      expect(result.payload).toBe('WIFI:T:WPA;S:MiWiFi;P:password123;H:true;;')
    })

    it('should generate WEP payload', () => {
      const result = buildWifiPayload({
        type: 'wifi',
        ssid: 'OldWiFi',
        security: 'WEP',
        password: 'wepkey',
        hidden: false,
      })
      expect(result.payload).toBe('WIFI:T:WEP;S:OldWiFi;P:wepkey;H:false;;')
    })

    it('should generate OPEN payload without password', () => {
      const result = buildWifiPayload({
        type: 'wifi',
        ssid: 'FreeWiFi',
        security: 'OPEN',
        password: '',
        hidden: false,
      })
      expect(result.payload).toBe('WIFI:T:nopass;S:FreeWiFi;H:false;;')
    })

    it('should escape special characters in SSID', () => {
      const result = buildWifiPayload({
        type: 'wifi',
        ssid: 'Mi;WiFi:Test',
        security: 'WPA',
        password: 'password123',
        hidden: false,
      })
      expect(result.payload).toContain('S:Mi\\;WiFi\\:Test')
    })

    it('should escape special characters in password', () => {
      const result = buildWifiPayload({
        type: 'wifi',
        ssid: 'MiWiFi',
        security: 'WPA',
        password: 'pass;word:test',
        hidden: false,
      })
      expect(result.payload).toContain('P:pass\\;word\\:test')
    })

    it('should escape backslash', () => {
      const result = buildWifiPayload({
        type: 'wifi',
        ssid: 'Test\\Path',
        security: 'WPA',
        password: 'pass\\word',
        hidden: false,
      })
      expect(result.payload).toContain('S:Test\\\\Path')
      expect(result.payload).toContain('P:pass\\\\word')
    })

    it('should escape double quotes', () => {
      const result = buildWifiPayload({
        type: 'wifi',
        ssid: 'Test"Quote',
        security: 'WPA',
        password: 'pass"word',
        hidden: false,
      })
      expect(result.payload).toContain('S:Test\\"Quote')
      expect(result.payload).toContain('P:pass\\"word')
    })

    it('should escape comma', () => {
      const result = buildWifiPayload({
        type: 'wifi',
        ssid: 'Test,Comma',
        security: 'WPA',
        password: 'pass,word',
        hidden: false,
      })
      expect(result.payload).toContain('S:Test\\,Comma')
      expect(result.payload).toContain('P:pass\\,word')
    })

    it('should throw FIELD_INVALID_FORMAT for empty SSID', () => {
      expect(
        thrownCode(() =>
          buildWifiPayload({
            type: 'wifi',
            ssid: '',
            security: 'WPA',
            password: 'password123',
            hidden: false,
          }),
        ),
      ).toBe('FIELD_INVALID_FORMAT')
    })

    it('should throw FIELD_INVALID_FORMAT for SSID exceeding 32 bytes', () => {
      const longSsid = 'a'.repeat(33)
      expect(
        thrownCode(() =>
          buildWifiPayload({
            type: 'wifi',
            ssid: longSsid,
            security: 'WPA',
            password: 'password123',
            hidden: false,
          }),
        ),
      ).toBe('FIELD_INVALID_FORMAT')
    })

    it('should throw FIELD_INVALID_FORMAT for WPA password shorter than 8 characters', () => {
      expect(
        thrownCode(() =>
          buildWifiPayload({
            type: 'wifi',
            ssid: 'MiWiFi',
            security: 'WPA',
            password: 'short',
            hidden: false,
          }),
        ),
      ).toBe('FIELD_INVALID_FORMAT')
    })

    it('should throw FIELD_INVALID_FORMAT for WPA password longer than 63 characters', () => {
      const longPass = 'a'.repeat(64)
      expect(
        thrownCode(() =>
          buildWifiPayload({
            type: 'wifi',
            ssid: 'MiWiFi',
            security: 'WPA',
            password: longPass,
            hidden: false,
          }),
        ),
      ).toBe('FIELD_INVALID_FORMAT')
    })

    it('should throw FIELD_INVALID_FORMAT for empty WEP password', () => {
      expect(
        thrownCode(() =>
          buildWifiPayload({
            type: 'wifi',
            ssid: 'MiWiFi',
            security: 'WEP',
            password: '',
            hidden: false,
          }),
        ),
      ).toBe('FIELD_INVALID_FORMAT')
    })

    it('should throw FIELD_INVALID_FORMAT for WEP password longer than 63 characters', () => {
      const longPass = 'a'.repeat(64)
      expect(
        thrownCode(() =>
          buildWifiPayload({
            type: 'wifi',
            ssid: 'MiWiFi',
            security: 'WEP',
            password: longPass,
            hidden: false,
          }),
        ),
      ).toBe('FIELD_INVALID_FORMAT')
    })
  })

  describe('getPasswordRequirements', () => {
    it('should return correct requirements for WPA', () => {
      expect(getPasswordRequirements('WPA')).toEqual({
        required: true,
        minLength: 8,
        maxLength: 63,
      })
    })

    it('should return correct requirements for WEP', () => {
      expect(getPasswordRequirements('WEP')).toEqual({
        required: true,
        minLength: 1,
        maxLength: 63,
      })
    })

    it('should return correct requirements for OPEN', () => {
      expect(getPasswordRequirements('OPEN')).toEqual({
        required: false,
        minLength: 0,
        maxLength: 0,
      })
    })
  })
})
