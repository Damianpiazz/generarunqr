/**
 * GenerarUnQR - Barra de descarga
 * Formatos: PNG, SVG, PDF con tamaños y estados
 */

'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { AlertCircleIcon } from 'lucide-react'
import type { PreviewState, QrType, ExportFormat, PngSizePx, PdfSizeMm } from '../../domain'
import { DownloadButton } from './download-button'
import { DownloadFormatSelector } from './format-selector'
import { DownloadSizeSelect } from './size-select'
import { getMobileSizeSuffix, getSizeOptions, getSizeValue } from './helpers'

interface DownloadBarProps {
  preview: PreviewState
  exporting: { inProgress: boolean; format: ExportFormat | null; error: string | null }
  activeType: QrType
  contrastValid: boolean
  onDownload: (format: ExportFormat, size?: PngSizePx | PdfSizeMm) => void
}

export function DownloadBar({ preview, exporting, contrastValid, onDownload }: DownloadBarProps) {
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('png')
  const [pngSize, setPngSize] = useState<PngSizePx>(1024)
  const [pdfSize, setPdfSize] = useState<PdfSizeMm>(60)

  const isReady = preview.status === 'ready'
  const canDownload = isReady && contrastValid
  const isExporting = exporting.inProgress

  const handleDownload = () => {
    if (!canDownload || isExporting) return
    onDownload(selectedFormat, getSizeValue(selectedFormat, pngSize, pdfSize))
  }

  const currentSizeOptions = getSizeOptions(selectedFormat)
  const currentSizeValue = getSizeValue(selectedFormat, pngSize, pdfSize)

  const handleSizeChange = (value: string | null) => {
    if (!value) return
    if (selectedFormat === 'png') {
      setPngSize(parseInt(value) as PngSizePx)
    } else if (selectedFormat === 'pdf') {
      setPdfSize(parseInt(value) as PdfSizeMm)
    }
  }

  const mobileSizeSuffix = getMobileSizeSuffix(selectedFormat, currentSizeValue)

  return (
    <div
      className={cn(
        'border-border bg-card flex flex-col gap-3.5 rounded-2xl border p-4 md:p-5',
        exporting.error && 'border-destructive/50 bg-destructive/5',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-foreground text-[14px] font-semibold md:text-[15px]">Descargar</h3>
        {exporting.error ? (
          <span className="text-destructive flex items-center gap-1 text-[11px]" role="alert">
            <AlertCircleIcon className="size-3.5" aria-hidden="true" />
            {exporting.error}
          </span>
        ) : null}
      </div>

      <DownloadFormatSelector
        selectedFormat={selectedFormat}
        disabled={isExporting}
        onFormatChange={setSelectedFormat}
      />

      {currentSizeOptions.length > 0 && (
        <DownloadSizeSelect
          value={currentSizeValue}
          options={currentSizeOptions}
          disabled={isExporting}
          onValueChange={handleSizeChange}
        />
      )}

      <DownloadButton
        selectedFormat={selectedFormat}
        exportingFormat={exporting.format}
        canDownload={canDownload}
        isExporting={isExporting}
        mobileSizeSuffix={mobileSizeSuffix}
        onClick={handleDownload}
      />

      {!contrastValid && isReady && (
        <p className="text-destructive text-center text-xs" role="alert">
          Descarga bloqueada: contraste insuficiente. Ajusta los colores en el panel de
          personalización.
        </p>
      )}
    </div>
  )
}
