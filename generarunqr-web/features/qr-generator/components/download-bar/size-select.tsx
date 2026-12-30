'use client'

import type { PdfSizeMm, PngSizePx } from '@/features/qr-generator/domain'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { SizeOption } from './helpers'

interface DownloadSizeSelectProps {
  value: PngSizePx | PdfSizeMm | undefined
  options: SizeOption[]
  disabled: boolean
  onValueChange: (value: string | null) => void
}

export function DownloadSizeSelect({
  value,
  options,
  disabled,
  onValueChange,
}: DownloadSizeSelectProps) {
  return (
    <Select value={value?.toString() ?? ''} onValueChange={onValueChange} disabled={disabled}>
      <SelectTrigger
        id="size-select"
        aria-label="Tamaño de descarga"
        className="border-border bg-background text-foreground h-[38px] w-full justify-center gap-1.5 rounded-lg px-3.5 text-[13px] font-medium"
      >
        <SelectValue placeholder="Selecciona tamaño" />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value.toString()}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
