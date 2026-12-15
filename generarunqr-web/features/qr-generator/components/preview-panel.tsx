/**
 * GenerarUnQR - Panel de vista previa del QR
 * Estados: vacío, incompleto, inválido, desactualizado, listo, error
 */

'use client'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { AlertCircleIcon, CheckCircleIcon, Loader2Icon, ImageIcon, AlertTriangleIcon } from 'lucide-react'
import type { PreviewState, QrType } from '../domain'

interface PreviewPanelProps {
  preview: PreviewState
  activeType: QrType
}

const typeLabels: Record<QrType, string> = {
  url: 'Enlace',
  wifi: 'WiFi',
  whatsapp: 'WhatsApp',
  phone: 'Teléfono',
  text: 'Texto',
  email: 'Email',
  vcard: 'vCard',
}

const typeIcons: Record<QrType, React.ReactNode> = {
  url: (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  ),
  wifi: (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
      <path d="M12 20a8 8 0 0 1-.44-1.79" />
      <path d="M5 12.55a11 11 0 0 1 .5-.7" />
      <path d="M19 12.55a11 11 0 0 0-.5-.7" />
    </svg>
  ),
  whatsapp: (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  ),
  phone: (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  ),
  text: (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
      <polyline points="4 7 4 4 20 4 20 7" />
      <line x1="9" x2="15" y1="20" y2="20" />
      <line x1="12" x2="12" y1="4" y2="20" />
    </svg>
  ),
  email: (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  ),
  vcard: (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
}

export function PreviewPanel({ preview, activeType }: PreviewPanelProps) {
  const label = typeLabels[activeType]
  const icon = typeIcons[activeType]

  const renderEmpty = () => (
    <div className="flex flex-col items-center justify-center h-full min-h-[280px] text-center p-6">
      <div className="h-16 w-16 rounded-xl bg-muted flex items-center justify-center mb-4">
        <ImageIcon className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
      </div>
      <h3 className="text-heading-sm font-semibold text-foreground mb-2">Tu código QR aparecerá aquí</h3>
      <p className="text-body-md text-muted-foreground max-w-xs">
        Elige un tipo de QR, completa los datos y el código se generará automáticamente.
      </p>
    </div>
  )

  const renderIncomplete = () => (
    <div className="flex flex-col items-center justify-center h-full min-h-[280px] text-center p-6">
      <div className="h-16 w-16 rounded-xl bg-muted flex items-center justify-center mb-4">
        <AlertCircleIcon className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
      </div>
      <h3 className="text-heading-sm font-semibold text-foreground mb-2">Faltan datos por completar</h3>
      <p className="text-body-md text-muted-foreground max-w-xs">
        Completa los campos obligatorios del formulario para generar el QR.
      </p>
    </div>
  )

  const renderInvalid = () => (
    <div className="flex flex-col items-center justify-center h-full min-h-[280px] text-center p-6">
      <div className="h-16 w-16 rounded-xl bg-destructive/10 flex items-center justify-center mb-4">
        <AlertTriangleIcon className="h-8 w-8 text-destructive" aria-hidden="true" />
      </div>
      <h3 className="text-heading-sm font-semibold text-foreground mb-2">Datos inválidos</h3>
      <p className="text-body-md text-muted-foreground max-w-xs">
        Corrige los errores marcados en el formulario para generar el QR.
      </p>
    </div>
  )

  const renderStale = () => (
    <div className="relative flex flex-col items-center justify-center h-full min-h-[280px] text-center p-6">
      <div className="absolute inset-0 bg-background/80 rounded-xl" />
      <div className="relative flex flex-col items-center gap-4">
        <div className="h-48 w-48 rounded-xl bg-muted flex items-center justify-center opacity-50">
          <AlertTriangleIcon className="h-10 w-10 text-muted-foreground" aria-hidden="true" />
        </div>
        <div className="max-w-xs">
          <h3 className="text-heading-sm font-semibold text-foreground mb-2">QR desactualizado</h3>
          <p className="text-body-md text-muted-foreground">
            Los datos han cambiado. Corrige el formulario para regenerar el código.
          </p>
        </div>
      </div>
    </div>
  )

  const renderReady = () => {
    const readyPreview = preview as Extract<PreviewState, { status: 'ready' }>
    return (
      <div className="relative flex flex-col items-center gap-4">
        <div className="relative h-48 w-48 rounded-xl bg-white p-4" style={{ backgroundColor: 'var(--background)' }}>
          <img
            src={readyPreview.svg}
            alt={`Código QR tipo ${label}`}
            className="h-full w-full rounded-lg"
            decoding="async"
          />
          <div className="absolute -bottom-2 right-2 flex items-center gap-1 px-2 py-1 rounded-full bg-green-100 text-green-800 text-xs font-medium">
            <CheckCircleIcon className="h-3 w-3" aria-hidden="true" />
            Listo
          </div>
        </div>
        <div className="text-center">
          <p className="text-label-md font-medium text-foreground">{label}</p>
          <p className="text-caption text-muted-foreground">
            Generado: {new Date(readyPreview.generatedAt).toLocaleTimeString()}
          </p>
        </div>
      </div>
    )
  }

  const renderError = () => {
    const errorPreview = preview as Extract<PreviewState, { status: 'error' }>
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[280px] text-center p-6">
        <div className="h-16 w-16 rounded-xl bg-destructive/10 flex items-center justify-center mb-4">
          <AlertTriangleIcon className="h-8 w-8 text-destructive" aria-hidden="true" />
        </div>
        <h3 className="text-heading-sm font-semibold text-foreground mb-2">Error al generar</h3>
        <p className="text-body-md text-destructive max-w-xs">{errorPreview.error.message}</p>
        <p className="text-body-md text-muted-foreground max-w-xs mt-2">Corrige los datos e inténtalo de nuevo.</p>
      </div>
    )
  }

  const renderLoading = () => (
    <div className="flex flex-col items-center justify-center h-full min-h-[280px] text-center p-6">
      <Loader2Icon className="h-10 w-10 text-primary animate-spin mb-4" aria-hidden="true" />
      <p className="text-body-md text-muted-foreground">Generando código QR...</p>
    </div>
  )

  return (
    <section aria-labelledby="preview-heading" className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 id="preview-heading" className="text-heading-sm font-semibold text-foreground">
          Vista previa
        </h2>
        <span className="text-caption text-muted-foreground">{label}</span>
      </div>

      <div
        className={cn(
          'relative rounded-xl border border-border overflow-hidden transition-all',
          'bg-background'
        )}
        role="img"
        aria-label={`Vista previa del código QR ${label}`}
      >
        {preview.status === 'idle' && renderEmpty()}
        {preview.status === 'incomplete' && renderIncomplete()}
        {preview.status === 'invalid' && renderInvalid()}
        {preview.status === 'stale' && renderStale()}
        {preview.status === 'ready' && renderReady()}
        {preview.status === 'error' && renderError()}
        {/* No mostramos loading aquí, el estado ready aparece rápido */}
      </div>

      {/* Acciones rápidas en vista previa */}
      {preview.status === 'ready' && (
        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <ImageIcon className="h-4 w-4" aria-hidden="true" />
            <span>Escanea para probar</span>
          </div>
          <span className="text-xs font-mono text-muted-foreground">
            {preview.content.type} · ECC {preview.content.type === 'vcard' ? 'M' : 'M'}
          </span>
        </div>
      )}
    </section>
  )
}