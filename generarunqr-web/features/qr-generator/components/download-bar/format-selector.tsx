'use client'

import { cn } from '@/lib/utils'
import type { ExportFormat } from '@/features/qr-generator/domain'
import { formatLabels, formats } from './helpers'

interface DownloadFormatSelectorProps {
  selectedFormat: ExportFormat
  disabled: boolean
  onFormatChange: (format: ExportFormat) => void
}

export function DownloadFormatSelector({
  selectedFormat,
  disabled,
  onFormatChange,
}: DownloadFormatSelectorProps) {
  return (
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
            onClick={() => onFormatChange(format)}
            disabled={disabled}
            aria-pressed={isActive}
            className={cn(
              'flex flex-1 items-center justify-center rounded-md text-[13px] font-medium transition-colors md:text-xs',
              'focus-visible:ring-ring focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:outline-none',
              isActive
                ? 'border-border bg-background text-foreground border'
                : 'text-muted-foreground hover:text-foreground',
              disabled && 'pointer-events-none opacity-50',
            )}
          >
            {formatLabels[format]}
          </button>
        )
      })}
    </div>
  )
}
