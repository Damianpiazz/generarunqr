/**
 * GenerarUnQR - Conversión de margen: módulos → píxeles
 * Fórmula: marginPx = round((modules * size) / (moduleCount + 2 * modules))
 */

export function modulesToMarginPx(modules: number, size: number, moduleCount: number): number {
  return Math.round((modules * size) / (moduleCount + 2 * modules))
}

export function marginPxToModules(marginPx: number, size: number, moduleCount: number): number {
  // Inversa de la fórmula anterior
  return Math.round((marginPx * moduleCount) / (size - 2 * marginPx))
}
