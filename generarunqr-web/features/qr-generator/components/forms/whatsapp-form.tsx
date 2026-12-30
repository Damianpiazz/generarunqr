'use client'

import { useId } from 'react'
import { Input } from '@/components/ui/input'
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

export function WhatsappForm({
  data,
  onChange,
  onBlur,
  errors,
  touchedFields,
  submitted,
}: QrFormFieldProps) {
  const whatsappPhoneId = useId()
  const whatsappMessageId = useId()
  const whatsappData = data?.type === 'whatsapp' ? data : undefined
  const phoneError = hasError(errors, 'phone', touchedFields, submitted)
  const messageError = hasError(errors, 'message', touchedFields, submitted)

  return (
    <FieldGroup>
      <Field data-invalid={getFieldInvalidValue(phoneError)}>
        <FieldLabel htmlFor={whatsappPhoneId}>Número con código de país *</FieldLabel>
        <Input
          id={whatsappPhoneId}
          type="tel"
          placeholder="+34 600 123 456"
          value={whatsappData?.phone || ''}
          onChange={(e) => onChange('phone', e.target.value)}
          onBlur={() => onBlur('phone')}
          aria-invalid={phoneError}
          aria-describedby={getFieldDescribedBy(whatsappPhoneId, phoneError)}
          autoComplete="tel"
          inputMode="tel"
          maxLength={20}
        />
        <FormFieldFeedback
          id={whatsappPhoneId}
          hasError={phoneError}
          error={errorMessage(errors, 'phone')}
        >
          7-15 dígitos. Se eliminan espacios, guiones y paréntesis automáticamente.
        </FormFieldFeedback>
      </Field>

      <Field data-invalid={getFieldInvalidValue(messageError)}>
        <FieldLabel htmlFor={whatsappMessageId}>Mensaje inicial</FieldLabel>
        <Textarea
          id={whatsappMessageId}
          placeholder="Hola, vi tu código QR..."
          value={whatsappData?.message || ''}
          onChange={(e) => onChange('message', e.target.value)}
          onBlur={() => onBlur('message')}
          aria-invalid={messageError}
          aria-describedby={getFieldDescribedBy(whatsappMessageId, messageError)}
          maxLength={500}
          rows={3}
        />
        <FormFieldFeedback
          id={whatsappMessageId}
          hasError={messageError}
          error={errorMessage(errors, 'message')}
        >
          Opcional, máximo 500 caracteres. Se codifica automáticamente.
        </FormFieldFeedback>
      </Field>
    </FieldGroup>
  )
}
