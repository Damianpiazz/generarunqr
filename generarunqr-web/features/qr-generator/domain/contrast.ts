/**
 * GenerarUnQR - Cálculo de contraste WCAG
 * Fórmula de luminancia relativa y ratio de contraste WCAG 2.x
 */

import type { HexColor } from './types'

/**
 * Convierte color hex a valores RGB normalizados (0-1)
 */
function hexToRgb(hex: HexColor): { r: number; g: number; b: number } {
  const cleanHex = hex.replace('#', '')
  const r = parseInt(cleanHex.slice(0, 2), 16) / 255
  const g = parseInt(cleanHex.slice(2, 4), 16) / 255
  const b = parseInt(cleanHex.slice(4, 6), 16) / 255
  return { r, g, b }
}

/**
 * Convierte componente sRGB a lineal
 */
function srgbToLinear(c: number): number {
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
}

/**
 * Calcula la luminancia relativa de un color
 */
export function getRelativeLuminance(hex: HexColor): number {
  const { r, g, b } = hexToRgb(hex)
  const rLin = srgbToLinear(r)
  const gLin = srgbToLinear(g)
  const bLin = srgbToLinear(b)
  return 0.2126 * rLin + 0.7152 * gLin + 0.0722 * bLin
}

/**
 * Calcula el ratio de contraste entre dos colores
 * Retorna el ratio (ej: 4.5 para 4.5:1)
 */
export function getContrastRatio(foreground: HexColor, background: HexColor): number {
  const l1 = getRelativeLuminance(foreground)
  const l2 = getRelativeLuminance(background)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

/**
 * Verifica si el contraste cumple WCAG AA para texto normal (≥ 4.5:1)
 */
export function meetsContrastAA(foreground: HexColor, background: HexColor): boolean {
  return getContrastRatio(foreground, background) >= 4.5
}

/**
 * Verifica si el contraste cumple WCAG AA para texto grande (≥ 3:1)
 * Texto grande: ≥ 24px o ≥ 18.66px bold
 */
export function meetsContrastAALarge(foreground: HexColor, background: HexColor): boolean {
  return getContrastRatio(foreground, background) >= 3
}

/**
 * Verifica si el primer plano es más claro que el fondo (inversión problemática)
 */
export function isForegroundLighter(foreground: HexColor, background: HexColor): boolean {
  return getRelativeLuminance(foreground) > getRelativeLuminance(background)
}

/**
 * Resultado de la validación de contraste
 */
export type ContrastResult = {
  ratio: number
  passesAA: boolean
  passesAALarge: boolean
  foregroundLighter: boolean
  /** true si se debe bloquear la descarga (ratio < 3 o primer plano más claro) */
  blocksDownload: boolean
  /** true si se debe mostrar advertencia (ratio < 4.5) */
  showsWarning: boolean
}

/**
 * Valida el contraste completo según las reglas del PRD 3.4:
 * - Advertencia textual por debajo de 4.5:1
 * - Bloquea descarga por debajo de 3:1 o si primer plano más claro que fondo
 * - El aviso no depende solo del color
 */
export function validateContrast(
  foreground: HexColor,
  background: HexColor
): ContrastResult {
  const ratio = getContrastRatio(foreground, background)
  const foregroundLighter = isForegroundLighter(foreground, background)
  const passesAA = ratio >= 4.5
  const passesAALarge = ratio >= 3
  const blocksDownload = ratio < 3 || foregroundLighter
  const showsWarning = ratio < 4.5

  return {
    ratio,
    passesAA,
    passesAALarge,
    foregroundLighter,
    blocksDownload,
    showsWarning,
  }
}

/**
 * Formatea el ratio para mostrar (ej: "4.5:1")
 */
export function formatContrastRatio(ratio: number): string {
  return `${ratio.toFixed(1)}:1`
}