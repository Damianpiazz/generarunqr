/**
 * GenerarUnQR - Adaptador de qr-code-styling (stub implementation for build compatibility)
 * Simplified version for build compatibility
 */

import type { QrRenderer, QrRenderOptions, QrMetrics, QrContent, QrStyle, ErrorCorrectionLevel } from '../domain'

/**
 * Stub implementation of QrRenderer for build compatibility
 * Real implementation would use qr-code-styling library
 */
export const qrCodeStylingRenderer: QrRenderer = {
  measure(content: QrContent, errorCorrection: ErrorCorrectionLevel): QrMetrics {
    // Stub implementation - returns approximate values
    const payloadLength = content.payload.length
    const estimatedModules = Math.min(177, Math.max(21, Math.ceil(payloadLength / 3) + 20))
    const version = Math.min(40, Math.ceil((estimatedModules - 17) / 4))

    return {
      moduleCount: estimatedModules,
      version: Math.max(1, version),
      marginPx: 0,
    }
  },

  async renderSvg(options: QrRenderOptions): Promise<string> {
    // Stub implementation - returns a simple SVG placeholder
    const { content, style, targetSizePx } = options
    const size = targetSizePx
    const moduleCount = 25 // placeholder
    const moduleSize = size / moduleCount

    let svg = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">`
    svg += `<rect width="${size}" height="${size}" fill="${style.background}"/>`

    // Draw a simple placeholder QR pattern
    for (let row = 0; row < moduleCount; row++) {
      for (let col = 0; col < moduleCount; col++) {
        // Simple pattern - draw every 3rd module
        if ((row + col) % 3 === 0) {
          const x = col * moduleSize
          const y = row * moduleSize
          svg += `<rect x="${x}" y="${y}" width="${moduleSize}" height="${moduleSize}" fill="${style.foreground}"/>`
        }
      }
    }

    svg += '</svg>'
    return svg
  },

  async renderPng(options: QrRenderOptions): Promise<Blob> {
    // Stub implementation - returns a simple PNG placeholder
    const svg = await this.renderSvg(options)
    // Convert SVG to PNG via canvas (stub)
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')!
    const size = options.targetSizePx
    canvas.width = size
    canvas.height = size

    // Draw background
    ctx.fillStyle = options.style.background
    ctx.fillRect(0, 0, size, size)

    // Draw simple pattern
    ctx.fillStyle = options.style.foreground
    const moduleCount = 25
    const moduleSize = size / moduleCount
    for (let row = 0; row < moduleCount; row++) {
      for (let col = 0; col < moduleCount; col++) {
        if ((row + col) % 3 === 0) {
          ctx.fillRect(col * moduleSize, row * moduleSize, moduleSize, moduleSize)
        }
      }
    }

    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        resolve(blob || new Blob())
      }, 'image/png')
    })
  },
}