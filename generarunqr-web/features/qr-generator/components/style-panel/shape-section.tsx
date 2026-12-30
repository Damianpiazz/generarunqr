'use client'

import { useId } from 'react'
import { cn } from '@/lib/utils'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import type { QrStyle } from '@/features/qr-generator/domain'
import {
  cornerStyleLabels,
  cornerStyles,
  modulePatternLabels,
  modulePatterns,
} from '@/features/qr-generator/domain'
import { StyleOptionPreview } from './style-option-preview'

interface ShapeSectionProps {
  style: QrStyle
  onStyleChange: (style: Partial<QrStyle>) => void
}

export function ShapeSection({ style, onStyleChange }: ShapeSectionProps) {
  const patternLabelId = useId()
  const cornerLabelId = useId()

  return (
    <section className="space-y-4">
      <h4 className="text-label-lg text-foreground font-medium">Forma de los módulos</h4>

      <FieldGroup>
        <Field>
          <FieldLabel id={patternLabelId}>Patrón de módulos</FieldLabel>
          <div
            className="grid grid-cols-4 gap-2"
            role="radiogroup"
            aria-labelledby={patternLabelId}
          >
            {modulePatterns.map((pattern) => {
              const isSelected = style.pattern === pattern
              return (
                <button
                  key={pattern}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => onStyleChange({ pattern })}
                  className={cn(
                    'bg-background flex flex-col items-center gap-2 rounded-lg border-2 p-2 transition-colors',
                    'focus-visible:ring-ring focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none',
                    isSelected ? 'border-primary' : 'border-border hover:border-border-strong',
                  )}
                >
                  <StyleOptionPreview
                    pattern={pattern}
                    corner={style.corner}
                    foreground={style.foreground}
                    background={style.background}
                  />
                  <span className="text-foreground text-xs">{modulePatternLabels[pattern]}</span>
                </button>
              )
            })}
          </div>
        </Field>

        <Field>
          <FieldLabel id={cornerLabelId}>Estilo de esquinas</FieldLabel>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-labelledby={cornerLabelId}>
            {cornerStyles.map((corner) => {
              const isSelected = style.corner === corner
              return (
                <button
                  key={corner}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => onStyleChange({ corner })}
                  className={cn(
                    'bg-background flex flex-col items-center gap-2 rounded-lg border-2 p-2 transition-colors',
                    'focus-visible:ring-ring focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none',
                    isSelected ? 'border-primary' : 'border-border hover:border-border-strong',
                  )}
                >
                  <StyleOptionPreview
                    pattern={style.pattern}
                    corner={corner}
                    foreground={style.foreground}
                    background={style.background}
                  />
                  <span className="text-foreground text-xs">{cornerStyleLabels[corner]}</span>
                </button>
              )
            })}
          </div>
        </Field>
      </FieldGroup>
    </section>
  )
}
