'use client'

import { AlertTriangleIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ContrastResult } from '@/features/qr-generator/domain'

interface ContrastAlertProps {
  warning: ContrastResult
}

export function ContrastAlert({ warning }: ContrastAlertProps) {
  return (
    <div
      className={cn(
        'relative rounded-lg border p-3 text-sm',
        warning.blocksDownload
          ? 'bg-destructive/10 border-destructive/50 text-destructive'
          : 'bg-muted/50 border-border text-muted-foreground',
      )}
      role="alert"
    >
      <div className="flex items-start gap-2">
        <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <div>
          {warning.blocksDownload ? (
            <>
              <p className="font-medium">Contraste crítico: {warning.ratio.toFixed(1)}:1</p>
              <p className="mt-0.5 text-xs">
                {warning.foregroundLighter
                  ? 'El primer plano es más claro que el fondo.'
                  : 'Ratio por debajo de 3:1. La descarga está bloqueada.'}
              </p>
            </>
          ) : (
            <>
              <p className="font-medium">Contraste bajo: {warning.ratio.toFixed(1)}:1</p>
              <p className="mt-0.5 text-xs">
                No cumple WCAG AA (4.5:1). Verifica la legibilidad antes de imprimir.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
