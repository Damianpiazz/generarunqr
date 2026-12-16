/**
 * GenerarUnQR - Componente principal del generador (límite 'use client')
 * Compuesto por: Selector de tipo, Formulario, Panel de estilo, Vista previa, Barra de descarga
 */

'use client'

import { useEffect, useCallback, useRef, useState } from 'react'
import { ArrowRightIcon } from 'lucide-react'
import { GeneratorProvider, useGeneratorState, useGeneratorDispatch } from '../state'
import { QrTypeSelector } from '@/components/layout/qr-type-selector'
import { Button } from '@/components/ui/button'
import { QrForm } from './forms/qr-form'
import { StylePanel } from './style-panel'
import { PreviewPanel } from './preview-panel'
import { DownloadBar } from './download-bar'
import { exportSvg, exportPng, exportPdf, downloadWithRetry, checkPdfLegibility } from '../export'
import { validateAndProcessLogo } from '../domain'
import { analytics } from '../analytics'
import type {
  QrType,
  QrInput,
  QrContent,
  QrStyle,
  ExportFormat,
  PngSizePx,
  PdfSizeMm,
} from '../domain'
import { schemasByType } from '../domain'
import { measureQrCapacity } from '../domain'
import { validateContrast } from '../domain'

const defaultDrafts: Record<QrType, QrInput> = {
  url: { type: 'url', url: '' },
  wifi: { type: 'wifi', ssid: '', security: 'WPA', password: '', hidden: false },
  whatsapp: { type: 'whatsapp', phone: '', message: '' },
  phone: { type: 'phone', phone: '' },
  text: { type: 'text', text: '' },
  email: { type: 'email', to: '', subject: '', body: '' },
  vcard: {
    type: 'vcard',
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    organization: '',
    jobTitle: '',
    website: '',
    address: '',
  },
}

