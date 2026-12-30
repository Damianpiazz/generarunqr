'use client'

import { useEffect, useState } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import type { CornerStyle, HexColor, ModulePattern } from '@/features/qr-generator/domain'
import { defaultQrStyle } from '@/features/qr-generator/domain'

export function StyleOptionPreview({
  pattern,
  corner,
  foreground,
  background,
}: {
  pattern: ModulePattern
  corner: CornerStyle
  foreground: HexColor
  background: HexColor
}) {
  const key = `${pattern}|${corner}|${foreground}|${background}`
  const [result, setResult] = useState<{ key: string; src: string } | null>(null)

  useEffect(() => {
    let cancelled = false
    import('../../render')
      .then(({ qrCodeStylingRenderer }) =>
        qrCodeStylingRenderer.renderSvg({
          content: { type: 'text', payload: 'https://ejemplo.com' },
          style: { ...defaultQrStyle, foreground, background, pattern, corner, logo: null },
          errorCorrection: 'M',
          targetSizePx: 96,
        }),
      )
      .then((svg) => {
        if (!cancelled) {
          setResult({ key, src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` })
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [key, pattern, corner, foreground, background])

  const src = result?.key === key ? result.src : null

  return src ? (
    <img src={src} alt="" className="h-14 w-14" aria-hidden="true" />
  ) : (
    <Skeleton className="h-14 w-14 rounded-md" />
  )
}
