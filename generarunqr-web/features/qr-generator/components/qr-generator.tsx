/**
 * GenerarUnQR - Componente principal del generador (límite 'use client')
 * Compuesto por: Selector de tipo, Formulario, Panel de estilo, Vista previa, Barra de descarga
 */

'use client'

import { ArrowRightIcon } from 'lucide-react'
import { GeneratorProvider } from '../state'
import { QrTypeSelector } from '@/components/layout/qr-type-selector'
import { Button } from '@/components/ui/button'
import { QrForm } from './forms/qr-form'
import { StylePanel } from './style-panel'
import { PreviewPanel } from './preview-panel'
import { DownloadBar } from './download-bar'
import { validateContrast } from '../domain'
import { useQrGeneratorController } from '../hooks/use-qr-generator'

function QrGeneratorInner() {
  const {
    state,
    activeDraft,
    showStyle,
    toggleStyle,
    touchedFields,
    submitted,
    previewErrors,
    handleTypeChange,
    handleFieldChange,
    handleFieldBlur,
    handleGenerateClick,
    handleStyleChange,
    handleLogoUpload,
    handleLogoRemove,
    handleDownload,
    handleStyleReset,
  } = useQrGeneratorController()

  return (
    <div className="mx-auto grid w-full max-w-[1280px] grid-cols-1 gap-5 lg:grid-cols-[minmax(0,760px)_488px] lg:justify-center lg:gap-8">
      {/* Columna de configuración */}
      <div className="flex min-w-0 flex-col gap-5">
        <section className="border-border bg-card flex flex-col gap-6 rounded-2xl border p-4 md:p-7">
          <div className="flex items-center gap-3">
            <span className="bg-secondary text-foreground flex size-[22px] shrink-0 items-center justify-center rounded-full text-[11px] font-semibold">
              1
            </span>
            <h2 className="text-foreground text-[15px] font-semibold">Elige el tipo de QR</h2>
          </div>

          <QrTypeSelector selectedType={state.activeType} onTypeChange={handleTypeChange} />

          <div className="bg-border h-px w-full" aria-hidden="true" />

          <div className="flex items-center gap-3">
            <span className="bg-secondary text-foreground flex size-[22px] shrink-0 items-center justify-center rounded-full text-[11px] font-semibold">
              2
            </span>
            <h2 className="text-foreground text-[15px] font-semibold">Completa el contenido</h2>
          </div>

          <QrForm
            type={state.activeType}
            data={activeDraft}
            onChange={handleFieldChange}
            onBlur={handleFieldBlur}
            errors={previewErrors}
            touchedFields={touchedFields}
            submitted={submitted}
            onGenerate={handleGenerateClick}
          />

          <Button
            type="button"
            onClick={() => {
              toggleStyle()
              handleGenerateClick()
            }}
            aria-expanded={showStyle}
            aria-controls="style-panel"
            className="h-12 w-full gap-1.5 rounded-lg px-4 text-[15px] font-medium md:h-9 md:w-auto md:text-sm"
          >
            <span className="md:hidden">Generar y personalizar</span>
            <span className="hidden md:inline">
              {showStyle ? 'Ocultar personalización' : 'Personalizar diseño'}
            </span>
            <ArrowRightIcon className="size-3.5" aria-hidden="true" />
          </Button>
        </section>

        {showStyle && (
          <section
            id="style-panel"
            aria-label="Personalizar diseño"
            className="border-border bg-card rounded-2xl border p-4 md:p-7"
          >
            <StylePanel
              style={state.style}
              logo={state.logo}
              onStyleChange={handleStyleChange}
              onLogoUpload={handleLogoUpload}
              onLogoRemove={handleLogoRemove}
              onReset={handleStyleReset}
              contrastWarning={
                state.preview.status === 'ready'
                  ? validateContrast(state.style.foreground, state.style.background)
                  : null
              }
            />
          </section>
        )}
      </div>

      {/* Columna de vista previa y descarga */}
      <div className="flex min-w-0 flex-col gap-5">
        <div className="flex min-w-0 flex-col gap-5 lg:sticky lg:top-20">
          <PreviewPanel preview={state.preview} activeType={state.activeType} />

          <DownloadBar
            preview={state.preview}
            exporting={state.exporting}
            activeType={state.activeType}
            contrastValid={
              state.preview.status === 'ready'
                ? validateContrast(state.style.foreground, state.style.background).passesAA
                : false
            }
            onDownload={handleDownload}
          />
        </div>
      </div>
    </div>
  )
}

export function QrGenerator() {
  return (
    <GeneratorProvider>
      <QrGeneratorInner />
    </GeneratorProvider>
  )
}
