/**
 * Canvas runtime for the hero QR ecosystem.
 *
 * One requestAnimationFrame loop drives two morphing QR matrices (one canvas
 * each) and a sparse pixel-particle field. Pointer parallax is handled
 * separately, only while the pointer moves. Everything pauses when the hero
 * leaves the viewport or the tab is hidden, and renders a single static frame
 * when the user prefers reduced motion.
 */

import {
  HERO_QR_CONFIG_SEEDS,
  QR_GRID_SIZE,
  buildQrConfig,
  getQrCellKind,
  mulberry32,
  type QrCellKind,
} from './hero-qr-patterns'

export interface HeroQrEcosystemOptions {
  root: HTMLElement
  leftTile: HTMLCanvasElement
  rightTile: HTMLCanvasElement
  particles: HTMLCanvasElement
  foregroundProbe: HTMLElement
  mutedProbe: HTMLElement
}

interface Rgb {
  r: number
  g: number
  b: number
}

interface Palette {
  foreground: Rgb
  muted: Rgb
}

type TileSide = 'left' | 'right'

interface TileModule {
  row: number
  col: number
  kind: QrCellKind
  structural: boolean
  states: readonly [number, number, number]
  wave: number
  shimmerPhase: number
}

interface TileScene {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  side: TileSide
  modules: TileModule[]
  timeOffset: number
  scanOffset: number
  width: number
  height: number
  ready: boolean
}

interface Mote {
  kind: 'mote'
  baseX: number
  baseY: number
  ampX: number
  ampY: number
  freqX: number
  freqY: number
  phaseX: number
  phaseY: number
  size: number
  alpha: number
  foreground: boolean
}

interface Stream {
  kind: 'stream'
  laneX: number
  speed: number
  phase: number
  size: number
  alpha: number
}

type Particle = Mote | Stream

