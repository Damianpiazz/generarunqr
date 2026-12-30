'use client'

import { useId } from 'react'
import { LinkIcon } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { FormFieldFeedback } from './form-field-feedback'
import {
  errorMessage,
  getFieldDescribedBy,
  getFieldInvalidValue,
  hasError,
  type QrFormFieldProps,
} from './qr-form-helpers'

export function UrlForm({
  data,
  onChange,
  onBlur,
  errors,
  touchedFields,
  submitted,
}: QrFormFieldProps) {
  const urlId = useId()
  const urlData = data?.type === 'url' ? data : undefined
  const fieldHasError = hasError(errors, 'url', touchedFields, submitted)

  return (
    <FieldGroup>
      <Field data-invalid={getFieldInvalidValue(fieldHasError)}>
        <FieldLabel htmlFor={urlId}>Enlace de destino *</FieldLabel>
        <div className="relative">
          <LinkIcon
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
            aria-hidden="true"
          />
          <Input
            id={urlId}
            type="url"
            placeholder="https://ejemplo.com"
            value={urlData?.url || ''}
            onChange={(e) => onChange('url', e.target.value)}
            onBlur={() => onBlur('url')}
            aria-invalid={fieldHasError}
            aria-describedby={getFieldDescribedBy(urlId, fieldHasError)}
            autoComplete="url"
            inputMode="url"
            className="pl-9"
          />
        </div>
        <FormFieldFeedback id={urlId} hasError={fieldHasError} error={errorMessage(errors, 'url')}>
          El código se actualiza mientras escribes.
        </FormFieldFeedback>
      </Field>
    </FieldGroup>
  )
}
