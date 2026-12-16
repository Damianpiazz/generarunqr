/**
 * GenerarUnQR - Tests para cálculo de margen
 */

import { describe, it, expect } from 'vitest'
import { modulesToMarginPx, marginPxToModules } from './margin'

describe('Margin Calculation', () => {
  describe('modulesToMarginPx', () => {
    it('should calculate margin correctly for standard QR', () => {
      // QR versión 1: 21 módulos, tamaño 512px, margen 4 módulos
      const marginPx = modulesToMarginPx(4, 512, 21)
      // marginPx = round((4 * 512) / (21 + 8)) = round(2048 / 29) = round(70.62) = 71
      expect(marginPx).toBe(71)
    })

    it('should calculate margin correctly for larger QR', () => {
      // QR versión 10: 57 módulos, tamaño 512px, margen 4 módulos
      const marginPx = modulesToMarginPx(4, 512, 57)
      // marginPx = round((4 * 512) / (57 + 8)) = round(2048 / 65) = round(31.51) = 32
      expect(marginPx).toBe(32)
    })

    it('should increase with more modules', () => {
      const margin4 = modulesToMarginPx(4, 512, 25)
      const margin10 = modulesToMarginPx(10, 512, 25)
      expect(margin10).toBeGreaterThan(margin4)
    })

    it('should decrease with larger moduleCount', () => {
      const marginSmall = modulesToMarginPx(4, 512, 21)
      const marginLarge = modulesToMarginPx(4, 512, 177)
      expect(marginLarge).toBeLessThan(marginSmall)
    })

    it('should scale with target size', () => {
      const margin512 = modulesToMarginPx(4, 512, 25)
      const margin1024 = modulesToMarginPx(4, 1024, 25)
      expect(margin1024).toBe(margin512 * 2)
    })

    it('should handle minimum margin (4 modules)', () => {
      const margin = modulesToMarginPx(4, 512, 25)
      expect(margin).toBeGreaterThan(0)
    })

    it('should handle maximum margin (10 modules)', () => {
      const margin = modulesToMarginPx(10, 512, 25)
      expect(margin).toBeGreaterThan(modulesToMarginPx(4, 512, 25))
    })
  })

  describe('marginPxToModules', () => {
    it('should be inverse of modulesToMarginPx', () => {
      const modules = 4
      const size = 512
      const moduleCount = 25
      const marginPx = modulesToMarginPx(modules, size, moduleCount)
      const backToModules = marginPxToModules(marginPx, size, moduleCount)
      expect(backToModules).toBe(modules)
    })

    it('should work for different values', () => {
      const testCases = [
        { modules: 4, size: 512, moduleCount: 21 },
        { modules: 6, size: 1024, moduleCount: 57 },
        { modules: 10, size: 2048, moduleCount: 177 },
      ]

      testCases.forEach(({ modules, size, moduleCount }) => {
        const marginPx = modulesToMarginPx(modules, size, moduleCount)
        const backToModules = marginPxToModules(marginPx, size, moduleCount)
        expect(backToModules).toBe(modules)
      })
    })
  })
})