const MAX_DPR = 2
const MORPH_HOLD = 4.6
const MORPH_DURATION = 2.8
const SEGMENT_DURATION = MORPH_HOLD + MORPH_DURATION
const CYCLE_DURATION = SEGMENT_DURATION * 3
const SCAN_PERIOD = 7.6
const MODULE_FILL = 0.88

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function rgba({ r, g, b }: Rgb, alpha: number) {
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

function getBaseAlpha(kind: QrCellKind) {
  if (kind === 'finder' || kind === 'dark') return 0.62
  if (kind === 'timing') return 0.5
  return 0.31
}

function createTileScene(canvas: HTMLCanvasElement, side: TileSide, sideIndex: number): TileScene {
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D context is not available')

  const configs = HERO_QR_CONFIG_SEEDS[sideIndex].map((seed) => buildQrConfig(seed))
  const rand = mulberry32(side === 'left' ? 0x20261301 : 0x20261302)
  const modules: TileModule[] = []

  for (let row = 0; row < QR_GRID_SIZE; row += 1) {
    for (let col = 0; col < QR_GRID_SIZE; col += 1) {
      const kind = getQrCellKind(row, col)
      if (!kind) continue

      const index = row * QR_GRID_SIZE + col
      const states = configs.map((config) => (config[index] ? 1 : 0)) as [number, number, number]
      if (kind === 'data' && states.every((state) => state === 0)) continue

      const colOrder = side === 'left' ? col : QR_GRID_SIZE - 1 - col
      const wave = (row * 0.58 + colOrder) / (20 * 0.58 + 20)

      modules.push({
        row,
        col,
        kind,
        structural: kind !== 'data',
        states,
        wave,
        shimmerPhase: rand() * Math.PI * 2,
      })
    }
  }

  return {
    canvas,
    ctx,
    side,
    modules,
    timeOffset: side === 'left' ? 0 : SEGMENT_DURATION + 1.2,
    scanOffset: side === 'left' ? SCAN_PERIOD * 0.18 : SCAN_PERIOD * 0.56,
    width: 0,
    height: 0,
    ready: false,
  }
}

function getTransitionAlpha(
  module: TileModule,
  from: number,
  to: number,
  progress: number,
  animated: boolean,
) {
  const fromLit = module.states[from] === 1
  const toLit = module.states[to] === 1
  if (!fromLit && !toLit) return 0
  if (!animated || progress <= 0 || from === to) return 1
  if (fromLit && toLit) return 1

  const local = clamp((progress * 1.32 - module.wave) / 0.32, 0, 1)
  const eased = local * local * (3 - 2 * local)
  return fromLit ? 1 - eased : eased
}

function getActiveMorph(tile: TileScene, time: number) {
  const total = time + tile.timeOffset
  const cyclePos = ((total % CYCLE_DURATION) + CYCLE_DURATION) % CYCLE_DURATION
  const segment = Math.floor(cyclePos / SEGMENT_DURATION)
  const local = cyclePos - segment * SEGMENT_DURATION

  if (local < MORPH_HOLD) {
    return { from: segment, to: segment, progress: 0 }
  }

  return {
    from: segment,
    to: (segment + 1) % 3,
    progress: clamp((local - MORPH_HOLD) / MORPH_DURATION, 0, 1),
  }
}

function drawTile(tile: TileScene, time: number, palette: Palette, animated: boolean) {
  if (!tile.ready) return

  const { ctx, width, height, modules } = tile
  const cellW = width / QR_GRID_SIZE
  const cellH = height / QR_GRID_SIZE
  const mutedStyle = rgba(palette.muted, 1)
  const foregroundStyle = rgba(palette.foreground, 1)

  ctx.clearRect(0, 0, width, height)

  const morph = animated ? getActiveMorph(tile, time) : { from: 0, to: 0, progress: 0 }
  const scanPhase = ((time + tile.scanOffset) % SCAN_PERIOD) / SCAN_PERIOD
  const scanPos = animated ? scanPhase * 1.24 - 0.12 : -1
  const scanEnvelope = animated ? clamp(Math.min(scanPos * 8, (1 - scanPos) * 8), 0, 1) : 0
  const highlightHalfWidth = 0.095

  ctx.fillStyle = mutedStyle

  for (const qrCell of modules) {
    let alpha = getTransitionAlpha(qrCell, morph.from, morph.to, morph.progress, animated)
    if (alpha <= 0.01) continue

    if (animated && !qrCell.structural) {
      const shimmer = 1 + 0.16 * Math.sin(time * 0.85 + qrCell.shimmerPhase + qrCell.row * 0.22)
      alpha = clamp(alpha * shimmer, 0, 1)
    }

    const scale = 0.78 + 0.22 * alpha
    const drawW = cellW * MODULE_FILL * scale
    const drawH = cellH * MODULE_FILL * scale
    const x = qrCell.col * cellW + (cellW - drawW) / 2
    const y = qrCell.row * cellH + (cellH - drawH) / 2

    ctx.globalAlpha = clamp(getBaseAlpha(qrCell.kind) * alpha, 0, 1)
    ctx.fillRect(x, y, drawW, drawH)
  }

  if (scanEnvelope > 0.01) {
    ctx.fillStyle = foregroundStyle

    for (const qrCell of modules) {
      const rowCenter = (qrCell.row + 0.5) / QR_GRID_SIZE
      const distance = Math.abs(rowCenter - scanPos)
      if (distance > 0.3) continue

      const influence = scanEnvelope * Math.exp(-Math.pow(distance / highlightHalfWidth, 2))
      if (influence < 0.025) continue

      const transition = getTransitionAlpha(qrCell, morph.from, morph.to, morph.progress, animated)
      if (transition <= 0.01) continue

      const scale = 0.78 + 0.22 * transition
      const drawW = cellW * MODULE_FILL * scale
      const drawH = cellH * MODULE_FILL * scale
      const x = qrCell.col * cellW + (cellW - drawW) / 2
      const y = qrCell.row * cellH + (cellH - drawH) / 2
      const boost = qrCell.structural ? 0.3 : 0.52

      ctx.globalAlpha = clamp(transition * influence * boost, 0, 1)
      ctx.fillRect(x, y, drawW, drawH)
    }

    const centerY = scanPos * height
    const halfBand = height * 0.1
    const band = ctx.createLinearGradient(0, centerY - halfBand, 0, centerY + halfBand)
    band.addColorStop(0, rgba(palette.foreground, 0))
    band.addColorStop(0.44, rgba(palette.foreground, 0.03 * scanEnvelope))
    band.addColorStop(0.5, rgba(palette.foreground, 0.085 * scanEnvelope))
    band.addColorStop(0.56, rgba(palette.foreground, 0.03 * scanEnvelope))
    band.addColorStop(1, rgba(palette.foreground, 0))

    ctx.globalAlpha = 1
    ctx.fillStyle = band
    ctx.fillRect(0, centerY - halfBand, width, halfBand * 2)

    ctx.fillStyle = rgba(palette.foreground, 0.22 * scanEnvelope)
    ctx.fillRect(0, centerY - 0.5, width, 1)
  }

  ctx.globalAlpha = 1
}

function createParticles(width: number): Particle[] {
  const rand = mulberry32(0x20261299)
  const compact = width < 768
  const moteCount = compact ? 16 : 34
  const streamCount = compact ? 4 : 8
  const particles: Particle[] = []

  for (let index = 0; index < moteCount; index += 1) {
    const inLeftZone = rand() < 0.5
    particles.push({
      kind: 'mote',
      baseX: inLeftZone ? 0.01 + rand() * 0.32 : 0.67 + rand() * 0.32,
      baseY: rand(),
      ampX: 0.006 + rand() * 0.02,
      ampY: 0.015 + rand() * 0.04,
      freqX: 0.12 + rand() * 0.22,
      freqY: 0.16 + rand() * 0.3,
      phaseX: rand() * Math.PI * 2,
      phaseY: rand() * Math.PI * 2,
      size: rand() < 0.22 ? 2.5 : 1.25,
      alpha: 0.08 + rand() * 0.2,
      foreground: rand() < 0.14,
    })
  }

  for (let index = 0; index < streamCount; index += 1) {
    const inLeftLane = rand() < 0.5
    const speed = (0.012 + rand() * 0.016) * (rand() < 0.5 ? 1 : -1)
    particles.push({
      kind: 'stream',
      laneX: inLeftLane ? 0.03 + rand() * 0.13 : 0.84 + rand() * 0.13,
      speed,
      phase: rand(),
      size: 1.5 + rand() * 1.3,
      alpha: 0.14 + rand() * 0.2,
    })
  }

  return particles
}

function drawParticles(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  particles: readonly Particle[],
  time: number,
  palette: Palette,
) {
  ctx.clearRect(0, 0, width, height)
  const mutedStyle = rgba(palette.muted, 1)
  const foregroundStyle = rgba(palette.foreground, 1)

  for (const particle of particles) {
    if (particle.kind === 'mote') {
      const x =
        particle.baseX * width +
        Math.sin(time * particle.freqX + particle.phaseX) * particle.ampX * width
      const y =
        particle.baseY * height +
        Math.cos(time * particle.freqY + particle.phaseY) * particle.ampY * height
      const distanceFromCenter = Math.abs(x / width - 0.5)
      const centerFade = clamp((distanceFromCenter - 0.2) / 0.12, 0, 1)
      if (centerFade <= 0) continue

      const twinkle = 0.72 + 0.28 * Math.sin(time * (0.5 + particle.freqY) + particle.phaseY)
      ctx.globalAlpha = clamp(particle.alpha * centerFade * twinkle, 0, 1)
      ctx.fillStyle = particle.foreground ? foregroundStyle : mutedStyle
      ctx.fillRect(Math.round(x), Math.round(y), particle.size, particle.size)
      continue
    }

    const progress = (((time * particle.speed + particle.phase) % 1) + 1) % 1
    const y = progress * (height + 24) - 12
    const x = particle.laneX * width + Math.sin(time * 0.5 + particle.phase) * 3
    const fade = Math.pow(Math.sin(Math.PI * progress), 0.7)
    const direction = particle.speed >= 0 ? 1 : -1

    ctx.fillStyle = mutedStyle
    for (let trail = 0; trail < 3; trail += 1) {
      const trailY = y - direction * trail * 5
      const trailAlpha = trail === 0 ? 1 : trail === 1 ? 0.35 : 0.14
      ctx.globalAlpha = clamp(particle.alpha * fade * trailAlpha, 0, 1)
      ctx.fillRect(
        Math.round(x),
        Math.round(trailY - particle.size / 2),
        particle.size,
        particle.size,
      )
    }
  }

  ctx.globalAlpha = 1
}

function parseColor(color: string): Rgb {
  const canvas = document.createElement('canvas')
  canvas.width = 1
  canvas.height = 1
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return { r: 112, g: 112, b: 112 }

  ctx.fillStyle = '#000000'
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 1, 1)
  const data = ctx.getImageData(0, 0, 1, 1).data
  return { r: data[0], g: data[1], b: data[2] }
}

