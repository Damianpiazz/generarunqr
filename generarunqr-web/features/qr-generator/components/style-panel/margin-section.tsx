'use client'

import { useId } from 'react'
import { Slider } from '@/components/ui/slider'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import type { MarginModules, QrStyle } from '@/features/qr-generator/domain'

interface MarginSectionProps {
  style: QrStyle
  onStyleChange: (style: Partial<QrStyle>) => void
}

export function MarginSection({ style, onStyleChange }: MarginSectionProps) {
  const marginId = useId()

  const handleMarginChange = (margin: MarginModules) => {
    onStyleChange({ marginModules: margin })
  }

  return (
    <section className="space-y-4">
      <h4 className="text-label-lg text-foreground font-medium">Zona de silencio</h4>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor={marginId}>Margen</FieldLabel>
          <div className="flex items-center gap-4">
            <Slider
              id="margin-slider"
              min={4}
              max={10}
              step={1}
              value={[style.marginModules]}
              onValueChange={(value) => handleMarginChange(value as MarginModules)}
              className="flex-1"
              aria-valuetext={`${style.marginModules} módulos`}
            />
            <div className="text-muted-foreground w-8 text-right font-mono text-sm">
              {style.marginModules}
            </div>
          </div>
        </Field>
      </FieldGroup>
    </section>
  )
}
