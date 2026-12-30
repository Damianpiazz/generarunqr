'use client'

import { useId } from 'react'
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

export function PhoneForm({
  data,
  onChange,
  onBlur,
  errors,
  touchedFields,
  submitted,
}: QrFormFieldProps) {
  const phoneId = useId()
  const phoneData = data?.type === 'phone' ? data : undefined
  const phoneError = hasError(errors, 'phone', touchedFields, submitted)

  return (
    <FieldGroup>
      <Field data-invalid={getFieldInvalidValue(phoneError)}>
        <FieldLabel htmlFor={phoneId}>Número de teléfono *</FieldLabel>
        <Input
          id={phoneId}
          type="tel"
          placeholder="+34 600 123 456"
          value={phoneData?.phone || ''}
          onChange={(e) => onChange('phone', e.target.value)}
          onBlur={() => onBlur('phone')}
          aria-invalid={phoneError}
          aria-describedby={getFieldDescribedBy(phoneId, phoneError)}
          autoComplete="tel"
          inputMode="tel"
          maxLength={20}
        />
        <FormFieldFeedback id={phoneId} hasError={phoneError} error={errorMessage(errors, 'phone')}>
          7-15 dígitos. El `+` se conserva si lo tipeás; sin `+` no se agrega automáticamente.
        </FormFieldFeedback>
      </Field>
    </FieldGroup>
  )
}