function readPalette(foregroundProbe: HTMLElement, mutedProbe: HTMLElement): Palette {
  const foregroundColor = getComputedStyle(foregroundProbe).color
  const mutedColor = getComputedStyle(mutedProbe).color
  return {
    foreground: parseColor(foregroundColor || 'rgb(10, 10, 10)'),
    muted: parseColor(mutedColor || 'rgb(112, 112, 112)'),
  }
}

function resizeCanvas(canvas: HTMLCanvasElement, cssWidth: number, cssHeight: number) {
  const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
  const width = Math.max(1, Math.round(cssWidth * dpr))
  const height = Math.max(1, Math.round(cssHeight * dpr))
  if (canvas.width !== width) canvas.width = width
  if (canvas.height !== height) canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.setTransform(width / cssWidth, 0, 0, height / cssHeight, 0, 0)
  return ctx
}

export function createHeroQrEcosystem(options: HeroQrEcosystemOptions): () => void {
  const { root, leftTile, rightTile, particles, foregroundProbe, mutedProbe } = options
  const section = root.parentElement

  const left = createTileScene(leftTile, 'left', 0)
  const right = createTileScene(rightTile, 'right', 1)
  let particlesCtx = particles.getContext('2d')
  let particleField: Particle[] = []
  let layoutWidth = 0
  let layoutHeight = 0
  let particlesReady = false

  let palette = readPalette(foregroundProbe, mutedProbe)
  let time = 0
  let lastTimestamp = 0
  let rafId = 0
  let isVisible = true
  let isPageVisible = !document.hidden

  let targetX = 0
  let targetY = 0
  let currentX = 0
  let currentY = 0
  let parallaxRaf = 0

  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)')

  const resize = () => {
    const tileSize = (tile: TileScene) => {
      const cssWidth = tile.canvas.clientWidth
      const cssHeight = tile.canvas.clientHeight
      if (!cssWidth || !cssHeight) {
        tile.ready = false
        return
      }
      const ctx = resizeCanvas(tile.canvas, cssWidth, cssHeight)
      if (!ctx) {
        tile.ready = false
        return
      }
      tile.ctx = ctx
      tile.width = cssWidth
      tile.height = cssHeight
      tile.ready = true
    }

    tileSize(left)
    tileSize(right)

    const width = root.clientWidth
    const height = root.clientHeight
    if (width && height) {
      const ctx = resizeCanvas(particles, width, height)
      if (ctx) {
        particlesCtx = ctx
        layoutWidth = width
        layoutHeight = height
        particleField = createParticles(width)
        particlesReady = true
      }
    }
  }

  const canAnimate = () => !reduceQuery.matches && isVisible && isPageVisible

  const renderFrame = () => {
    const animated = canAnimate()
    const currentTime = animated ? time : 0
    drawTile(left, currentTime, palette, animated)
    drawTile(right, currentTime, palette, animated)
    if (particlesReady && particlesCtx) {
      drawParticles(particlesCtx, layoutWidth, layoutHeight, particleField, currentTime, palette)
    }
  }

  const stopLoop = () => {
    if (!rafId) return
    cancelAnimationFrame(rafId)
    rafId = 0
  }

  const step = (now: number) => {
    rafId = 0
    if (!canAnimate()) {
      renderFrame()
      return
    }
    const delta = Math.min(0.05, Math.max(0, (now - lastTimestamp) / 1000))
    lastTimestamp = now
    time += delta
    renderFrame()
    rafId = requestAnimationFrame(step)
  }

  const startLoop = () => {
    if (rafId || !canAnimate()) return
    lastTimestamp = performance.now()
    rafId = requestAnimationFrame(step)
  }

  const syncAnimation = () => {
    if (canAnimate()) {
      startLoop()
    } else {
      stopLoop()
      renderFrame()
    }
  }

  const writeParallax = () => {
    root.style.setProperty('--hero-qr-px', currentX.toFixed(4))
    root.style.setProperty('--hero-qr-py', currentY.toFixed(4))
  }

  const stepParallax = () => {
    parallaxRaf = 0
    if (reduceQuery.matches) {
      currentX = 0
      currentY = 0
      writeParallax()
      return
    }
    currentX += (targetX - currentX) * 0.085
    currentY += (targetY - currentY) * 0.085
    writeParallax()
    if (Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001) {
      parallaxRaf = requestAnimationFrame(stepParallax)
    } else {
      currentX = targetX
      currentY = targetY
      writeParallax()
    }
  }

  const resetParallax = () => {
    targetX = 0
    targetY = 0
    if (!reduceQuery.matches && !parallaxRaf) {
      parallaxRaf = requestAnimationFrame(stepParallax)
    }
  }

  const onPointerMove = (event: PointerEvent) => {
    if (reduceQuery.matches || !finePointerQuery.matches) return
    const rect = root.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2
    targetX = clamp(nx, -1, 1)
    targetY = clamp(ny, -1, 1)
    if (!parallaxRaf) parallaxRaf = requestAnimationFrame(stepParallax)
  }

  const refreshPalette = () => {
    palette = readPalette(foregroundProbe, mutedProbe)
    if (!canAnimate()) renderFrame()
  }

  const onMotionChange = () => {
    if (reduceQuery.matches) {
      if (parallaxRaf) {
        cancelAnimationFrame(parallaxRaf)
        parallaxRaf = 0
      }
      currentX = 0
      currentY = 0
      writeParallax()
    }
    syncAnimation()
  }

  const onVisibilityChange = () => {
    isPageVisible = !document.hidden
    syncAnimation()
  }

  const resizeObserver = new ResizeObserver(() => {
    resize()
    if (!rafId) renderFrame()
  })
  resizeObserver.observe(root)

  const intersectionObserver = new IntersectionObserver((entries) => {
    isVisible = entries.some((entry) => entry.isIntersecting)
    syncAnimation()
  })
  intersectionObserver.observe(root)

  const themeObserver = new MutationObserver(refreshPalette)
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class', 'style', 'data-theme'],
  })

  const colorSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)')

  document.addEventListener('visibilitychange', onVisibilityChange)
  reduceQuery.addEventListener('change', onMotionChange)
  colorSchemeQuery.addEventListener('change', refreshPalette)
  section?.addEventListener('pointermove', onPointerMove, { passive: true })
  section?.addEventListener('pointerleave', resetParallax, { passive: true })
  section?.addEventListener('pointercancel', resetParallax, { passive: true })
  window.addEventListener('blur', resetParallax)

  resize()
  syncAnimation()

  return () => {
    stopLoop()
    if (parallaxRaf) cancelAnimationFrame(parallaxRaf)
    resizeObserver.disconnect()
    intersectionObserver.disconnect()
    themeObserver.disconnect()
    document.removeEventListener('visibilitychange', onVisibilityChange)
    reduceQuery.removeEventListener('change', onMotionChange)
    colorSchemeQuery.removeEventListener('change', refreshPalette)
    section?.removeEventListener('pointermove', onPointerMove)
    section?.removeEventListener('pointerleave', resetParallax)
    section?.removeEventListener('pointercancel', resetParallax)
    window.removeEventListener('blur', resetParallax)
    root.style.removeProperty('--hero-qr-px')
    root.style.removeProperty('--hero-qr-py')
  }
}
