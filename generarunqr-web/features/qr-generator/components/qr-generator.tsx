/**
 * GenerarUnQR - Componente principal del generador (límite 'use client')
 * Compuesto por: Selector de tipo, Formulario, Panel de estilo, Vista previa, Barra de descarga
 */

'use client'

import { useEffect, useCallback, useRef } from 'react'
import { GeneratorProvider, useGeneratorState, useGeneratorDispatch } from '../state'
import { QrTypeSelector } from '@/components/layout/qr-type-selector'
import { QrForm } from './forms/qr-form'
import { StylePanel } from './style-panel'
import { PreviewPanel } from './preview-panel'
import { DownloadBar } from './download-bar'
import { StatusRegion } from './status-region'
import { cn } from '@/lib/utils'
import { exportSvg, exportPng, exportPdf, downloadWithRetry, checkPdfLegibility } from '../export'
import { validateAndProcessLogo, getMaxLogoSize } from '../domain'
import type { QrType, QrInput, QrContent, QrStyle, ExportFormat, PngSizePx, PdfSizeMm } from '../domain'
import { schemasByType } from '../domain'
import { measureQrCapacity } from '../domain'
import { validateContrast } from '../domain'
import { defaultQrStyle } from '../domain'

// Componente interno que tiene acceso al context
function QrGeneratorInner() {
  const state = useGeneratorState()
  const dispatch = useGeneratorDispatch()
  const debounceRef = useRef<NodeJS.Timeout | null>(null)
  const renderVersionRef = useRef(0)

  // Obtener borrador activo
  const activeDraft = state.drafts[state.activeType]

  // Validar y generar QR cuando cambien los datos o el estilo
  const generateQr = useCallback(async () => {
    if (!activeDraft) return

    const schema = schemasByType[state.activeType]
    const result = schema.safeParse(activeDraft)

    if (!result.success) {
      // Errores de validación de campos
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

    // Datos válidos - construir payload
    const { buildUrlPayload, buildWifiPayload, buildWhatsappPayload, buildPhonePayload, buildTextPayload, buildEmailPayload, buildVcardPayload } = await import('../domain')

    let content: QrContent
    try {
      const data = result.data
      switch (state.activeType) {
        case 'url':
          content = buildUrlPayload(data as { type: 'url'; url: string })
          break
        case 'wifi':
          content = buildWifiPayload(data as { type: 'wifi'; ssid: string; security: 'WPA' | 'WEP' | 'OPEN'; password: string; hidden: boolean })
          break
        case 'whatsapp':
          content = buildWhatsappPayload(data as { type: 'whatsapp'; phone: string; message: string })
          break
        case 'phone':
          content = buildPhonePayload(data as { type: 'phone'; phone: string })
          break
        case 'text':
          content = buildTextPayload(data as { type: 'text'; text: string })
          break
        case 'email':
          content = buildEmailPayload(data as { type: 'email'; to: string; subject: string; body: string })
          break
        case 'vcard':
          content = buildVcardPayload(data as { type: 'vcard'; firstName: string; lastName: string; phone: string; email: string; organization: string; jobTitle: string; website: string; address: string })
          break
      }
    } catch (error) {
      dispatch({
        type: 'SET_PREVIEW',
        payload: {
          status: 'error',
          error: { code: 'PAYLOAD_NOT_ENCODABLE', message: error instanceof Error ? error.message : 'Error al construir el payload' },
        },
      })
      return
    }

    // Verificar capacidad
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
              message: 'El contenido es demasiado largo para este QR. Reduce el texto o quita el logotipo.',
            },
          },
        })
        return
      }
      throw error
    }

    // Validar contraste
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

    // Renderizar SVG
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
  }, [state.activeType, activeDraft, state.style, state.logo, dispatch])

  // Debounce para regeneración
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }

    // Mostrar estado incomplete si hay datos pero no está listo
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

  // Manejar cambio de tipo
  const handleTypeChange = (type: QrType) => {
    dispatch({ type: 'SET_ACTIVE_TYPE', payload: type })
  }

  // Manejar actualización de campos
  const handleFieldChange = (field: string, value: string) => {
    if (!activeDraft) return
    dispatch({
      type: 'UPDATE_DRAFT',
      payload: { type: state.activeType, data: { [field]: value } },
    })
  }

  // Manejar actualización de estilo
  const handleStyleChange = (styleUpdate: Partial<QrStyle>) => {
    dispatch({ type: 'UPDATE_STYLE', payload: styleUpdate })
  }

  // Manejar carga de logo
  const handleLogoUpload = async (file: File) => {
    // Obtener módulos del QR actual para validar área
    let qrModuleCount = 25 // default
    if (state.preview.status === 'ready') {
      try {
        const metrics = await measureQrCapacity(state.preview.content, state.style.logo ? 'H' : 'M')
        qrModuleCount = metrics.moduleCount
      } catch {
        // usar default
      }
    }

    const result = await validateAndProcessLogo(file, qrModuleCount)

    if (result.valid) {
      dispatch({ type: 'SET_LOGO', payload: result.asset })
    } else {
      // El error se maneja en el componente de upload
      throw result.error
    }
  }

  // Manejar eliminación de logo
  const handleLogoRemove = () => {
    dispatch({ type: 'REMOVE_LOGO' })
  }

  // Manejar descarga
  const handleDownload = async (format: ExportFormat, size?: PngSizePx | PdfSizeMm) => {
    if (state.preview.status !== 'ready') return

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
            const legibility = await checkPdfLegibility(state.preview.content, state.style, size as PdfSizeMm)
            if (legibility.warning) {
              console.warn(legibility.warning)
            }
          }
          result = await exportPdf(state.preview.content, state.style, (size as PdfSizeMm) || 60)
          break
      }

      await downloadWithRetry(() => Promise.resolve(result!))
      dispatch({ type: 'EXPORT_SUCCESS' })
    } catch (error) {
      dispatch({ type: 'EXPORT_ERROR', payload: error instanceof Error ? error.message : 'Error al descargar' })
    }
  }

  // Manejar reset de estilo
  const handleStyleReset = () => {
    dispatch({ type: 'RESET_STYLE' })
  }

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* Panel izquierdo: Selector + Formulario + Personalización */}
      <div className="flex-1 lg:w-1/2 space-y-6">
        <section aria-labelledby="type-selector-heading" className="space-y-4">
          <QrTypeSelector
            selectedType={state.activeType}
            onTypeChange={handleTypeChange}
          />
        </section>

        <section aria-labelledby="form-heading" className="space-y-4">
          <QrForm
            type={state.activeType}
            data={activeDraft}
            onChange={handleFieldChange}
            errors={state.preview.status === 'invalid' ? state.preview.errors : undefined}
          />
        </section>

        <section aria-labelledby="style-heading" className="space-y-4">
          <StylePanel
            style={state.style}
            logo={state.logo}
            onStyleChange={handleStyleChange}
            onLogoUpload={handleLogoUpload}
            onLogoRemove={handleLogoRemove}
            onReset={handleStyleReset}
            contrastWarning={state.preview.status === 'ready' ? validateContrast(state.style.foreground, state.style.background) : null}
          />
        </section>
      </div>

      {/* Panel derecho: Vista previa + Descarga (sticky en desktop) */}
      <div className="lg:w-1/2 lg:sticky lg:top-24 space-y-4">
        <PreviewPanel
          preview={state.preview}
          activeType={state.activeType}
        />

        <DownloadBar
          preview={state.preview}
          exporting={state.exporting}
          activeType={state.activeType}
          contrastValid={state.preview.status === 'ready' ? validateContrast(state.style.foreground, state.style.background).passesAA : false}
          onDownload={handleDownload}
        />
      </div>
    </div>
  )
}

// Componente wrapper que provee el context
export function QrGenerator() {
  return (
    <GeneratorProvider>
      <QrGeneratorInner />
    </GeneratorProvider>
  )
}