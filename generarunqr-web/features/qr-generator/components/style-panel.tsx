/**
 * GenerarUnQR - Panel de personalización (stub implementation for build compatibility)
 * Colores, presets, patrones, esquinas, margen, tamaño, logotipo
 */

'use client'

import { useEffect, useId, useState, useRef } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Field, FieldLabel, FieldError, FieldGroup } from '@/components/ui/field'
import type {
  QrStyle,
  HexColor,
  ModulePattern,
  CornerStyle,
  MarginModules,
} from '@/features/qr-generator/domain'
import {
  modulePatterns,
  modulePatternLabels,
  cornerStyles,
  cornerStyleLabels,
  marginOptions,
  colorPresets,
  presetIds,
  defaultQrStyle,
} from '@/features/qr-generator/domain'
import { validateContrast, type ContrastResult } from '@/features/qr-generator/domain'
import { ImageIcon, RotateCcwIcon, AlertTriangleIcon } from 'lucide-react'

function StyleOptionPreview({
  pattern,
  corner,
  foreground,
  background,
}: {
  pattern: ModulePattern
  corner: CornerStyle
  foreground: HexColor
  background: HexColor
}) {
  const key = `${pattern}|${corner}|${foreground}|${background}`
  const [result, setResult] = useState<{ key: string; src: string } | null>(null)

  useEffect(() => {
    let cancelled = false
    import('../render')
      .then(({ qrCodeStylingRenderer }) =>
        qrCodeStylingRenderer.renderSvg({
          content: { type: 'text', payload: 'https://ejemplo.com' },
          style: { ...defaultQrStyle, foreground, background, pattern, corner, logo: null },
          errorCorrection: 'M',
          targetSizePx: 96,
        }),
      )
      .then((svg) => {
        if (!cancelled) {
          setResult({ key, src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` })
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [key, pattern, corner, foreground, background])

  const src = result?.key === key ? result.src : null

  return src ? (
    <img src={src} alt="" className="h-14 w-14" aria-hidden="true" />
  ) : (
    <Skeleton className="h-14 w-14 rounded-md" />
  )
}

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
  const marginId = useId()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [logoError, setLogoError] = useState<{ code: string; message: string } | null>(null)

  const handleColorChange = (field: 'foreground' | 'background', value: string) => {
    if (/^#[0-9a-fA-F]{6}$/.test(value)) {
      onStyleChange({ [field]: value as HexColor })
    }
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
      setLogoError(null)
      try {
        await onLogoUpload(file)
      } catch (error) {
        if (error && typeof error === 'object' && 'code' in error && 'message' in error) {
          setLogoError(error as { code: string; message: string })
        } else {
          setLogoError({ code: 'UNKNOWN', message: 'Error al subir el logotipo' })
        }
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
      setLogoError(null)
      try {
        await onLogoUpload(file)
      } catch (error) {
        if (error && typeof error === 'object' && 'code' in error && 'message' in error) {
          setLogoError(error as { code: string; message: string })
        } else {
          setLogoError({ code: 'UNKNOWN', message: 'Error al subir el logotipo' })
        }
      }
    }
  }

  const handleLogoRemoveClick = () => {
    setLogoError(null)
    onLogoRemove()
  }

  const handleResetClick = () => {
    setLogoError(null)
    onReset()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-heading-sm text-foreground font-semibold">Personalizar diseño</h3>
        <Button variant="ghost" size="sm" onClick={handleResetClick}>
          <RotateCcwIcon className="mr-1.5 h-4 w-4" aria-hidden="true" />
          Restablecer
        </Button>
      </div>

      {contrastWarning && (contrastWarning.showsWarning || contrastWarning.blocksDownload) && (
        <div
          className={cn(
            'relative rounded-lg border p-3 text-sm',
            contrastWarning.blocksDownload
              ? 'bg-destructive/10 border-destructive/50 text-destructive'
              : 'bg-muted/50 border-border text-muted-foreground',
          )}
          role="alert"
        >
          <div className="flex items-start gap-2">
            <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div>
              {contrastWarning.blocksDownload ? (
                <>
                  <p className="font-medium">
                    Contraste crítico: {contrastWarning.ratio.toFixed(1)}:1
                  </p>
                  <p className="mt-0.5 text-xs">
                    {contrastWarning.foregroundLighter
                      ? 'El primer plano es más claro que el fondo.'
                      : 'Ratio por debajo de 3:1. La descarga está bloqueada.'}
                  </p>
                </>
              ) : (
                <>
                  <p className="font-medium">
                    Contraste bajo: {contrastWarning.ratio.toFixed(1)}:1
                  </p>
                  <p className="mt-0.5 text-xs">
                    No cumple WCAG AA (4.5:1). Verifica la legibilidad antes de imprimir.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <Separator />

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
                aria-describedby={
                  !!contrastWarning?.blocksDownload ? `${foregroundId}-error` : undefined
                }
              />
              <input
                type="color"
                value={style.foreground}
                onChange={(e) => handleColorChange('foreground', e.target.value)}
                className="border-border h-8 w-8 cursor-pointer rounded-lg border"
                aria-label="Selector de color primer plano"
              />
            </div>
            {contrastWarning?.blocksDownload && (
              <FieldError id={`${foregroundId}-error`}>
                Contraste insuficiente ({contrastWarning.ratio.toFixed(1)}:1). Ajusta los colores.
              </FieldError>
            )}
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
                aria-describedby={
                  !!contrastWarning?.blocksDownload ? `${backgroundId}-error` : undefined
                }
              />
              <input
                type="color"
                value={style.background}
                onChange={(e) => handleColorChange('background', e.target.value)}
                className="border-border h-8 w-8 cursor-pointer rounded-lg border"
                aria-label="Selector de color fondo"
              />
            </div>
            {contrastWarning?.blocksDownload && (
              <FieldError id={`${backgroundId}-error`}>
                Contraste insuficiente ({contrastWarning.ratio.toFixed(1)}:1). Ajusta los colores.
              </FieldError>
            )}
          </Field>
        </FieldGroup>
      </section>

      <Separator />

      <section className="space-y-4">
        <h4 className="text-label-lg text-foreground font-medium">Forma de los módulos</h4>

        <FieldGroup>
          <Field>
            <FieldLabel id={`${foregroundId}-pattern`}>Patrón de módulos</FieldLabel>
            <div
              className="grid grid-cols-4 gap-2"
              role="radiogroup"
              aria-labelledby={`${foregroundId}-pattern`}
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
            <FieldLabel id={`${foregroundId}-corner`}>Estilo de esquinas</FieldLabel>
            <div
              className="grid grid-cols-3 gap-2"
              role="radiogroup"
              aria-labelledby={`${foregroundId}-corner`}
            >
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

      <Separator />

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

      <Separator />

      <section className="space-y-4">
        <h4 className="text-label-lg text-foreground font-medium">Logotipo</h4>

        {logo ? (
          <div className="space-y-3">
            <div className="border-border bg-muted/50 flex items-center justify-between rounded-lg border p-3">
              <div className="flex items-center gap-3">
                <div className="border-border bg-background flex h-12 w-12 items-center justify-center overflow-hidden rounded-lg border">
                  <img
                    src={logo.dataUrl}
                    alt=""
                    className="h-full w-full object-contain"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <p className="text-foreground text-sm font-medium">Logotipo cargado</p>
                  <p className="text-muted-foreground text-xs">
                    {logo.width}×{logo.height} px · {logo.kind.toUpperCase()} ·{' '}
                    {(logo.bytes / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
              <Button variant="destructive" size="sm" onClick={handleLogoRemoveClick}>
                Eliminar
              </Button>
            </div>
          </div>
        ) : (
          <>
            {logoError && (
              <div
                className="border-destructive/50 bg-destructive/5 relative rounded-lg border-2 p-4 text-center transition-colors"
                role="alert"
              >
                <div className="flex flex-col items-center gap-2">
                  <div className="border-destructive/20 bg-destructive/10 flex h-10 w-10 items-center justify-center rounded-lg border">
                    <ImageIcon className="text-destructive h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-destructive text-sm font-medium">
                      {logoError.code === 'INVALID_TYPE'
                        ? 'Formato no compatible'
                        : logoError.code === 'FILE_TOO_LARGE'
                          ? 'Archivo demasiado grande'
                          : logoError.code === 'INVALID_SIGNATURE'
                            ? 'Firma inválida'
                            : logoError.code === 'DIMENSIONS_TOO_LARGE'
                              ? 'Dimensiones excesivas'
                              : logoError.code === 'DECODE_FAILED'
                                ? 'No se pudo decodificar'
                                : 'Error al subir el logotipo'}
                    </p>
                    <p className="text-destructive/80 mt-0.5 text-xs">{logoError.message}</p>
                  </div>
                </div>
              </div>
            )}
            <div
              className={cn(
                'relative rounded-lg border-2 p-6 text-center transition-colors',
                'border-dashed',
                isDragActive
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-border-strong',
                logoError ? 'border-destructive/50' : '',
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
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                aria-label="Seleccionar archivo de logotipo"
                aria-invalid={!!logoError}
              />
              <div className="relative flex flex-col items-center gap-3">
                <ImageIcon
                  className={cn(
                    'h-12 w-12',
                    logoError ? 'text-destructive' : 'text-muted-foreground',
                  )}
                  aria-hidden="true"
                />
                <div>
                  <p className="text-label-lg text-foreground font-medium">
                    Arrastra tu logotipo aquí
                  </p>
                  <p className="text-muted-foreground text-sm">o haz clic para seleccionar</p>
                </div>
                <p className="text-muted-foreground text-xs">
                  PNG, JPEG o WebP · se ajusta automáticamente al QR
                </p>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  )
}
