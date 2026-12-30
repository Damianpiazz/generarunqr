'use client'

/**
 * HeroQrBackground — living QR ecosystem behind the hero content.
 *
 * Layers (back to front):
 * 1. Atmospheric radial glow + fading dot grid.
 * 2. Sparse pixel particles travelling in the side zones (canvas).
 * 3. Circuit-like data traces with flowing signal segments + QR junction nodes.
 * 4. Two large morphing QR matrices with scanning beams (canvas).
 * 5. Two floating QR fragments with scan lines and soft 3D tilt.
 * 6. Center scrim that protects headline legibility.
 *
 * Parallax is driven by CSS custom properties updated on pointer move only.
 * All motion is disabled or rendered static under prefers-reduced-motion.
 */

import { Fragment, useEffect, useRef } from 'react'
import { createHeroQrEcosystem } from './hero-qr-canvas'
import { buildQrFragment, type QrFragment } from './hero-qr-patterns'

const LEFT_FRAGMENT = buildQrFragment(0x20261251, 11, 'top-left')
const RIGHT_FRAGMENT = buildQrFragment(0x20261252, 11, 'bottom-right')

interface TracePath {
  d: string
  flow?: { duration: string; delay: string }
}

const TRACE_PATHS: readonly TracePath[] = [
  // Left cluster
  { d: 'M -8 214 H 58 L 96 176 H 170', flow: { duration: '6.8s', delay: '-0.4s' } },
  { d: 'M -8 472 H 70 L 112 430 H 204 L 234 400', flow: { duration: '8.4s', delay: '-2.2s' } },
  { d: 'M 132 548 V 506 L 168 470' },
  { d: 'M 248 84 V 122 L 280 154', flow: { duration: '7.6s', delay: '-3.5s' } },
  { d: 'M -8 324 H 44 L 86 282 H 136' },
  // Right cluster
  { d: 'M 1448 196 H 1382 L 1344 158 H 1270', flow: { duration: '7.2s', delay: '-1.3s' } },
  {
    d: 'M 1448 452 H 1372 L 1330 410 H 1238 L 1208 380',
    flow: { duration: '8.8s', delay: '-0.8s' },
  },
  { d: 'M 1308 548 V 504 L 1272 468' },
  { d: 'M 1192 84 V 122 L 1160 154', flow: { duration: '6.4s', delay: '-3s' } },
  { d: 'M 1448 316 H 1394 L 1356 278 H 1306' },
]

const JUNCTION_NODES = [
  { x: 164, y: 170 },
  { x: 228, y: 394 },
  { x: 1264, y: 152 },
  { x: 1202, y: 374 },
] as const

const SMALL_NODES = [
  { x: 132, y: 548 },
  { x: 248, y: 84 },
  { x: 136, y: 324 },
  { x: 1308, y: 548 },
  { x: 1192, y: 84 },
  { x: 1306, y: 316 },
] as const

function QrTraces() {
  return (
    <div className="hero-qr-layer hero-qr-layer--traces">
      <svg
        className="hero-qr-traces"
        viewBox="0 0 1440 620"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        {TRACE_PATHS.map((path) => (
          <Fragment key={path.d}>
            <path d={path.d} pathLength={100} className="hero-qr-trace-base" />
            {path.flow ? (
              <>
                <path
                  d={path.d}
                  pathLength={100}
                  className="hero-qr-trace-flow"
                  style={{
                    animationDuration: path.flow.duration,
                    animationDelay: path.flow.delay,
                  }}
                />
                <rect x="-2.2" y="-2.2" width="4.4" height="4.4" className="hero-qr-trace-packet">
                  <animateMotion
                    dur={path.flow.duration}
                    begin={`${Math.abs(Number.parseFloat(path.flow.delay))}s`}
                    repeatCount="indefinite"
                    path={path.d}
                  />
                </rect>
              </>
            ) : null}
          </Fragment>
        ))}

        {JUNCTION_NODES.map((node) => (
          <g key={`${node.x}-${node.y}`} transform={`translate(${node.x} ${node.y})`}>
            <rect width="12" height="12" className="hero-qr-trace-node-frame" />
            <rect x="4" y="4" width="4" height="4" className="hero-qr-trace-node-core" />
          </g>
        ))}

        {SMALL_NODES.map((node) => (
          <rect
            key={`${node.x}-${node.y}`}
            x={node.x - 2}
            y={node.y - 2}
            width="4"
            height="4"
            className="hero-qr-trace-node-core"
          />
        ))}
      </svg>
    </div>
  )
}

function QrFragmentSvg({ fragment }: { fragment: QrFragment }) {
  return (
    <svg
      viewBox={`0 0 ${fragment.size} ${fragment.size}`}
      className="hero-qr-chip__svg"
      aria-hidden="true"
      focusable="false"
    >
      {fragment.modules.map((module) => (
        <rect
          key={`${module.row}-${module.col}`}
          x={module.col + 0.08}
          y={module.row + 0.08}
          width="0.84"
          height="0.84"
          className={module.kind === 'finder' ? 'hero-qr-chip__finder' : 'hero-qr-chip__data'}
        />
      ))}
    </svg>
  )
}

function FloatingFragment({ fragment, side }: { fragment: QrFragment; side: 'left' | 'right' }) {
  return (
    <div className={`hero-qr-chip hero-qr-chip--${side}`}>
      <div className="hero-qr-chip__float">
        <div className="hero-qr-chip__tilt">
          <div className="hero-qr-chip__frame">
            <QrFragmentSvg fragment={fragment} />
            <span className="hero-qr-chip__scan" />
          </div>
        </div>
      </div>
    </div>
  )
}

export function HeroQrBackground() {
  const rootRef = useRef<HTMLDivElement>(null)
  const leftTileRef = useRef<HTMLCanvasElement>(null)
  const rightTileRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<HTMLCanvasElement>(null)
  const foregroundProbeRef = useRef<HTMLSpanElement>(null)
  const mutedProbeRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const leftTile = leftTileRef.current
    const rightTile = rightTileRef.current
    const particles = particlesRef.current
    const foregroundProbe = foregroundProbeRef.current
    const mutedProbe = mutedProbeRef.current

    if (!root || !leftTile || !rightTile || !particles || !foregroundProbe || !mutedProbe) {
      return
    }

    return createHeroQrEcosystem({
      root,
      leftTile,
      rightTile,
      particles,
      foregroundProbe,
      mutedProbe,
    })
  }, [])

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="hero-qr-root pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <div className="hero-qr-atmosphere" />
      <canvas ref={particlesRef} className="hero-qr-particles" />

      <QrTraces />

      <div className="hero-qr-layer hero-qr-layer--tiles">
        <div className="hero-qr-tile hero-qr-tile--left">
          <canvas ref={leftTileRef} className="hero-qr-tile__canvas" />
        </div>
        <div className="hero-qr-tile hero-qr-tile--right">
          <canvas ref={rightTileRef} className="hero-qr-tile__canvas" />
        </div>
      </div>

      <div className="hero-qr-layer hero-qr-layer--chips">
        <FloatingFragment fragment={LEFT_FRAGMENT} side="left" />
        <FloatingFragment fragment={RIGHT_FRAGMENT} side="right" />
      </div>

      <div className="hero-qr-scrim" />

      <span ref={foregroundProbeRef} className="text-foreground sr-only" />
      <span ref={mutedProbeRef} className="text-muted-foreground sr-only" />
    </div>
  )
}
