/**
 * GenerarUnQR - Presets de estilo y valores por defecto
 * Los colores se toman del Design System y cada combinación debe pasar la matriz de escaneo
 */

import type {
  QrStyle,
  PresetId,
  HexColor,
  ModulePattern,
  CornerStyle,
  MarginModules,
} from './types'

// Valores por defecto
export const defaultQrStyle: QrStyle = {
  foreground: '#0a0a0a',
  background: '#ffffff',
  pattern: 'square',
  corner: 'square',
  marginModules: 4,
  logo: null,
  presetId: 'classic',
}

// Patrones de módulos disponibles
export const modulePatterns: readonly ModulePattern[] = ['square', 'rounded', 'dots', 'smooth']

export const modulePatternLabels: Record<ModulePattern, string> = {
  square: 'Cuadrado',
  rounded: 'Redondeado',
  dots: 'Puntos',
  smooth: 'Suave',
}

// Estilos de esquina disponibles
export const cornerStyles: readonly CornerStyle[] = ['square', 'rounded', 'circle']

export const cornerStyleLabels: Record<CornerStyle, string> = {
  square: 'Cuadrada',
  rounded: 'Redondeada',
  circle: 'Circular',
}

// Márgenes disponibles (en módulos)
export const marginOptions: readonly MarginModules[] = [4, 5, 6, 7, 8, 9, 10]

// Presets de color con contraste verificado
// Cada preset define foreground y background que superan la matriz de escaneo
export const colorPresets: Record<
  PresetId,
  { foreground: HexColor; background: HexColor; name: string }
> = {
  classic: {
    foreground: '#0a0a0a',
    background: '#ffffff',
    name: 'Clásico',
  },
  'inverted-safe': {
    foreground: '#334155',
    background: '#f8fafc',
    name: 'Invertido seguro',
  },
  'brand-blue': {
    foreground: '#1e3a8a', // blue-900 aprox
    background: '#ffffff',
    name: 'Azul marca',
  },
  'brand-green': {
    foreground: '#14532d', // green-900 aprox
    background: '#ffffff',
    name: 'Verde marca',
  },
  warm: {
    foreground: '#7c2d12', // orange-900 aprox
    background: '#fef3c7', // amber-100 aprox
    name: 'Cálido',
  },
  mono: {
    foreground: '#3f3f46', // zinc-700 aprox
    background: '#f4f4f5', // zinc-100 aprox
    name: 'Monocromo',
  },
}

export const presetIds: readonly PresetId[] = [
  'classic',
  'inverted-safe',
  'brand-blue',
  'brand-green',
  'warm',
  'mono',
]

export function getPreset(presetId: PresetId) {
  return colorPresets[presetId]
}

export function applyPreset(style: QrStyle, presetId: PresetId): QrStyle {
  const preset = colorPresets[presetId]
  if (!preset) return style

  return {
    ...style,
    foreground: preset.foreground,
    background: preset.background,
    presetId,
  }
}

export function removePreset(style: QrStyle): QrStyle {
  return {
    ...style,
    presetId: null,
  }
}

// Tamaños de exportación
export const pngSizes = [256, 512, 1024, 2048, 4096] as const
export const pdfSizes = [20, 40, 60, 100, 150] as const

export const defaultPngSize = 1024
export const defaultPdfSize = 60