function QrGeneratorInner() {
  const state = useGeneratorState()
  const dispatch = useGeneratorDispatch()
  const debounceRef = useRef<NodeJS.Timeout | null>(null)
  const [showStyle, setShowStyle] = useState(false)
  const [touchedFields, setTouchedFields] = useState<Set<string>>(new Set())
  const [submitted, setSubmitted] = useState(false)

  const activeDraft = state.drafts[state.activeType]

  useEffect(() => {
    if (!state.drafts[state.activeType]) {
      dispatch({
        type: 'REPLACE_DRAFT',
        payload: { type: state.activeType, data: defaultDrafts[state.activeType] },
      })
    }
    // Reset touched fields when type changes - defer to avoid cascading renders
    setTimeout(() => {
      setTouchedFields(new Set())
      setSubmitted(false)
    }, 0)
  }, [state.activeType, state.drafts, dispatch])

  const generateQr = useCallback(async () => {
    if (!activeDraft) return

    const schema = schemasByType[state.activeType]
    const result = schema.safeParse(activeDraft)

    if (!result.success) {
      const fieldErrors = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        code: issue.code,
        message: issue.message,
      }))

      dispatch({
        type: 'SET_PREVIEW',
        payload: { status: 'invalid', errors: fieldErrors },
      })
      return
    }

    const {
      buildUrlPayload,
      buildWifiPayload,
      buildWhatsappPayload,
      buildPhonePayload,
      buildTextPayload,
      buildEmailPayload,
      buildVcardPayload,
    } = await import('../domain')

    let content: QrContent
    try {
      const data = result.data
      switch (state.activeType) {
        case 'url':
          content = buildUrlPayload(data as { type: 'url'; url: string })
          break
        case 'wifi':
          content = buildWifiPayload(
            data as {
              type: 'wifi'
              ssid: string
              security: 'WPA' | 'WEP' | 'OPEN'
              password: string
              hidden: boolean
            },
          )
          break
        case 'whatsapp':
          content = buildWhatsappPayload(
            data as { type: 'whatsapp'; phone: string; message: string },
          )
          break
        case 'phone':
          content = buildPhonePayload(data as { type: 'phone'; phone: string })
          break
        case 'text':
          content = buildTextPayload(data as { type: 'text'; text: string })
          break
        case 'email':
          content = buildEmailPayload(
            data as { type: 'email'; to: string; subject: string; body: string },
          )
          break
        case 'vcard':
          content = buildVcardPayload(
            data as {
              type: 'vcard'
              firstName: string
              lastName: string
              phone: string
              email: string
              organization: string
              jobTitle: string
              website: string
              address: string
            },
          )
          break
      }
    } catch (error) {
      dispatch({
        type: 'SET_PREVIEW',
        payload: {
          status: 'error',
          error: {
            code: 'PAYLOAD_NOT_ENCODABLE',
            message: error instanceof Error ? error.message : 'Error al construir el payload',
          },
        },
      })
      return
    }

    const errorCorrection = state.style.logo ? 'H' : 'M'
    try {
      await measureQrCapacity(content, errorCorrection)
    } catch (error) {
      if (error instanceof Error && error.message === 'CAPACITY_EXCEEDED') {
        dispatch({
          type: 'SET_PREVIEW',
          payload: {
            status: 'error',
            error: {
              code: 'CAPACITY_EXCEEDED',
              message:
                'El contenido es demasiado largo para este QR. Reduce el texto o quita el logotipo.',
            },
          },
        })
        return
      }
      throw error
    }

    const contrast = validateContrast(state.style.foreground, state.style.background)
    if (contrast.blocksDownload) {
      dispatch({
        type: 'SET_PREVIEW',
        payload: {
          status: 'error',
          error: {
            code: 'RENDER_FAILED',
            message: 'Contraste insuficiente. Ajusta los colores para continuar.',
          },
        },
      })
      return
    }

    const { qrCodeStylingRenderer } = await import('../render')
    const svg = await qrCodeStylingRenderer.renderSvg({
      content,
      style: state.style,
      errorCorrection,
      targetSizePx: 512,
    })

    dispatch({
      type: 'SET_PREVIEW',
      payload: { status: 'ready', content, svg, generatedAt: Date.now() },
    })
    analytics.qrGenerated(state.activeType)
  }, [state.activeType, activeDraft, state.style, state.logo, dispatch])

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }

    if (activeDraft && Object.keys(activeDraft).length > 0) {
      const schema = schemasByType[state.activeType]
      const result = schema.safeParse(activeDraft)
      if (!result.success) {
        dispatch({
          type: 'SET_PREVIEW',
          payload: { status: 'incomplete', missing: [] },
        })
      }
    } else if (!activeDraft || Object.keys(activeDraft).length === 0) {
      dispatch({ type: 'SET_PREVIEW', payload: { status: 'idle' } })
    }

    debounceRef.current = setTimeout(() => {
      generateQr()
    }, 100)

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
    }
  }, [activeDraft, state.style, state.logo, generateQr, dispatch])

  const handleTypeChange = (type: QrType) => {
    dispatch({ type: 'SET_ACTIVE_TYPE', payload: type })
    analytics.qrTypeSelected(type)
  }

  const handleFieldChange = (field: string, value: string) => {
    const nextValue = field === 'hidden' ? value === 'true' : value
    dispatch({
      type: 'UPDATE_DRAFT',
      payload: {
        type: state.activeType,
        data: { type: state.activeType, [field]: nextValue } as Partial<QrInput>,
      },
    })
  }

  const handleFieldBlur = (field: string) => {
    setTouchedFields((prev) => new Set(prev).add(field))
  }

  const handleGenerateClick = () => {
    setSubmitted(true)
    generateQr()
  }

  const handleStyleChange = (styleUpdate: Partial<QrStyle>) => {
    dispatch({ type: 'UPDATE_STYLE', payload: styleUpdate })
    // Track customization type
    if (styleUpdate.foreground || styleUpdate.background) {
      analytics.qrCustomized('color', state.activeType)
    } else if (styleUpdate.pattern) {
      analytics.qrCustomized('pattern', state.activeType)
    } else if (styleUpdate.corner) {
      analytics.qrCustomized('corner', state.activeType)
    } else if (styleUpdate.marginModules) {
      analytics.qrCustomized('margin', state.activeType)
    } else if (styleUpdate.presetId) {
      analytics.qrCustomized('preset', state.activeType)
    }
  }

  const handleLogoUpload = async (file: File) => {
    const result = await validateAndProcessLogo(file)

    if (result.valid) {
      dispatch({ type: 'SET_LOGO', payload: result.asset })
      analytics.logoUploaded(result.asset.kind, state.activeType)
    } else {
      throw result.error
    }
  }

  const handleLogoRemove = () => {
    dispatch({ type: 'REMOVE_LOGO' })
  }

  const handleDownload = async (format: ExportFormat, size?: PngSizePx | PdfSizeMm) => {
    if (state.preview.status !== 'ready') return

    analytics.downloadFormatSelected(format, state.activeType)
    dispatch({ type: 'START_EXPORT', payload: format })

    try {
      let result

      switch (format) {
        case 'svg':
          result = await exportSvg(state.preview.content, state.style)
          break
        case 'png':
          result = await exportPng(state.preview.content, state.style, (size as PngSizePx) || 1024)
          break
        case 'pdf':
          if (size) {
            const legibility = await checkPdfLegibility(
              state.preview.content,
              state.style,
              size as PdfSizeMm,
            )
            if (legibility.warning) {
              // Warning logged internally, not exposed to user console
            }
          }
          result = await exportPdf(state.preview.content, state.style, (size as PdfSizeMm) || 60)
          break
      }

      const download = await downloadWithRetry(() => Promise.resolve(result!))
      if (!download.success) {
        throw new Error(download.error ?? 'Error al descargar')
      }
      dispatch({ type: 'EXPORT_SUCCESS' })
      analytics.qrDownloaded(format, state.activeType)
    } catch (error) {
      dispatch({
        type: 'EXPORT_ERROR',
        payload: error instanceof Error ? error.message : 'Error al descargar',
      })
    }
  }

  const handleStyleReset = () => {
    dispatch({ type: 'RESET_STYLE' })
  }

  const previewErrors = state.preview.status === 'invalid' ? state.preview.errors : undefined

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
          />

          <Button
            type="button"
            onClick={() => {
              setShowStyle((value) => !value)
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
