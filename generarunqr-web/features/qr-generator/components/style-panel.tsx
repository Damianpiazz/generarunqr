/**
 * GenerarUnQR - Panel de personalización (stub implementation for build compatibility)
 * Colores, presets, patrones, esquinas, margen, tamaño, logotipo
 */

'use client'

import { useId, useState, useRef } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldGroup,
} from '@/components/ui/field'
import { validateAndProcessLogo, getMaxLogoSize } from '@/features/qr-generator/domain'
import type { QrStyle, HexColor, ModulePattern, CornerStyle, MarginModules } from '@/features/qr-generator/domain'
import { modulePatterns, modulePatternLabels, cornerStyles, cornerStyleLabels, marginOptions, colorPresets, presetIds, defaultQrStyle } from '@/features/qr-generator/domain'
import { validateContrast, type ContrastResult } from '@/features/qr-generator/domain'
import {
  PaletteIcon,
  SquareIcon,
  CircleIcon,
  ImageIcon,
  RotateCcwIcon,
  AlertTriangleIcon,
} from 'lucide-react'

interface StylePanelProps {
  style: QrStyle
  logo: QrStyle['logo']
  onStyleChange: (style: Partial<QrStyle>) => void
  onLogoUpload: (file: File) => Promise<void>
  onLogoRemove: () => void
  onReset: () => void
  contrastWarning: ContrastResult | null
}

