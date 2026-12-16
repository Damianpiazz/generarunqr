/**
 * GenerarUnQR - Barra de descarga
 * Formatos: PNG, SVG, PDF con tamaños y estados
 */

'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { AlertCircleIcon, DownloadIcon, Loader2Icon } from 'lucide-react'
import type { PreviewState, QrType, ExportFormat, PngSizePx, PdfSizeMm } from '../domain'
import { pngSizes, pdfSizes } from '../domain/style'

interface DownloadBarProps {
  preview: PreviewState
  exporting: { inProgress: boolean; format: ExportFormat | null; error: string | null }
  activeType: QrType
  contrastValid: boolean
  onDownload: (format: ExportFormat, size?: PngSizePx | PdfSizeMm) => void
}

const formatLabels: Record<ExportFormat, string> = {
  png: 'PNG',
  svg: 'SVG',
  pdf: 'PDF',
}

const formats: ExportFormat[] = ['png', 'svg', 'pdf']

export function DownloadBar({ preview, exporting, contrastValid, onDownload }: DownloadBarProps) {
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('png')
  const [pngSize, setPngSize] = useState<PngSizePx>(1024)
  const [pdfSize, setPdfSize] = useState<PdfSizeMm>(60)

  const isReady = preview.status === 'ready'
  const canDownload = isReady && contrastValid
  const isExporting = exporting.inProgress

  const handleDownload = () => {
    if (!canDownload || isExporting) return

    let size: PngSizePx | PdfSizeMm | undefined
    if (selectedFormat === 'png') {
      size = pngSize
    } else if (selectedFormat === 'pdf') {
      size = pdfSize
    }

    onDownload(selectedFormat, size)
  }

  const getSizeOptions = (format: ExportFormat) => {
    switch (format) {
      case 'png':
        return pngSizes.map((size) => ({ value: size, label: `${size} × ${size}` }))
      case 'pdf':
        return pdfSizes.map((size) => ({ value: size, label: `${size} mm` }))
      default:
        return []
    }
  }

  const currentSizeOptions = getSizeOptions(selectedFormat)
  const currentSizeValue =
    selectedFormat === 'png' ? pngSize : selectedFormat === 'pdf' ? pdfSize : undefined

  const handleSizeChange = (value: string | null) => {
    if (!value) return
    if (selectedFormat === 'png') {
      setPngSize(parseInt(value) as PngSizePx)
    } else if (selectedFormat === 'pdf') {
      setPdfSize(parseInt(value) as PdfSizeMm)
    }
  }

  const mobileSizeSuffix =
    selectedFormat === 'svg'
      ? ''
      : ` · ${currentSizeValue} ${selectedFormat === 'pdf' ? 'mm' : 'px'}`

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

      <div
        className="bg-secondary flex h-10 gap-1 rounded-lg p-1 md:h-9"
        role="group"
        aria-label="Formato de descarga"
      >
        {formats.map((format) => {
          const isActive = selectedFormat === format
          return (
            <button
              key={format}
              type="button"
              onClick={() => setSelectedFormat(format)}
              disabled={isExporting}
              aria-pressed={isActive}
              className={cn(
                'flex flex-1 items-center justify-center rounded-md text-[13px] font-medium transition-colors md:text-xs',
                'focus-visible:ring-ring focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:outline-none',
                isActive
                  ? 'border-border bg-background text-foreground border'
                  : 'text-muted-foreground hover:text-foreground',
                isExporting && 'pointer-events-none opacity-50',
              )}
            >
              {formatLabels[format]}
            </button>
          )
        })}
      </div>

      {currentSizeOptions.length > 0 && (
        <Select
          value={currentSizeValue?.toString() ?? ''}
          onValueChange={handleSizeChange}
          disabled={isExporting}
        >
          <SelectTrigger
            id="size-select"
            aria-label="Tamaño de descarga"
            className="border-border bg-background text-foreground h-[38px] w-full justify-center gap-1.5 rounded-lg px-3.5 text-[13px] font-medium"
          >
            <SelectValue placeholder="Selecciona tamaño" />
          </SelectTrigger>
          <SelectContent>
            {currentSizeOptions.map((option) => (
              <SelectItem key={option.value} value={option.value.toString()}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      <Button
        onClick={handleDownload}
        disabled={!canDownload || isExporting}
        className="h-12 w-full gap-2 rounded-lg text-sm font-medium md:h-10"
      >
        {isExporting ? (
          <>
            <Loader2Icon className="size-4 animate-spin" aria-hidden="true" />
            {exporting.format ? `Generando ${formatLabels[exporting.format]}...` : 'Generando...'}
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

      {!contrastValid && isReady && (
        <p className="text-destructive text-center text-xs" role="alert">
          Descarga bloqueada: contraste insuficiente. Ajusta los colores en el panel de
          personalización.
        </p>
      )}
    </div>
  )
}
