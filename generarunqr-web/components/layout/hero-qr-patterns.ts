/**
 * Deterministic QR pattern generators for the hero background.
 * Pure functions only so they can run on the server and the client with
 * identical output (no hydration drift).
 */

export const QR_GRID_SIZE = 21
const FINDER_SIZE = 7
const FINDER_ZONE = FINDER_SIZE + 1
const DATA_LIT_RATIO = 0.46

export type QrCellKind = 'finder' | 'timing' | 'dark' | 'data'
export type QrFinderZone = 'top-left' | 'top-right' | 'bottom-left'
export type QrFragmentCorner = 'top-left' | 'bottom-right'

export interface QrFragmentModule {
  row: number
  col: number
  kind: 'finder' | 'data'
}

export interface QrFragment {
  size: number
  modules: QrFragmentModule[]
}

/** Small fast deterministic PRNG (Mulberry32). */
export function mulberry32(seed: number) {
  let state = seed | 0
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function getFinderZone(row: number, col: number): QrFinderZone | null {
  if (row < FINDER_ZONE && col < FINDER_ZONE) return 'top-left'
  if (row < FINDER_ZONE && col >= QR_GRID_SIZE - FINDER_ZONE) return 'top-right'
  if (row >= QR_GRID_SIZE - FINDER_ZONE && col < FINDER_ZONE) return 'bottom-left'
  return null
}

/** Standard 7x7 finder pattern: outer ring and 3x3 core are dark. */
function isFinderModule(row: number, col: number, zone: QrFinderZone): boolean {
  const rowStart = zone === 'bottom-left' ? QR_GRID_SIZE - FINDER_SIZE : 0
  const colStart = zone === 'top-right' ? QR_GRID_SIZE - FINDER_SIZE : 0
  const r = row - rowStart
  const c = col - colStart
  if (r < 0 || r >= FINDER_SIZE || c < 0 || c >= FINDER_SIZE) return false
  const isEdge = r === 0 || r === FINDER_SIZE - 1 || c === 0 || c === FINDER_SIZE - 1
  const isInCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4
  return isEdge || isInCenter
}

function isTimingDark(row: number, col: number): boolean {
  const inHorizontalBand = row === 6 && col >= FINDER_ZONE && col < QR_GRID_SIZE - FINDER_ZONE
  const inVerticalBand = col === 6 && row >= FINDER_ZONE && row < QR_GRID_SIZE - FINDER_ZONE
  if (!inHorizontalBand && !inVerticalBand) return false
  return (row + col) % 2 === 0
}

/**
 * Layout of a version-1 QR (21x21). Returns `null` for quiet structural cells
 * (separators and light timing modules), which never receive data modules.
 */
export function getQrCellKind(row: number, col: number): QrCellKind | null {
  const zone = getFinderZone(row, col)
  if (zone) return isFinderModule(row, col, zone) ? 'finder' : null

  if (row === 13 && col === 8) return 'dark'

  const isTimingCell =
    (row === 6 && col >= FINDER_ZONE && col < QR_GRID_SIZE - FINDER_ZONE) ||
    (col === 6 && row >= FINDER_ZONE && row < QR_GRID_SIZE - FINDER_ZONE)
  if (isTimingCell) return isTimingDark(row, col) ? 'timing' : null

  return 'data'
}

/** Full 21x21 state (row-major) for one QR configuration. */
export function buildQrConfig(seed: number): Uint8Array {
  const rand = mulberry32(seed)
  const cells = new Uint8Array(QR_GRID_SIZE * QR_GRID_SIZE)

  for (let row = 0; row < QR_GRID_SIZE; row += 1) {
    for (let col = 0; col < QR_GRID_SIZE; col += 1) {
      const kind = getQrCellKind(row, col)
      const index = row * QR_GRID_SIZE + col
      if (kind === 'data') {
        if (rand() < DATA_LIT_RATIO) cells[index] = 1
      } else if (kind !== null) {
        cells[index] = 1
      }
    }
  }

  return cells
}

/** Three data configurations per side: the matrix morphs between them. */
export const HERO_QR_CONFIG_SEEDS = [
  [0x20261221, 0x20261231, 0x20261241],
  [0x20261222, 0x20261232, 0x20261242],
] as const

/**
 * Fragment of a QR matrix with one complete finder pattern, used by the small
 * floating data tiles.
 */
export function buildQrFragment(
  seed: number,
  size = 11,
  corner: QrFragmentCorner = 'top-left',
): QrFragment {
  const rand = mulberry32(seed)
  const modules: QrFragmentModule[] = []

  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      const localRow = corner === 'top-left' ? row : size - 1 - row
      const localCol = corner === 'top-left' ? col : size - 1 - col

      if (localRow < FINDER_SIZE && localCol < FINDER_SIZE) {
        if (isFinderModule(localRow, localCol, 'top-left')) {
          modules.push({ row, col, kind: 'finder' })
        }
        continue
      }

      const inSeparator =
        (localRow === FINDER_SIZE && localCol <= FINDER_SIZE) ||
        (localCol === FINDER_SIZE && localRow <= FINDER_SIZE)
      if (inSeparator) continue

      if (rand() < 0.44) modules.push({ row, col, kind: 'data' })
    }
  }

  return { size, modules }
}