export function StylePanel({
  style,
  logo,
  onStyleChange,
  onLogoUpload,
  onLogoRemove,
  onReset,
  contrastWarning,
}: StylePanelProps) {
  const foregroundId = useId()
  const backgroundId = useId()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleColorChange = (field: 'foreground' | 'background', value: string) => {
    if (/^#[0-9a-fA-F]{6}$/.test(value)) {
      onStyleChange({ [field]: value as HexColor })
    }
  }

  const handlePatternChange = (pattern: ModulePattern | null) => {
    if (pattern) onStyleChange({ pattern })
  }

  const handleCornerChange = (corner: CornerStyle | null) => {
    if (corner) onStyleChange({ corner })
  }

  const handleMarginChange = (margin: MarginModules) => {
    onStyleChange({ marginModules: margin })
  }

  const handlePresetClick = (presetId: keyof typeof colorPresets) => {
    const preset = colorPresets[presetId]
    if (preset) {
      onStyleChange({
        foreground: preset.foreground,
        background: preset.background,
        presetId: presetId,
      })
    }
  }

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      try {
        await onLogoUpload(file)
      } catch (error) {
        console.error('Logo upload error:', error)
      }
      event.target.value = ''
    }
  }

  const [isDragActive, setIsDragActive] = useState(false)

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault()
    event.stopPropagation()
    setIsDragActive(true)
  }

  const handleDragLeave = (event: React.DragEvent) => {
    event.preventDefault()
    event.stopPropagation()
    setIsDragActive(false)
  }

  const handleDrop = async (event: React.DragEvent) => {
    event.preventDefault()
    event.stopPropagation()
    setIsDragActive(false)

    const file = event.dataTransfer.files[0]
    if (file) {
      try {
        await onLogoUpload(file)
      } catch (error) {
        console.error('Logo upload error:', error)
      }
    }
  }

  const handleLogoRemoveClick = () => {
    onLogoRemove()
  }

  const handleResetClick = () => {
    onReset()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-heading-sm font-semibold text-foreground">Personalizar diseño</h3>
        <Button variant="ghost" size="sm" onClick={handleResetClick}>
          <RotateCcwIcon className="mr-1.5 h-4 w-4" aria-hidden="true" />
          Restablecer
        </Button>
      </div>

      {contrastWarning && (contrastWarning.showsWarning || contrastWarning.blocksDownload) && (
        <div
          className={cn(
            'relative p-3 rounded-lg border text-sm',
            contrastWarning.blocksDownload
              ? 'bg-destructive/10 border-destructive/50 text-destructive'
              : 'bg-muted/50 border-border text-muted-foreground'
          )}
          role="alert"
        >
          <div className="flex items-start gap-2">
            <AlertTriangleIcon className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              {contrastWarning.blocksDownload ? (
                <>
                  <p className="font-medium">Contraste crítico: {contrastWarning.ratio.toFixed(1)}:1</p>
                  <p className="text-xs mt-0.5">
                    {contrastWarning.foregroundLighter
                      ? 'El primer plano es más claro que el fondo.'
                      : 'Ratio por debajo de 3:1. La descarga está bloqueada.'}
                  </p>
                </>
              ) : (
                <>
                  <p className="font-medium">Contraste bajo: {contrastWarning.ratio.toFixed(1)}:1</p>
                  <p className="text-xs mt-0.5">No cumple WCAG AA (4.5:1). Verifica la legibilidad antes de imprimir.</p>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <Separator />

      <section className="space-y-4">
        <h4 className="text-label-lg font-medium text-foreground flex items-center gap-2">
          <PaletteIcon className="h-4 w-4" aria-hidden="true" />
          Colores
        </h4>

        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap" role="group" aria-label="Presets de color">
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
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    isActive ? 'border-primary ring-2 ring-primary/20' : 'border-border hover:border-border-strong'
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
                      <svg className="h-4 w-4 text-primary-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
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
          <Field data-invalid={!!contrastWarning?.blocksDownload}>
            <FieldLabel htmlFor={foregroundId}>Color de primer plano *</FieldLabel>
            <div className="flex items-center gap-2">
              <Input
                id={foregroundId}
                type="text"
                value={style.foreground}
                onChange={(e) => handleColorChange('foreground', e.target.value)}
                placeholder="#000000"
                maxLength={7}
                pattern="#[0-9a-fA-F]{6}"
                className="w-28 font-mono text-sm"
                aria-invalid={!!contrastWarning?.blocksDownload}
                aria-describedby={!!contrastWarning?.blocksDownload ? `${foregroundId}-error` : `${foregroundId}-help`}
              />
              <input
                type="color"
                value={style.foreground}
                onChange={(e) => handleColorChange('foreground', e.target.value)}
                className="h-8 w-8 rounded-lg border border-border cursor-pointer"
                aria-label="Selector de color primer plano"
              />
            </div>
            {contrastWarning?.blocksDownload && (
              <FieldError id={`${foregroundId}-error`}>
                Contraste insuficiente ({contrastWarning.ratio.toFixed(1)}:1). Ajusta los colores.
              </FieldError>
            )}
            <FieldDescription id={`${foregroundId}-help`}>Formato #RRGGBB. También puedes usar el selector visual.</FieldDescription>
          </Field>

          <Field data-invalid={!!contrastWarning?.blocksDownload}>
            <FieldLabel htmlFor={backgroundId}>Color de fondo *</FieldLabel>
            <div className="flex items-center gap-2">
              <Input
                id={backgroundId}
                type="text"
                value={style.background}
                onChange={(e) => handleColorChange('background', e.target.value)}
                placeholder="#FFFFFF"
                maxLength={7}
                pattern="#[0-9a-fA-F]{6}"
                className="w-28 font-mono text-sm"
                aria-invalid={!!contrastWarning?.blocksDownload}
                aria-describedby={!!contrastWarning?.blocksDownload ? `${backgroundId}-error` : `${backgroundId}-help`}
              />
              <input
                type="color"
                value={style.background}
                onChange={(e) => handleColorChange('background', e.target.value)}
                className="h-8 w-8 rounded-lg border border-border cursor-pointer"
                aria-label="Selector de color fondo"
              />
            </div>
            {contrastWarning?.blocksDownload && (
              <FieldError id={`${backgroundId}-error`}>
                Contraste insuficiente ({contrastWarning.ratio.toFixed(1)}:1). Ajusta los colores.
              </FieldError>
            )}
            <FieldDescription id={`${backgroundId}-help`}>Formato #RRGGBB. También puedes usar el selector visual.</FieldDescription>
          </Field>
        </FieldGroup>
      </section>

      <Separator />

      <section className="space-y-4">
        <h4 className="text-label-lg font-medium text-foreground flex items-center gap-2">
          <SquareIcon className="h-4 w-4" aria-hidden="true" />
          Forma de los módulos
        </h4>

        <FieldGroup>
          <Field>
            <FieldLabel>Patrón de módulos</FieldLabel>
            <Select
              value={style.pattern}
              onValueChange={handlePatternChange}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {modulePatterns.map((pattern) => (
                  <SelectItem key={pattern} value={pattern}>
                    {modulePatternLabels[pattern]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldDescription>Apariencia de los módulos de datos del QR.</FieldDescription>
          </Field>

          <Field>
            <FieldLabel>Estilo de esquinas</FieldLabel>
            <Select
              value={style.corner}
              onValueChange={handleCornerChange}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {cornerStyles.map((corner) => (
                  <SelectItem key={corner} value={corner}>
                    {cornerStyleLabels[corner]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldDescription>Forma de los tres marcadores de posición (esquinas).</FieldDescription>
          </Field>
        </FieldGroup>
      </section>

      <Separator />

      <section className="space-y-4">
        <h4 className="text-label-lg font-medium text-foreground">Zona de silencio</h4>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor={useId()}>Módulos de margen</FieldLabel>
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
              <div className="w-16 text-right text-sm font-mono text-muted-foreground">
                {style.marginModules} módulos
              </div>
            </div>
            <FieldDescription>Mínimo 4 módulos (estándar ISO). Valores mayores mejoran la legibilidad en impresiones pequeñas.</FieldDescription>
          </Field>
        </FieldGroup>
      </section>

      <Separator />

      <section className="space-y-4">
        <h4 className="text-label-lg font-medium text-foreground flex items-center gap-2">
          <ImageIcon className="h-4 w-4" aria-hidden="true" />
          Logotipo
        </h4>

        {logo ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg border border-border bg-muted/50">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg border border-border bg-background flex items-center justify-center overflow-hidden">
                  <img
                    src={logo.dataUrl}
                    alt=""
                    className="h-full w-full object-contain"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">Logotipo cargado</p>
                  <p className="text-xs text-muted-foreground">
                    {logo.width}×{logo.height} px · {logo.kind.toUpperCase()} · {(logo.bytes / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
              <Button variant="destructive" size="sm" onClick={handleLogoRemoveClick}>
                Eliminar
              </Button>
            </div>
            <div className="p-3 rounded-lg bg-primary/5 border border-primary/20 text-sm text-primary">
              <p className="font-medium">Corrección de errores: Nivel H (activado por logotipo)</p>
              <p>El logotipo ocupa ≤ 20% del área del QR. Si el QR no se lee, reduce el tamaño del logotipo o quítalo.</p>
            </div>
          </div>
        ) : (
          <div
            className={cn(
              'relative rounded-lg border-2 p-6 text-center transition-colors',
              'border-dashed',
              isDragActive ? 'border-primary bg-primary/5' : 'border-border hover:border-border-strong'
            )}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              aria-label="Seleccionar archivo de logotipo"
            />
            <div className="relative flex flex-col items-center gap-3">
              <ImageIcon className="h-12 w-12 text-muted-foreground" aria-hidden="true" />
              <div>
                <p className="text-label-lg font-medium text-foreground">Arrastra tu logotipo aquí</p>
                <p className="text-sm text-muted-foreground">o haz clic para seleccionar</p>
              </div>
              <p className="text-xs text-muted-foreground">
                PNG, JPEG o WebP · Máx. 1 MB · Máx. 1024×1024 px · Área ≤ 20% del QR
              </p>
            </div>
          </div>
        )}

        <FieldDescription>
          El logotipo se centra y fuerza corrección de errores H. Se recodifica a PNG para seguridad.
        </FieldDescription>
      </section>

      <Separator />

      <section className="space-y-4">
        <h4 className="text-label-lg font-medium text-foreground">Tamaño de exportación</h4>
        <p className="text-sm text-muted-foreground">El tamaño se aplica al descargar. El SVG es vectorial y escalable.</p>
      </section>
    </div>
  )
}