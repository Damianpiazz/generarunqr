/**
 * GenerarUnQR - Barra de descarga
 * Formatos: PNG, SVG, PDF con tamaños y estados
 */

'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { DownloadIcon, Loader2Icon, CheckIcon, AlertCircleIcon, FileImageIcon, FileCodeIcon, FileTextIcon } from 'lucide-react'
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

const formatIcons: Record<ExportFormat, React.ReactNode> = {
  png: <FileImageIcon className="h-4 w-4" aria-hidden="true" />,
  svg: <FileCodeIcon className="h-4 w-4" aria-hidden="true" />,
  pdf: <FileTextIcon className="h-4 w-4" aria-hidden="true" />,
}

const formatDescriptions: Record<ExportFormat, string> = {
  png: 'Imagen rasterizada',
  svg: 'Vectorial escalable',
  pdf: 'Listo para imprimir A4',
}

export function DownloadBar({ preview, exporting, activeType, contrastValid, onDownload }: DownloadBarProps) {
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
        return pngSizes.map((size) => ({ value: size, label: `${size} × ${size} px` }))
      case 'pdf':
        return pdfSizes.map((size) => ({ value: size, label: `${size} mm` }))
      default:
        return []
    }
  }

  const currentSizeOptions = getSizeOptions(selectedFormat)
  const currentSizeValue = selectedFormat === 'png' ? pngSize : selectedFormat === 'pdf' ? pdfSize : undefined

  const handleFormatChange = (value: ExportFormat | null) => {
    if (value) setSelectedFormat(value)
  }

  const handleSizeChange = (value: string | null) => {
    if (!value) return
    if (selectedFormat === 'png') {
      setPngSize(parseInt(value) as PngSizePx)
    } else if (selectedFormat === 'pdf') {
      setPdfSize(parseInt(value) as PdfSizeMm)
    }
  }

  return (
    <div
      className={cn(
        'space-y-3 rounded-xl border border-border p-4',
        'bg-card',
        exporting.error && 'border-destructive/50 bg-destructive/5'
      )}
    >
      <div className="flex items-center justify-between">
        <h3 className="text-heading-sm font-semibold text-foreground">Descargar</h3>
        {exporting.error && (
          <span className="text-xs text-destructive flex items-center gap-1">
            <AlertCircleIcon className="h-3 w-3" aria-hidden="true" />
            {exporting.error}
          </span>
        )}
      </div>

      <div className="space-y-3">
        {/* Selector de formato */}
        <div>
          <label htmlFor="format-select" className="text-label-sm font-medium text-foreground mb-1.5 block">
            Formato
          </label>
          <Select value={selectedFormat} onValueChange={handleFormatChange} disabled={isExporting}>
            <SelectTrigger id="format-select" className="w-full" disabled={isExporting}>
              <SelectValue placeholder="Selecciona formato" />
            </SelectTrigger>
            <SelectContent>
              {(['png', 'svg', 'pdf'] as ExportFormat[]).map((format) => (
                <SelectItem key={format} value={format}>
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg flex items-center justify-center bg-muted">
                      {formatIcons[format]}
                    </div>
                    <div className="text-left">
                      <p className="font-medium">{formatLabels[format]}</p>
                      <p className="text-xs text-muted-foreground">{formatDescriptions[format]}</p>
                    </div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Selector de tamaño (según formato) */}
        {currentSizeOptions.length > 0 && (
          <div>
            <label htmlFor="size-select" className="text-label-sm font-medium text-foreground mb-1.5 block">
              Tamaño
            </label>
            <Select
              value={currentSizeValue?.toString() || ''}
              onValueChange={handleSizeChange}
              disabled={isExporting}
            >
              <SelectTrigger id="size-select" className="w-full" disabled={isExporting}>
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
          </div>
        )}

        {/* Botón de descarga */}
        <Button
          onClick={handleDownload}
          disabled={!canDownload || isExporting}
          className="w-full justify-center gap-2"
          size="lg"
        >
          {isExporting ? (
            <>
              <Loader2Icon className="h-5 w-5 animate-spin" aria-hidden="true" />
              {exporting.format ? `Generando ${formatLabels[exporting.format]}...` : 'Generando...'}
            </>
          ) : (
            <>
              <DownloadIcon className="h-5 w-5" aria-hidden="true" />
              Descargar {formatLabels[selectedFormat]}
              {currentSizeValue && ` · ${currentSizeValue}${selectedFormat === 'pdf' ? ' mm' : ' px'}`}
            </>
          )}
        </Button>

        {/* Estados de contraste y advertencias */}
        {!contrastValid && isReady && (
          <p className="text-xs text-destructive text-center" role="alert">
            Descarga bloqueada: contraste insuficiente. Ajusta los colores en el panel de personalización.
          </p>
        )}

        {!isReady && (
          <p className="text-xs text-muted-foreground text-center">
            Completa el formulario para habilitar la descarga
          </p>
        )}
      </div>
    </div>
  )
}