/**
 * GenerarUnQR - Panel de vista previa del QR
 * Estados: vacío, incompleto, inválido, desactualizado, listo, error
 */

'use client'

import { AlertCircleIcon, AlertTriangleIcon, ImageIcon } from 'lucide-react'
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
            ? 'flex size-10 items-center justify-center rounded-xl bg-destructive/10 text-destructive'
            : 'flex size-10 items-center justify-center rounded-xl bg-secondary text-muted-foreground'
        }
        aria-hidden="true"
      >
        {icon}
      </span>
      <h3 className="text-body-md font-semibold text-foreground">{title}</h3>
      <p
        className={
          destructive
            ? 'max-w-xs text-xs text-destructive'
            : 'max-w-xs text-xs text-muted-foreground'
        }
      >
        {description}
      </p>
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
            <div className="h-[240px] w-[240px] bg-background md:h-[200px] md:w-[200px]">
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
        return (
          <StateMessage
            icon={<ImageIcon className="size-5" />}
            title="Tu código QR aparecerá aquí"
            description="Elige un tipo de QR, completa los datos y el código se generará automáticamente."
          />
        )
      case 'incomplete':
        return (
          <StateMessage
            icon={<AlertCircleIcon className="size-5" />}
            title="Aún faltan datos"
            description="Completa el formulario y tu código aparecerá aquí."
          />
        )
      case 'invalid':
        return (
          <StateMessage
            icon={<AlertCircleIcon className="size-5" />}
            title="Revisa los datos"
            description="Hay algún campo pendiente de corregir."
          />
        )
      case 'stale':
        return (
          <Skeleton className="h-[240px] w-[240px] rounded-xl md:h-[200px] md:w-[200px]" />
        )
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
      className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 md:p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <h2
          id="preview-heading"
          className="text-[14px] font-semibold text-foreground md:text-[13px]"
        >
          <span className="md:hidden">Tu código QR</span>
          <span className="hidden md:inline">Vista previa</span>
        </h2>
      </div>

      <div
        className="flex w-full flex-col items-center justify-center rounded-xl bg-secondary/50 p-4 md:p-6"
        role="img"
        aria-label={`Vista previa del código QR ${label}`}
      >
        {renderStageContent()}
      </div>

    </section>
  )
}
