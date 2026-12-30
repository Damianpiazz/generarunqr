/**
 * GenerarUnQR - Controlador del generador
 * Estado local del formulario, inicialización de borradores, generación con debounce y handlers
 */

'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useGeneratorDispatch, useGeneratorState } from '../state'
import type { ExportFormat, PdfSizeMm, PngSizePx, QrInput, QrStyle, QrType } from '../domain'
import { schemasByType, validateAndProcessLogo } from '../domain'
import { analytics } from '../analytics'
import {
  buildPreview,
  defaultDrafts,
  isPristineDraft,
  performDownload,
  trackStyleCustomization,
} from './qr-generator-helpers'

export function useQrGeneratorController() {
  const state = useGeneratorState()
  const dispatch = useGeneratorDispatch()
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [showStyle, setShowStyle] = useState(false)
  const [touchedFields, setTouchedFields] = useState<Set<string>>(new Set())
  const [submitted, setSubmitted] = useState(false)
  const [hasEditedDraft, setHasEditedDraft] = useState(false)

  const activeDraft = state.drafts[state.activeType]

  useEffect(() => {
    if (!state.drafts[state.activeType]) {
      dispatch({
        type: 'REPLACE_DRAFT',
        payload: { type: state.activeType, data: defaultDrafts[state.activeType] },
      })
    }
  }, [state.activeType, state.drafts, dispatch])

  // Reset touched/submitted/edited state when type changes — keyed ONLY on
  // activeType (original intent). Including state.drafts in the deps re-ran
  // the reset on every keystroke (UPDATE_DRAFT creates a new drafts ref),
  // which would clear hasEditedDraft and defeat the pristine-draft guard.
  // Defer to avoid cascading renders.
  useEffect(() => {
    const resetTimer = setTimeout(() => {
      setTouchedFields(new Set())
      setSubmitted(false)
      setHasEditedDraft(false)
    }, 0)
    return () => clearTimeout(resetTimer)
  }, [state.activeType])

  const generateQr = useCallback(async () => {
    if (!activeDraft) return

    const preview = await buildPreview(state.activeType, activeDraft, state.style)
    dispatch({ type: 'SET_PREVIEW', payload: preview })
    if (preview.status === 'ready') {
      analytics.qrGenerated(state.activeType)
    }
  }, [state.activeType, activeDraft, state.style, dispatch])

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
        // Carga inicial (draft pristine, sin edición del usuario): "incomplete"
        // es el mensaje correcto ("Aún faltan datos"). Sin el guard, el
        // debounce invocaba generateQr y pisaba "incomplete" con "invalid"
        // ("Revisa los datos"), un mensaje de error en un formulario intacto.
        // Si el usuario ya editó (y luego vació), se mantiene la validación
        // en tiempo real original ("invalid").
        if (!hasEditedDraft && isPristineDraft(activeDraft, defaultDrafts[state.activeType])) {
          return
        }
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
  }, [activeDraft, state.activeType, hasEditedDraft, generateQr, dispatch])

  const handleTypeChange = (type: QrType) => {
    dispatch({ type: 'SET_ACTIVE_TYPE', payload: type })
    analytics.qrTypeSelected(type)
  }

  const handleFieldChange = (field: string, value: string) => {
    const nextValue = field === 'hidden' ? value === 'true' : value
    setHasEditedDraft(true)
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

  const toggleStyle = () => {
    setShowStyle((value) => !value)
  }

  const handleStyleChange = (styleUpdate: Partial<QrStyle>) => {
    dispatch({ type: 'UPDATE_STYLE', payload: styleUpdate })
    trackStyleCustomization(styleUpdate, state.activeType)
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
      await performDownload(format, size, state.preview.content, state.style)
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

  return {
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
  }
}
