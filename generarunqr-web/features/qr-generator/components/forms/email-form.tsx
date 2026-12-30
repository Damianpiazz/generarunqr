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

export function EmailForm({
  data,
  onChange,
  onBlur,
  errors,
  touchedFields,
  submitted,
}: QrFormFieldProps) {
  const emailToId = useId()
  const emailSubjectId = useId()
  const emailBodyId = useId()
  const emailData = data?.type === 'email' ? data : undefined
  const toError = hasError(errors, 'to', touchedFields, submitted)
  const subjectError = hasError(errors, 'subject', touchedFields, submitted)
  const bodyError = hasError(errors, 'body', touchedFields, submitted)

  return (
    <FieldGroup>
      <Field data-invalid={getFieldInvalidValue(toError)}>
        <FieldLabel htmlFor={emailToId}>Destinatario *</FieldLabel>
        <Input
          id={emailToId}
          type="email"
          placeholder="correo@ejemplo.com"
          value={emailData?.to || ''}
          onChange={(e) => onChange('to', e.target.value)}
          onBlur={() => onBlur('to')}
          aria-invalid={toError}
          aria-describedby={getFieldDescribedBy(emailToId, toError)}
          autoComplete="email"
          inputMode="email"
          maxLength={254}
        />
        <FormFieldFeedback id={emailToId} hasError={toError} error={errorMessage(errors, 'to')}>
          Máximo 254 caracteres.
        </FormFieldFeedback>
      </Field>

      <Field data-invalid={getFieldInvalidValue(subjectError)}>
        <FieldLabel htmlFor={emailSubjectId}>Asunto</FieldLabel>
        <Input
          id={emailSubjectId}
          type="text"
          placeholder="Asunto del correo"
          value={emailData?.subject || ''}
          onChange={(e) => onChange('subject', e.target.value)}
          onBlur={() => onBlur('subject')}
          aria-invalid={subjectError}
          aria-describedby={getFieldDescribedBy(emailSubjectId, subjectError)}
          maxLength={100}
        />
        <FormFieldFeedback
          id={emailSubjectId}
          hasError={subjectError}
          error={errorMessage(errors, 'subject')}
        >
          Opcional, máximo 100 caracteres.
        </FormFieldFeedback>
      </Field>

      <Field data-invalid={getFieldInvalidValue(bodyError)}>
        <FieldLabel htmlFor={emailBodyId}>Cuerpo del mensaje</FieldLabel>
        <Textarea
          id={emailBodyId}
          placeholder="Cuerpo del mensaje..."
          value={emailData?.body || ''}
          onChange={(e) => onChange('body', e.target.value)}
          onBlur={() => onBlur('body')}
          aria-invalid={bodyError}
          aria-describedby={getFieldDescribedBy(emailBodyId, bodyError)}
          maxLength={500}
          rows={3}
        />
        <FormFieldFeedback
          id={emailBodyId}
          hasError={bodyError}
          error={errorMessage(errors, 'body')}
        >
          Opcional, máximo 500 caracteres.
        </FormFieldFeedback>
      </Field>
    </FieldGroup>
  )
}
