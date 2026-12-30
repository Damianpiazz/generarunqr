/**
 * GenerarUnQR - Panel de vista previa del QR
 * Estados: vacío, incompleto, inválido, desactualizado, listo, error
 */

'use client'

import { AlertTriangleIcon } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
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

function StateMessage({
  icon,
  title,
  description,
  destructive = false,
}: {
  icon: React.ReactNode
  title: string
  description: string
  destructive?: boolean
}) {
  return (
    <div className="flex h-[240px] w-full flex-col items-center justify-center gap-2 px-4 text-center md:h-[200px]">
      <span
        className={
          destructive
            ? 'bg-destructive/10 text-destructive flex size-10 items-center justify-center rounded-xl'
            : 'bg-secondary text-muted-foreground flex size-10 items-center justify-center rounded-xl'
        }
        aria-hidden="true"
      >
        {icon}
      </span>
      <h3 className="text-body-md text-foreground font-semibold">{title}</h3>
      <p
        className={
          destructive
            ? 'text-destructive max-w-xs text-xs'
            : 'text-muted-foreground max-w-xs text-xs'
        }
      >
        {description}
      </p>
    </div>
  )
}

function PlaceholderQr() {
  return (
    <div className="bg-secondary h-[200px] w-[200px] rounded-xl p-3 md:h-[160px] md:w-[160px] md:p-2.5">
      <svg
        viewBox="0 0 210 210"
        fill="currentColor"
        className="text-muted-foreground/35 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id="preview-placeholder-modules"
            width="50"
            height="50"
            patternUnits="userSpaceOnUse"
          >
            <rect x="0" y="0" width="10" height="10" />
            <rect x="20" y="0" width="10" height="10" />
            <rect x="40" y="10" width="10" height="10" />
            <rect x="10" y="20" width="10" height="10" />
            <rect x="30" y="20" width="10" height="10" />
            <rect x="0" y="30" width="10" height="10" />
            <rect x="20" y="40" width="10" height="10" />
            <rect x="40" y="40" width="10" height="10" />
          </pattern>
        </defs>
        <rect width="210" height="210" fill="url(#preview-placeholder-modules)" />
        <rect x="70" y="60" width="10" height="10" />
        <rect x="90" y="60" width="10" height="10" />
        <rect x="110" y="60" width="10" height="10" />
        <rect x="130" y="60" width="10" height="10" />
        <rect x="60" y="70" width="10" height="10" />
        <rect x="60" y="90" width="10" height="10" />
        <rect x="60" y="110" width="10" height="10" />
        <rect x="60" y="130" width="10" height="10" />
        {[
          [0, 0],
          [140, 0],
          [0, 140],
        ].map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <rect x={x} y={y} width="70" height="70" fill="currentColor" />
            <rect x={x + 10} y={y + 10} width="50" height="50" fill="var(--secondary)" />
            <rect x={x + 20} y={y + 20} width="30" height="30" fill="currentColor" />
          </g>
        ))}
      </svg>
    </div>
  )
}

function PlaceholderMessage() {
  return (
    <div className="flex h-[240px] w-full flex-col items-center justify-center gap-3 px-4 text-center md:h-[200px]">
      <PlaceholderQr />
      <p className="text-muted-foreground text-xs">Tu código QR aparecerá aquí</p>
    </div>
  )
}

export function PreviewPanel({ preview, activeType }: PreviewPanelProps) {
  const label = typeLabels[activeType]

  const renderStageContent = () => {
    switch (preview.status) {
      case 'ready':
        return (
          <div className="flex flex-col items-center gap-3 md:gap-4">
            <div className="bg-background h-[240px] w-[240px] md:h-[200px] md:w-[200px]">
              <img
                src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(preview.svg)}`}
                alt={`Código QR tipo ${label}`}
                className="h-full w-full"
                decoding="async"
              />
            </div>
          </div>
        )
      case 'idle':
      case 'incomplete':
      case 'invalid':
        return <PlaceholderMessage />
      case 'stale':
        return <Skeleton className="h-[240px] w-[240px] rounded-xl md:h-[200px] md:w-[200px]" />
      case 'error':
        return (
          <StateMessage
            icon={<AlertTriangleIcon className="size-5" />}
            title="Error al generar"
            description={preview.error.message}
            destructive
          />
        )
    }
  }

  return (
    <section
      aria-labelledby="preview-heading"
      className="border-border bg-card flex flex-col gap-4 rounded-2xl border p-4 md:p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <h2
          id="preview-heading"
          className="text-foreground text-[14px] font-semibold md:text-[13px]"
        >
          <span className="md:hidden">Tu código QR</span>
          <span className="hidden md:inline">Vista previa</span>
        </h2>
      </div>

      <div
        className="bg-secondary/50 flex w-full flex-col items-center justify-center rounded-xl p-4 md:p-6"
        role="img"
        aria-label={`Vista previa del código QR ${label}`}
      >
        {renderStageContent()}
      </div>
    </section>
  )
}
