import type { QrInput, QrType, WifiInput } from '@/features/qr-generator/domain'

export type QrFieldErrors = Array<{ field: string; code: string; message: string }>

export interface QrFormFieldProps {
  data: QrInput | undefined
  onChange: (field: string, value: string) => void
  onBlur: (field: string) => void
  errors?: QrFieldErrors
  touchedFields?: Set<string>
  submitted?: boolean
}

export interface QrFormProps extends QrFormFieldProps {
  type: QrType
  onGenerate?: () => void
}

function getError(errors: QrFieldErrors | undefined, field: string) {
  return errors?.find((error) => error.field === field)
}

export function hasError(
  errors: QrFieldErrors | undefined,
  field: string,
  touchedFields: Set<string> | undefined,
  submitted?: boolean,
): boolean {
  const error = getError(errors, field)
  if (!error) return false
  // Mostrar error si: el campo fue tocado (blur) O se intentó generar (submitted)
  return (touchedFields?.has(field) ?? false) || (submitted ?? false)
}

export function errorMessage(errors: QrFieldErrors | undefined, field: string) {
  return getError(errors, field)?.message
}

export function getFieldInvalidValue(fieldHasError: boolean): 'true' | 'false' {
  return fieldHasError ? 'true' : 'false'
}

export function getFieldDescribedBy(id: string, fieldHasError: boolean): string {
  return fieldHasError ? `${id}-error` : `${id}-help`
}

export function getWifiPasswordLabelSuffix(security: WifiInput['security'] | undefined): string {
  return security !== 'OPEN' ? '*' : '(no aplica)'
}

export function getWifiPasswordPlaceholder(security: WifiInput['security'] | undefined): string {
  if (security === 'WPA') return 'Mínimo 8 caracteres'
  if (security === 'WEP') return 'Requerida para WEP'
  return 'No se usa en redes abiertas'
}

export function getWifiPasswordHelp(security: WifiInput['security'] | undefined): string {
  if (security === 'WPA') {
    return '8-63 caracteres. Se escapan automáticamente caracteres especiales.'
  }
  if (security === 'WEP') return 'Requerida para WEP, máximo 63 caracteres.'
  return 'No se incluye en el QR para redes abiertas.'
}
