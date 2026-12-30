/**
 * GenerarUnQR - Context y hooks para el estado del generador
 * Proveedor limitado al subárbol del generador
 */

'use client'

import { createContext, useContext, useMemo, useReducer, ReactNode } from 'react'
import type { GeneratorState, GeneratorAction } from './generator-reducer'
import { generatorReducer, initialState } from './generator-reducer'

type GeneratorContextType = {
  state: GeneratorState
  dispatch: React.Dispatch<GeneratorAction>
}

const GeneratorContext = createContext<GeneratorContextType | null>(null)

interface GeneratorProviderProps {
  children: ReactNode
}

export function GeneratorProvider({ children }: GeneratorProviderProps) {
  const [state, dispatch] = useReducer(generatorReducer, initialState)
  const contextValue = useMemo(() => ({ state, dispatch }), [state, dispatch])

  return <GeneratorContext.Provider value={contextValue}>{children}</GeneratorContext.Provider>
}

export function useGenerator() {
  const context = useContext(GeneratorContext)
  if (!context) {
    throw new Error('useGenerator must be used within a GeneratorProvider')
  }
  return context
}

export function useGeneratorState() {
  return useGenerator().state
}

export function useGeneratorDispatch() {
  return useGenerator().dispatch
}

// Selectores de conveniencia
export function useActiveType() {
  const state = useGeneratorState()
  return state.activeType
}

export function useActiveDraft() {
  const state = useGeneratorState()
  return state.drafts[state.activeType]
}

export function useStyle() {
  const state = useGeneratorState()
  return state.style
}

export function useLogo() {
  const state = useGeneratorState()
  return state.logo
}

export function usePreview() {
  const state = useGeneratorState()
  return state.preview
}

export function useExporting() {
  const state = useGeneratorState()
  return state.exporting
}
