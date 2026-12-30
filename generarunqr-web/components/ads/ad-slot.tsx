/**
 * GenerarUnQR - Slot publicitario aislado
 * Muestra un marcador de posición etiquetado y carga AdSense solo si está activado
 */

'use client'

import { useEffect, useRef, useState } from 'react'
import { MegaphoneIcon } from 'lucide-react'
import { config } from '@/lib/config'
import { cn } from '@/lib/utils'

interface AdSlotProps {
  /** Identificador del slot (ej: 'header', 'footer', 'sidebar') */
  slotId: string
  /** Tamaño del anuncio (ej: '728x90', '320x100', 'auto') */
  adSize?: string
  /** Tamaño alternativo para móvil (ej: '320x100') */
  mobileAdSize?: string
  /** Etiqueta visible del marcador */
  label?: string
  /** Clases adicionales (dimensiones responsive) */
  className?: string
}

function formatSize(size: string) {
  const [width, height] = size.split('x')
  return width && height ? `${width} × ${height}` : size
}

// Altura reservada para evitar CLS mientras el anuncio (o su marcador) carga.
function reservedHeight(size: string): string | undefined {
  const [, height] = size.split('x')
  return height ? `${height}px` : undefined
}

export function AdSlot({
  slotId,
  adSize = 'auto',
  mobileAdSize,
  label = 'Publicidad',
  className,
}: AdSlotProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [scriptReady, setScriptReady] = useState(false)
  const [error, setError] = useState(false)
  const adsEnabled = config.adsEnabled

  useEffect(() => {
    if (!adsEnabled) return

    let cancelled = false
    let idleId: number | null = null
    let timeoutId: ReturnType<typeof setTimeout> | null = null

    const loadAds = () => {
      idleId = null
      timeoutId = null
      if (cancelled) return

      if (document.querySelector('script[src*="pagead2.googlesyndication.com"]')) {
        setScriptReady(true)
        return
      }

      const script = document.createElement('script')
      script.async = true
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${config.adsClient}`
      script.crossOrigin = 'anonymous'
      script.onload = () => {
        if (!cancelled) setScriptReady(true)
      }
      script.onerror = () => {
        if (!cancelled) setError(true)
      }
      document.head.appendChild(script)
    }

    const handleInteraction = () => loadAds()

    if ('requestIdleCallback' in window) {
      idleId =
        (
          window as Window & {
            requestIdleCallback?: (
              callback: IdleRequestCallback,
              options?: IdleRequestOptions,
            ) => number
          }
        ).requestIdleCallback?.(loadAds, { timeout: 3000 }) ?? null
    } else {
      timeoutId = setTimeout(loadAds, 2000)
    }

    document.addEventListener('click', handleInteraction, { once: true, passive: true })
    document.addEventListener('keydown', handleInteraction, { once: true, passive: true })
    document.addEventListener('scroll', handleInteraction, { once: true, passive: true })

    return () => {
      cancelled = true
      if (idleId !== null) {
        ;(
          window as Window & {
            cancelIdleCallback?: (handle: number) => void
          }
        ).cancelIdleCallback?.(idleId)
      }
      if (timeoutId !== null) {
        clearTimeout(timeoutId)
      }
      document.removeEventListener('click', handleInteraction)
      document.removeEventListener('keydown', handleInteraction)
      document.removeEventListener('scroll', handleInteraction)
    }
  }, [adsEnabled])

  useEffect(() => {
    if (!adsEnabled || !scriptReady || error) return

    const container = containerRef.current
    if (!container) return

    container.innerHTML = ''

    const ins = document.createElement('ins')
    ins.className = 'adsbygoogle'
    ins.style.display = 'block'
    ins.style.width = '100%'
    ins.style.height = '100%'
    ins.dataset.adClient = config.adsClient || ''
    ins.dataset.adSlot = slotId
    ins.dataset.adFormat = adSize === 'auto' ? 'auto' : adSize
    ins.dataset.fullWidthResponsive = 'true'

    container.appendChild(ins)

    let timeoutId: ReturnType<typeof setTimeout> | null = null
    try {
      ;(window as Window & { adsbygoogle?: unknown[] }).adsbygoogle =
        (window as Window & { adsbygoogle?: unknown[] }).adsbygoogle || []
      ;(window as Window & { adsbygoogle?: unknown[] }).adsbygoogle?.push({})
    } catch {
      timeoutId = setTimeout(() => setError(true), 0)
    }

    return () => {
      if (timeoutId !== null) {
        clearTimeout(timeoutId)
      }
      ins.remove()
    }
  }, [adsEnabled, scriptReady, error, slotId, adSize])

  const showAd = adsEnabled && scriptReady && !error

  const height = reservedHeight(adSize)

  return (
    <aside
      aria-label={label}
      style={height ? { minHeight: height } : undefined}
      className={cn(
        'border-border-strong bg-secondary text-muted-foreground relative flex flex-col items-center justify-center gap-1.5 overflow-hidden',
        className,
      )}
    >
      {showAd ? (
        <div ref={containerRef} className="h-full w-full" />
      ) : (
        <>
          <MegaphoneIcon className="text-muted-foreground/60 size-[18px]" aria-hidden="true" />
          <p className="text-[11px] font-semibold tracking-[0.88px] uppercase">{label}</p>
          {adSize !== 'auto' && (
            <p className="text-[11px]">
              {mobileAdSize ? (
                <>
                  <span className="md:hidden">{formatSize(mobileAdSize)}</span>
                  <span className="hidden md:inline">{formatSize(adSize)}</span>
                </>
              ) : (
                formatSize(adSize)
              )}
            </p>
          )}
        </>
      )}
    </aside>
  )
}
