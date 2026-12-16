/**
 * GenerarUnQR - Exportaciones de estado
 */

export type { GeneratorState, GeneratorAction } from './generator-reducer'
export {
  generatorReducer,
  initialState,
  getActiveDraft,
  isPreviewReady,
  getPreviewSvg,
  getPreviewStatusText,
} from './generator-reducer'
export {
  GeneratorProvider,
  useGenerator,
  useGeneratorState,
  useGeneratorDispatch,
  useActiveType,
  useActiveDraft,
  useStyle,
  useLogo,
  usePreview,
  useExporting,
} from './generator-context'
