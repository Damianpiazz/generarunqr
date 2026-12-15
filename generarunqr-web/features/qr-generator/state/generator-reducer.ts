/**
 * GenerarUnQR - Estado del generador con useReducer
 * Estado único: tipo activo, borradores, estilo, logo, estado de vista previa, exportación
 */

import type {
  QrType,
  QrInput,
  QrContent,
  QrStyle,
  PreviewState,
  FieldError,
  DomainError,
  ExportFormat,
  PngSizePx,
  PdfSizeMm,
} from '../domain'
import { defaultQrStyle } from '../domain'

// Estado completo del generador
export type GeneratorState = {
  // Tipo activo
  activeType: QrType

  // Borradores por tipo (se conservan al cambiar de tipo)
  drafts: Partial<Record<QrType, QrInput>>

  // Estilo actual (independiente del tipo)
  style: QrStyle

  // Logotipo actual
  logo: QrStyle['logo']

  // Estado de la vista previa
  preview: PreviewState

  // Exportación en curso
  exporting: {
    inProgress: boolean
    format: ExportFormat | null
    error: string | null
  }

  // Último contenido válido generado (para estado stale)
  lastValidContent: QrContent | null
}

// Estado inicial
export const initialState: GeneratorState = {
  activeType: 'url',
  drafts: {},
  style: defaultQrStyle,
  logo: null,
  preview: { status: 'idle' },
  exporting: {
    inProgress: false,
    format: null,
    error: null,
  },
  lastValidContent: null,
}

// Acciones tipadas
export type GeneratorAction =
  | { type: 'SET_ACTIVE_TYPE'; payload: QrType }
  | { type: 'UPDATE_DRAFT'; payload: { type: QrType; data: Partial<QrInput> } }
  | { type: 'REPLACE_DRAFT'; payload: { type: QrType; data: QrInput } }
  | { type: 'UPDATE_STYLE'; payload: Partial<QrStyle> }
  | { type: 'RESET_STYLE' }
  | { type: 'SET_LOGO'; payload: QrStyle['logo'] }
  | { type: 'REMOVE_LOGO' }
  | { type: 'SET_PREVIEW'; payload: PreviewState }
  | { type: 'START_EXPORT'; payload: ExportFormat }
  | { type: 'EXPORT_SUCCESS' }
  | { type: 'EXPORT_ERROR'; payload: string }
  | { type: 'RESET_GENERATOR' }

// Reducer puro
export function generatorReducer(
  state: GeneratorState,
  action: GeneratorAction
): GeneratorState {
  switch (action.type) {
    case 'SET_ACTIVE_TYPE': {
      const newType = action.payload
      const currentDraft = state.drafts[state.activeType]

      return {
        ...state,
        activeType: newType,
        // Guardar borrador actual si hay datos
        drafts:
          currentDraft && Object.keys(currentDraft).length > 0
            ? { ...state.drafts, [state.activeType]: currentDraft }
            : state.drafts,
        // Si el nuevo tipo tiene borrador, la vista previa se vuelve incomplete/stale
        preview:
          state.drafts[newType] && Object.keys(state.drafts[newType]!).length > 0
            ? { status: 'incomplete', missing: [] }
            : { status: 'idle' },
      }
    }

    case 'UPDATE_DRAFT': {
      const { type, data } = action.payload
      const existingDraft = state.drafts[type] || ({} as QrInput)

      return {
        ...state,
        drafts: {
          ...state.drafts,
          [type]: { ...existingDraft, ...data } as QrInput,
        },
      }
    }

    case 'REPLACE_DRAFT': {
      return {
        ...state,
        drafts: {
          ...state.drafts,
          [action.payload.type]: action.payload.data,
        },
      }
    }

    case 'UPDATE_STYLE': {
      return {
        ...state,
        style: { ...state.style, ...action.payload },
        // Si hay QR listo, marcar como stale para regenerar
        preview:
          state.preview.status === 'ready'
            ? { status: 'stale', lastValid: state.preview.content }
            : state.preview,
      }
    }

    case 'RESET_STYLE': {
      return {
        ...state,
        style: defaultQrStyle,
        preview:
          state.preview.status === 'ready'
            ? { status: 'stale', lastValid: state.preview.content }
            : state.preview,
      }
    }

    case 'SET_LOGO': {
      return {
        ...state,
        logo: action.payload,
        style: { ...state.style, logo: action.payload },
        preview:
          state.preview.status === 'ready'
            ? { status: 'stale', lastValid: state.preview.content }
            : state.preview,
      }
    }

    case 'REMOVE_LOGO': {
      return {
        ...state,
        logo: null,
        style: { ...state.style, logo: null },
        preview:
          state.preview.status === 'ready'
            ? { status: 'stale', lastValid: state.preview.content }
            : state.preview,
      }
    }

    case 'SET_PREVIEW': {
      const newPreview = action.payload
      let newLastValid = state.lastValidContent

      if (newPreview.status === 'ready') {
        newLastValid = newPreview.content
      }

      return {
        ...state,
        preview: newPreview,
        lastValidContent: newLastValid,
      }
    }

    case 'START_EXPORT': {
      return {
        ...state,
        exporting: {
          inProgress: true,
          format: action.payload,
          error: null,
        },
      }
    }

    case 'EXPORT_SUCCESS': {
      return {
        ...state,
        exporting: {
          inProgress: false,
          format: null,
          error: null,
        },
      }
    }

    case 'EXPORT_ERROR': {
      return {
        ...state,
        exporting: {
          inProgress: false,
          format: null,
          error: action.payload,
        },
      }
    }

    case 'RESET_GENERATOR': {
      return initialState
    }

    default:
      return state
  }
}

// Selectores útiles
export function getActiveDraft(state: GeneratorState): QrInput | undefined {
  return state.drafts[state.activeType]
}

export function isPreviewReady(state: GeneratorState): boolean {
  return state.preview.status === 'ready'
}

export function getPreviewSvg(state: GeneratorState): string | null {
  if (state.preview.status === 'ready') {
    return state.preview.svg
  }
  if (state.preview.status === 'stale') {
    return null // No mostramos SVG stale
  }
  return null
}

export function getPreviewStatusText(state: GeneratorState): string {
  switch (state.preview.status) {
    case 'idle':
      return 'Elige un tipo y completa los datos para generar tu QR'
    case 'incomplete':
      return `Faltan campos: ${state.preview.missing.join(', ')}`
    case 'invalid':
      return `Errores en el formulario: ${state.preview.errors.map((e) => e.message).join(', ')}`
    case 'stale':
      return 'El QR está desactualizado. Corrige los datos para regenerar.'
    case 'ready':
      return 'QR generado correctamente'
    case 'error':
      return `Error: ${state.preview.error.message}`
  }
}