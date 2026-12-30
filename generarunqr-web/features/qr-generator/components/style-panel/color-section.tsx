'use client'

import { useId } from 'react'
import { cn } from '@/lib/utils'
import { Input } from '@/components/ui/input'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import type { ContrastResult, HexColor, QrStyle } from '@/features/qr-generator/domain'
import { colorPresets, presetIds } from '@/features/qr-generator/domain'
import { isValidHexColor } from './style-panel-helpers'

interface ColorSectionProps {
  style: QrStyle
  contrastWarning: ContrastResult | null
  onStyleChange: (style: Partial<QrStyle>) => void
}

interface ColorFieldProps {
  id: string
  label: string
  value: HexColor
  placeholder: string
  colorInputLabel: string
  contrastWarning: ContrastResult | null
  onValueChange: (value: string) => void
}

function ColorField({
  id,
  label,
  value,
  placeholder,
  colorInputLabel,
  contrastWarning,
  onValueChange,
}: ColorFieldProps) {
  const contrastError = contrastWarning?.blocksDownload ? contrastWarning : null

  return (
    <Field data-invalid={!!contrastError}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div className="flex items-center gap-2">
        <Input
          id={id}
          type="text"
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          placeholder={placeholder}
          maxLength={7}
          pattern="#[0-9a-fA-F]{6}"
          className="w-28 font-mono text-sm"
          aria-invalid={!!contrastError}
          aria-describedby={contrastError ? `${id}-error` : undefined}
        />
        <input
          type="color"
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          className="border-border h-8 w-8 cursor-pointer rounded-lg border"
          aria-label={colorInputLabel}
        />
      </div>
      {contrastError && (
        <FieldError id={`${id}-error`}>
          Contraste insuficiente ({contrastError.ratio.toFixed(1)}:1). Ajusta los colores.
        </FieldError>
      )}
    </Field>
  )
}

export function ColorSection({ style, contrastWarning, onStyleChange }: ColorSectionProps) {
  const foregroundId = useId()
  const backgroundId = useId()

  const handleColorChange = (field: 'foreground' | 'background', value: string) => {
    if (isValidHexColor(value)) {
      onStyleChange({ [field]: value as HexColor })
    }
  }

  const handlePresetClick = (presetId: keyof typeof colorPresets) => {
    const preset = colorPresets[presetId]
    if (preset) {
      onStyleChange({
        foreground: preset.foreground,
        background: preset.background,
        presetId,
      })
    }
  }

  return (
    <section className="space-y-4">
      <h4 className="text-label-lg text-foreground font-medium">Colores</h4>

      <div className="space-y-2">
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Presets de color"
        >
          {presetIds.map((presetId) => {
            const preset = colorPresets[presetId]
            const isActive = style.presetId === presetId
            return (
              <button
                key={presetId}
                type="button"
                onClick={() => handlePresetClick(presetId)}
                className={cn(
                  'relative h-8 w-8 rounded-lg border-2 transition-all',
                  'focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none',
                  isActive
                    ? 'border-primary ring-primary/20 ring-2'
                    : 'border-border hover:border-border-strong',
                )}
                style={{ backgroundColor: preset.background }}
                aria-pressed={isActive}
                aria-label={preset.name}
                title={preset.name}
              >
                <span
                  className="absolute inset-0 rounded-[inherit] opacity-20"
                  style={{ backgroundColor: preset.foreground }}
                />
                {isActive && (
                  <span className="relative flex h-full w-full items-center justify-center">
                    <svg
                      className="text-primary-foreground h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={3}
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      <FieldGroup>
        <ColorField
          id={foregroundId}
          label="Color de primer plano *"
          value={style.foreground}
          placeholder="#000000"
          colorInputLabel="Selector de color primer plano"
          contrastWarning={contrastWarning}
          onValueChange={(value) => handleColorChange('foreground', value)}
        />
        <ColorField
          id={backgroundId}
          label="Color de fondo *"
          value={style.background}
          placeholder="#FFFFFF"
          colorInputLabel="Selector de color fondo"
          contrastWarning={contrastWarning}
          onValueChange={(value) => handleColorChange('background', value)}
        />
      </FieldGroup>
    </section>
  )
}
