'use client'

import { useId } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { FormFieldFeedback } from './form-field-feedback'
import {
  errorMessage,
  getFieldDescribedBy,
  getFieldInvalidValue,
  hasError,
  type QrFormFieldProps,
} from './qr-form-helpers'

export function TextForm({
  data,
  onChange,
  onBlur,
  errors,
  touchedFields,
  submitted,
}: QrFormFieldProps) {
  const textId = useId()
  const textData = data?.type === 'text' ? data : undefined
  const textError = hasError(errors, 'text', touchedFields, submitted)

  return (
    <FieldGroup>
      <Field data-invalid={getFieldInvalidValue(textError)}>
        <FieldLabel htmlFor={textId}>Texto del QR *</FieldLabel>
        <Textarea
          id={textId}
          placeholder="Escribe el texto que quieres codificar..."
          value={textData?.text || ''}
          onChange={(e) => onChange('text', e.target.value)}
          onBlur={() => onBlur('text')}
          aria-invalid={textError}
          aria-describedby={getFieldDescribedBy(textId, textError)}
          maxLength={1000}
          rows={4}
        />
        <FormFieldFeedback id={textId} hasError={textError} error={errorMessage(errors, 'text')}>
          Máximo 1000 caracteres. Se conservan saltos de línea, acentos y emojis.
          <span className="text-muted-foreground ml-2">{textData?.text?.length || 0}/1000</span>
        </FormFieldFeedback>
      </Field>
    </FieldGroup>
  )
}
