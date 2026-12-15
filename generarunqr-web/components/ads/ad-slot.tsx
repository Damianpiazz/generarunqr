/**
 * GenerarUnQR - Slot publicitario aislado
 * Altura reservada, carga diferida, etiqueta "Publicidad", degradación limpia
 */

'use client'

import { useEffect, useRef, useState } from 'react'
import { config } from '@/lib/config'
import { cn } from '@/lib/utils'

interface AdSlotProps {
  /** Identificador del slot (ej: 'header', 'footer', 'sidebar') */
  slotId: string
  /** Tamaño del anuncio (ej: '728x90', '320x100', 'auto') */
  adSize?: string
  /** Clases adicionales */
  className?: string
}

export function AdSlot({ slotId, adSize = 'auto', className }: AdSlotProps) {
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const adLoadedRef = useRef(false)

  // Cargar script de AdSense de forma diferida
  useEffect(() => {
    if (!config.adsEnabled) return

    // Cargar después de la primera interacción o en idle
    const loadAds = () => {
      if (adLoadedRef.current) return

      // Verificar si ya existe el script
      if (document.querySelector('script[src*="pagead2.googlesyndication.com"]')) {
        adLoadedRef.current = true
        return
      }

      const script = document.createElement('script')
      script.async = true
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${config.adsClient}`
      script.crossOrigin = 'anonymous'
      script.onload = () => {
        adLoadedRef.current = true
      }
      script.onerror = () => {
        setError(true)
      }
      document.head.appendChild(script)
    }

    // Cargar en requestIdleCallback o después de interacción
    const handleInteraction = () => {
      loadAds()
      document.removeEventListener('click', handleInteraction)
      document.removeEventListener('keydown', handleInteraction)
      document.removeEventListener('scroll', handleInteraction)
    }

    if ('requestIdleCallback' in window) {
      ;(window as Window & { requestIdleCallback?: (callback: IdleRequestCallback, options?: IdleRequestOptions) => number }).requestIdleCallback?.(loadAds, { timeout: 3000 })
    } else {
      setTimeout(loadAds, 2000)
    }

    // También cargar en primera interacción
    document.addEventListener('click', handleInteraction, { once: true, passive: true })
    document.addEventListener('keydown', handleInteraction, { once: true, passive: true })
    document.addEventListener('scroll', handleInteraction, { once: true, passive: true })

    return () => {
      document.removeEventListener('click', handleInteraction)
      document.removeEventListener('keydown', handleInteraction)
      document.removeEventListener('scroll', handleInteraction)
    }
  }, [slotId])

  // Intentar renderizar el anuncio cuando el script esté listo
  useEffect(() => {
    if (!config.adsEnabled || !loaded) return

    const container = containerRef.current
    if (!container) return

    // Limpiar contenido anterior
    container.innerHTML = ''

    // Crear elemento ins para AdSense
    const ins = document.createElement('ins')
    ins.className = 'adsbygoogle'
    ins.style.display = 'block'
    ins.style.width = '100%'
    ins.style.height = adSize === 'auto' ? 'auto' : adSize.split('x')[1] + 'px'
    ins.dataset.adClient = config.adsClient || ''
    ins.dataset.adSlot = slotId
    ins.dataset.adFormat = adSize === 'auto' ? 'auto' : adSize
    ins.dataset.fullWidthResponsive = 'true'

    container.appendChild(ins)

    // Intentar empujar el anuncio
    try {
      ;(window as Window & { adsbygoogle?: unknown[] }).adsbygoogle = (window as Window & { adsbygoogle?: unknown[] }).adsbygoogle || []
      ;(window as Window & { adsbygoogle?: unknown[] }).adsbygoogle?.push({})
      // Use setTimeout to avoid synchronous setState in effect
      setTimeout(() => setLoaded(true), 0)
    } catch {
      setTimeout(() => setError(true), 0)
    }
  }, [loaded, slotId, adSize])

  // Altura reservada según tamaño
  const getReservedHeight = () => {
    if (adSize === 'auto') return 'min-h-[90px]'
    const height = adSize.split('x')[1]
    return `min-h-[${height}px]`
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        'relative w-full rounded-lg border border-border-subtle bg-muted/30',
        'overflow-hidden transition-colors',
        getReservedHeight(),
        className
      )}
      role="complementary"
      aria-label="Espacio publicitario"
    >
      {/* Etiqueta "Publicidad" siempre visible */}
      <div className="absolute top-1 left-1 z-10 px-2 py-0.5 text-xs font-medium text-muted-foreground bg-background/80 rounded border border-border-subtle">
        Publicidad
      </div>

      {/* Contenido del anuncio o placeholder */}
      <div className="w-full h-full flex items-center justify-center">
        {loaded && !error ? (
          <div className="w-full h-full" aria-live="polite" />
        ) : (
          <div className="text-center text-muted-foreground p-4">
            {config.adsEnabled ? (
              <>
                <div className="h-6 w-6 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto mb-2" />
                <p className="text-xs">Cargando anuncio...</p>
              </>
            ) : (
              <p className="text-xs">Publicidad desactivada</p>
            )}
          </div>
        )}
      </div>

      {/* Fallback si hay error o bloqueador */}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center p-4 bg-muted/50">
          <div className="text-center text-sm text-muted-foreground">
            <p>No se pudo cargar el anuncio</p>
            <p className="text-xs mt-1">El espacio permanece reservado</p>
          </div>
        </div>
      )}
    </div>
  )
}