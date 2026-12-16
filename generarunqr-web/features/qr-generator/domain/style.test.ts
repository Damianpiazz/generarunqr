/**
 * GenerarUnQR - Tests para presets de estilo
 */

import { describe, it, expect } from 'vitest'
import {
  defaultQrStyle,
  modulePatterns,
  modulePatternLabels,
  cornerStyles,
  cornerStyleLabels,
  marginOptions,
  colorPresets,
  presetIds,
  getPreset,
  applyPreset,
  removePreset,
  pngSizes,
  pdfSizes,
  defaultPngSize,
  defaultPdfSize,
} from './style'
import type {
  QrStyle,
  ModulePattern,
  CornerStyle,
  MarginModules,
  PresetId,
  HexColor,
} from './types'

describe('Style Presets', () => {
  describe('defaultQrStyle', () => {
    it('should have correct default values', () => {
      expect(defaultQrStyle).toEqual({
        foreground: '#0a0a0a',
        background: '#ffffff',
        pattern: 'square',
        corner: 'square',
        marginModules: 4,
        logo: null,
        presetId: 'classic',
      })
    })
  })

  describe('modulePatterns', () => {
    it('should have 4 patterns', () => {
      expect(modulePatterns).toHaveLength(4)
      expect(modulePatterns).toEqual(['square', 'rounded', 'dots', 'smooth'])
    })

    it('should have labels for all patterns', () => {
      expect(modulePatternLabels.square).toBe('Cuadrado')
      expect(modulePatternLabels.rounded).toBe('Redondeado')
      expect(modulePatternLabels.dots).toBe('Puntos')
      expect(modulePatternLabels.smooth).toBe('Suave')
    })
  })

  describe('cornerStyles', () => {
    it('should have 3 corner styles', () => {
      expect(cornerStyles).toHaveLength(3)
      expect(cornerStyles).toEqual(['square', 'rounded', 'circle'])
    })

    it('should have labels for all corner styles', () => {
      expect(cornerStyleLabels.square).toBe('Cuadrada')
      expect(cornerStyleLabels.rounded).toBe('Redondeada')
      expect(cornerStyleLabels.circle).toBe('Circular')
    })
  })

  describe('marginOptions', () => {
    it('should have margins from 4 to 10', () => {
      expect(marginOptions).toEqual([4, 5, 6, 7, 8, 9, 10])
    })
  })

  describe('colorPresets', () => {
    it('should have 6 presets', () => {
      expect(presetIds).toHaveLength(6)
      expect(presetIds).toEqual([
        'classic',
        'inverted-safe',
        'brand-blue',
        'brand-green',
        'warm',
        'mono',
      ])
    })

    it('should have valid colors for each preset', () => {
      presetIds.forEach((id) => {
        const preset = colorPresets[id]
        expect(preset).toBeDefined()
        expect(preset.foreground).toMatch(/^#[0-9a-fA-F]{6}$/)
        expect(preset.background).toMatch(/^#[0-9a-fA-F]{6}$/)
        expect(preset.name).toBeTruthy()
        expect(preset.foreground).not.toBe(preset.background)
      })
    })

    it('classic preset should be black on white', () => {
      expect(colorPresets.classic.foreground).toBe('#0a0a0a')
      expect(colorPresets.classic.background).toBe('#ffffff')
    })

    it('inverted-safe preset should have dark foreground on light background', () => {
      expect(colorPresets['inverted-safe'].foreground).toBe('#334155')
      expect(colorPresets['inverted-safe'].background).toBe('#f8fafc')
    })
  })

  describe('getPreset', () => {
    it('should return preset by id', () => {
      expect(getPreset('classic')).toEqual(colorPresets.classic)
    })

    it('should return undefined for invalid id', () => {
      expect(getPreset('invalid' as PresetId)).toBeUndefined()
    })
  })

  describe('applyPreset', () => {
    it('should apply preset colors and presetId', () => {
      const style: QrStyle = {
        ...defaultQrStyle,
        foreground: '#ff0000' as HexColor,
        background: '#00ff00' as HexColor,
      }
      const result = applyPreset(style, 'brand-blue')
      expect(result.foreground).toBe(colorPresets['brand-blue'].foreground)
      expect(result.background).toBe(colorPresets['brand-blue'].background)
      expect(result.presetId).toBe('brand-blue')
    })

    it('should preserve other style properties', () => {
      const style: QrStyle = {
        ...defaultQrStyle,
        pattern: 'dots' as ModulePattern,
        corner: 'circle' as CornerStyle,
        marginModules: 6 as MarginModules,
      }
      const result = applyPreset(style, 'classic')
      expect(result.pattern).toBe('dots')
      expect(result.corner).toBe('circle')
      expect(result.marginModules).toBe(6)
    })

    it('should return original style for invalid preset', () => {
      const style: QrStyle = { ...defaultQrStyle }
      const result = applyPreset(style, 'invalid' as PresetId)
      expect(result).toEqual(style)
    })
  })

  describe('removePreset', () => {
    it('should set presetId to null', () => {
      const style: QrStyle = { ...defaultQrStyle, presetId: 'classic' }
      const result = removePreset(style)
      expect(result.presetId).toBeNull()
    })

    it('should preserve colors', () => {
      const style: QrStyle = {
        ...defaultQrStyle,
        foreground: '#ff0000' as HexColor,
        presetId: 'classic',
      }
      const result = removePreset(style)
      expect(result.foreground).toBe('#ff0000')
    })
  })

  describe('Export sizes', () => {
    it('should have correct PNG sizes', () => {
      expect(pngSizes).toEqual([256, 512, 1024, 2048, 4096])
      expect(defaultPngSize).toBe(1024)
    })

    it('should have correct PDF sizes in mm', () => {
      expect(pdfSizes).toEqual([20, 40, 60, 100, 150])
      expect(defaultPdfSize).toBe(60)
    })
  })
})
