/**
 * GenerarUnQR - Tests para validación de contraste
 */

import { describe, it, expect } from 'vitest'
import {
  getRelativeLuminance,
  getContrastRatio,
  meetsContrastAA,
  meetsContrastAALarge,
  isForegroundLighter,
  validateContrast,
  formatContrastRatio,
} from './contrast'

describe('Contrast Validation', () => {
  describe('getRelativeLuminance', () => {
    it('should return 1 for white (#ffffff)', () => {
      expect(getRelativeLuminance('#ffffff')).toBeCloseTo(1, 5)
    })

    it('should return 0 for black (#000000)', () => {
      expect(getRelativeLuminance('#000000')).toBeCloseTo(0, 5)
    })

    it('should return correct value for gray (#808080)', () => {
      expect(getRelativeLuminance('#808080')).toBeCloseTo(0.2159, 3)
    })
  })

  describe('getContrastRatio', () => {
    it('should return 21:1 for black on white', () => {
      expect(getContrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 1)
    })

    it('should return 21:1 for white on black', () => {
      expect(getContrastRatio('#ffffff', '#000000')).toBeCloseTo(21, 1)
    })

    it('should return 1:1 for same colors', () => {
      expect(getContrastRatio('#ff0000', '#ff0000')).toBeCloseTo(1, 1)
    })

    it('should be symmetric', () => {
      const ratio1 = getContrastRatio('#0a0a0a', '#ffffff')
      const ratio2 = getContrastRatio('#ffffff', '#0a0a0a')
      expect(ratio1).toBeCloseTo(ratio2, 5)
    })
  })

  describe('meetsContrastAA', () => {
    it('should return true for black on white (21:1)', () => {
      expect(meetsContrastAA('#000000', '#ffffff')).toBe(true)
    })

    it('should return true for default colors (#0a0a0a on #ffffff)', () => {
      expect(meetsContrastAA('#0a0a0a', '#ffffff')).toBe(true)
    })

    it('should return false for gray on white (< 4.5:1)', () => {
      expect(meetsContrastAA('#808080', '#ffffff')).toBe(false)
    })

    it('should return false for light gray on white', () => {
      expect(meetsContrastAA('#cccccc', '#ffffff')).toBe(false)
    })
  })

  describe('meetsContrastAALarge', () => {
    it('should return true for 3:1 contrast', () => {
      // #767676 on white ≈ 4.5:1, need something closer to 3:1
      // #949494 on white ≈ 3:1
      expect(meetsContrastAALarge('#949494', '#ffffff')).toBe(true)
    })

    it('should return false for < 3:1 contrast', () => {
      expect(meetsContrastAALarge('#aaaaaa', '#ffffff')).toBe(false)
    })
  })

  describe('isForegroundLighter', () => {
    it('should return true when foreground is lighter than background', () => {
      expect(isForegroundLighter('#ffffff', '#000000')).toBe(true)
    })

    it('should return false when foreground is darker than background', () => {
      expect(isForegroundLighter('#000000', '#ffffff')).toBe(false)
    })

    it('should return false for equal colors', () => {
      expect(isForegroundLighter('#808080', '#808080')).toBe(false)
    })
  })

  describe('validateContrast', () => {
    it('should pass for black on white', () => {
      const result = validateContrast('#000000', '#ffffff')
      expect(result.ratio).toBeCloseTo(21, 1)
      expect(result.passesAA).toBe(true)
      expect(result.passesAALarge).toBe(true)
      expect(result.foregroundLighter).toBe(false)
      expect(result.blocksDownload).toBe(false)
      expect(result.showsWarning).toBe(false)
    })

    it('should warn but not block for 3:1 to 4.5:1 range', () => {
      // #949494 on white ≈ 3:1
      const result = validateContrast('#949494', '#ffffff')
      expect(result.ratio).toBeGreaterThanOrEqual(3)
      expect(result.ratio).toBeLessThan(4.5)
      expect(result.passesAA).toBe(false)
      expect(result.passesAALarge).toBe(true)
      expect(result.blocksDownload).toBe(false)
      expect(result.showsWarning).toBe(true)
    })

    it('should block for < 3:1 contrast', () => {
      const result = validateContrast('#aaaaaa', '#ffffff')
      expect(result.ratio).toBeLessThan(3)
      expect(result.passesAA).toBe(false)
      expect(result.passesAALarge).toBe(false)
      expect(result.blocksDownload).toBe(true)
      expect(result.showsWarning).toBe(true)
    })

    it('should block when foreground is lighter than background', () => {
      const result = validateContrast('#ffffff', '#000000')
      expect(result.foregroundLighter).toBe(true)
      expect(result.blocksDownload).toBe(true)
      // showsWarning is based on ratio < 4.5, not on foregroundLighter
      // white on black has ratio 21:1, so no warning
      expect(result.showsWarning).toBe(false)
    })

    it('should handle inverted safe preset (#fafafa on #171717) - blocks due to inverted colors', () => {
      const result = validateContrast('#fafafa', '#171717')
      expect(result.passesAA).toBe(true)
      // Inverted colors (light on dark) block download per PRD rule
      expect(result.blocksDownload).toBe(true)
      expect(result.foregroundLighter).toBe(true)
    })

    it('should handle brand-blue preset (#1e3a8a on #ffffff)', () => {
      const result = validateContrast('#1e3a8a', '#ffffff')
      expect(result.passesAA).toBe(true)
      expect(result.blocksDownload).toBe(false)
    })
  })

  describe('formatContrastRatio', () => {
    it('should format ratio with one decimal', () => {
      expect(formatContrastRatio(4.5)).toBe('4.5:1')
      expect(formatContrastRatio(21)).toBe('21.0:1')
      expect(formatContrastRatio(3.14159)).toBe('3.1:1')
    })
  })
})
