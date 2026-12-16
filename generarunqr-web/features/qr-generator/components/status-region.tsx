/**
 * GenerarUnQR - Región de estado con aria-live
 * Anuncia generación, error y éxito a tecnologías de asistencia
 */

'use client'

import { useEffect } from 'react'
import { cn } from '@/lib/utils'
import { useGeneratorState } from '../state'
import type { PreviewState } from '@/features/qr-generator/domain'

const statusMessages: Record<PreviewState['status'], string> = {
  idle: '',
  incomplete: 'Faltan datos por completar',
  invalid: 'Hay errores en el formulario',
  stale: 'El código QR está desactualizado',
  ready: 'Código QR generado correctamente',
  error: 'Error al generar el código QR',
}

export function StatusRegion() {
  const preview = useGeneratorState().preview
  const exporting = useGeneratorState().exporting

  // Anunciar cambios de estado de vista previa
  useEffect(() => {
    if (preview.status !== 'idle' && preview.status !== 'stale') {
      // El aria-live se encarga de anunciar
    }
  }, [preview.status])

  // Anunciar estado de exportación
  useEffect(() => {
    if (exporting.inProgress) {
      // Se anuncia via aria-live
    } else if (exporting.error) {
      // Error anunciado
    } else if (!exporting.inProgress && exporting.format) {
      // Éxito anunciado
    }
  }, [exporting.inProgress, exporting.error, exporting.format])

  // Solo renderizar si hay algo que anunciar
  if (preview.status === 'idle' && !exporting.inProgress && !exporting.error && !exporting.format) {
    return null
  }

  const message =
    preview.status !== 'idle'
      ? statusMessages[preview.status]
      : exporting.inProgress
        ? `Generando ${exporting.format}...`
        : exporting.error
          ? `Error al descargar: ${exporting.error}`
          : exporting.format
            ? `${exporting.format.toUpperCase()} descargado correctamente`
            : ''

  if (!message) return null

  return (
    <div
      className={cn(
        'sr-only',
        'fixed right-4 bottom-4 z-50',
        'max-w-[400px] min-w-[200px]',
        'rounded-lg border p-3',
        'bg-background text-foreground shadow-elevation-2',
      )}
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      {message}
    </div>
  )
}
