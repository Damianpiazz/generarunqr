'use client'

import { DownloadIcon, Loader2Icon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { ExportFormat } from '@/features/qr-generator/domain'
import { formatLabels } from './helpers'

interface DownloadButtonProps {
  selectedFormat: ExportFormat
  exportingFormat: ExportFormat | null
  canDownload: boolean
  isExporting: boolean
  mobileSizeSuffix: string
  onClick: () => void
}

export function DownloadButton({
  selectedFormat,
  exportingFormat,
  canDownload,
  isExporting,
  mobileSizeSuffix,
  onClick,
}: DownloadButtonProps) {
  return (
    <Button
      onClick={onClick}
      disabled={!canDownload || isExporting}
      className="h-12 w-full gap-2 rounded-lg text-sm font-medium md:h-10"
    >
      {isExporting ? (
        <>
          <Loader2Icon className="size-4 animate-spin" aria-hidden="true" />
          {exportingFormat ? `Generando ${formatLabels[exportingFormat]}...` : 'Generando...'}
        </>
      ) : (
        <>
          <DownloadIcon className="size-4" aria-hidden="true" />
          <span className="md:hidden">
            Descargar {formatLabels[selectedFormat]}
            {mobileSizeSuffix}
          </span>
          <span className="hidden md:inline">Descargar {formatLabels[selectedFormat]}</span>
        </>
      )}
    </Button>
  )
}
