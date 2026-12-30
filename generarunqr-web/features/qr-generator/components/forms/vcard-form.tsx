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

export function VcardForm({
  data,
  onChange,
  onBlur,
  errors,
  touchedFields,
  submitted,
}: QrFormFieldProps) {
  const vcardFirstNameId = useId()
  const vcardLastNameId = useId()
  const vcardPhoneId = useId()
  const vcardEmailId = useId()
  const vcardOrgId = useId()
  const vcardJobTitleId = useId()
  const vcardWebsiteId = useId()
  const vcardAddressId = useId()
  const vcardData = data?.type === 'vcard' ? data : undefined
  const firstNameError = hasError(errors, 'firstName', touchedFields, submitted)
  const lastNameError = hasError(errors, 'lastName', touchedFields, submitted)
  const phoneError = hasError(errors, 'phone', touchedFields, submitted)
  const emailError = hasError(errors, 'email', touchedFields, submitted)
  const organizationError = hasError(errors, 'organization', touchedFields, submitted)
  const jobTitleError = hasError(errors, 'jobTitle', touchedFields, submitted)
  const websiteError = hasError(errors, 'website', touchedFields, submitted)
  const addressError = hasError(errors, 'address', touchedFields, submitted)

  return (
    <FieldGroup>
      <Field data-invalid={getFieldInvalidValue(firstNameError)}>
        <FieldLabel htmlFor={vcardFirstNameId}>Nombre *</FieldLabel>
        <Input
          id={vcardFirstNameId}
          type="text"
          placeholder="Juan"
          value={vcardData?.firstName || ''}
          onChange={(e) => onChange('firstName', e.target.value)}
          onBlur={() => onBlur('firstName')}
          aria-invalid={firstNameError}
          aria-describedby={getFieldDescribedBy(vcardFirstNameId, firstNameError)}
          maxLength={100}
          autoComplete="given-name"
        />
        <FormFieldFeedback
          id={vcardFirstNameId}
          hasError={firstNameError}
          error={errorMessage(errors, 'firstName')}
        >
          Obligatorio, máximo 100 caracteres.
        </FormFieldFeedback>
      </Field>

      <Field data-invalid={getFieldInvalidValue(lastNameError)}>
        <FieldLabel htmlFor={vcardLastNameId}>Apellido</FieldLabel>
        <Input
          id={vcardLastNameId}
          type="text"
          placeholder="García"
          value={vcardData?.lastName || ''}
          onChange={(e) => onChange('lastName', e.target.value)}
          onBlur={() => onBlur('lastName')}
          aria-invalid={lastNameError}
          aria-describedby={getFieldDescribedBy(vcardLastNameId, lastNameError)}
          maxLength={100}
          autoComplete="family-name"
        />
        <FormFieldFeedback
          id={vcardLastNameId}
          hasError={lastNameError}
          error={errorMessage(errors, 'lastName')}
        >
          Opcional, máximo 100 caracteres.
        </FormFieldFeedback>
      </Field>

      <Field data-invalid={getFieldInvalidValue(phoneError)}>
        <FieldLabel htmlFor={vcardPhoneId}>Teléfono</FieldLabel>
        <Input
          id={vcardPhoneId}
          type="tel"
          placeholder="+34 600 123 456"
          value={vcardData?.phone || ''}
          onChange={(e) => onChange('phone', e.target.value)}
          onBlur={() => onBlur('phone')}
          aria-invalid={phoneError}
          aria-describedby={getFieldDescribedBy(vcardPhoneId, phoneError)}
          maxLength={200}
          autoComplete="tel"
        />
        <FormFieldFeedback
          id={vcardPhoneId}
          hasError={phoneError}
          error={errorMessage(errors, 'phone')}
        >
          Opcional, máximo 200 caracteres.
        </FormFieldFeedback>
      </Field>

      <Field data-invalid={getFieldInvalidValue(emailError)}>
        <FieldLabel htmlFor={vcardEmailId}>Email</FieldLabel>
        <Input
          id={vcardEmailId}
          type="email"
          placeholder="correo@ejemplo.com"
          value={vcardData?.email || ''}
          onChange={(e) => onChange('email', e.target.value)}
          onBlur={() => onBlur('email')}
          aria-invalid={emailError}
          aria-describedby={getFieldDescribedBy(vcardEmailId, emailError)}
          maxLength={200}
          autoComplete="email"
        />
        <FormFieldFeedback
          id={vcardEmailId}
          hasError={emailError}
          error={errorMessage(errors, 'email')}
        >
          Opcional, máximo 200 caracteres.
        </FormFieldFeedback>
      </Field>

      <Field data-invalid={getFieldInvalidValue(organizationError)}>
        <FieldLabel htmlFor={vcardOrgId}>Organización</FieldLabel>
        <Input
          id={vcardOrgId}
          type="text"
          placeholder="Mi Empresa S.L."
          value={vcardData?.organization || ''}
          onChange={(e) => onChange('organization', e.target.value)}
          onBlur={() => onBlur('organization')}
          aria-invalid={organizationError}
          aria-describedby={getFieldDescribedBy(vcardOrgId, organizationError)}
          maxLength={200}
          autoComplete="organization"
        />
        <FormFieldFeedback
          id={vcardOrgId}
          hasError={organizationError}
          error={errorMessage(errors, 'organization')}
        >
          Opcional, máximo 200 caracteres.
        </FormFieldFeedback>
      </Field>

      <Field data-invalid={getFieldInvalidValue(jobTitleError)}>
        <FieldLabel htmlFor={vcardJobTitleId}>Cargo</FieldLabel>
        <Input
          id={vcardJobTitleId}
          type="text"
          placeholder="Director General"
          value={vcardData?.jobTitle || ''}
          onChange={(e) => onChange('jobTitle', e.target.value)}
          onBlur={() => onBlur('jobTitle')}
          aria-invalid={jobTitleError}
          aria-describedby={getFieldDescribedBy(vcardJobTitleId, jobTitleError)}
          maxLength={200}
          autoComplete="organization-title"
        />
        <FormFieldFeedback
          id={vcardJobTitleId}
          hasError={jobTitleError}
          error={errorMessage(errors, 'jobTitle')}
        >
          Opcional, máximo 200 caracteres.
        </FormFieldFeedback>
      </Field>

      <Field data-invalid={getFieldInvalidValue(websiteError)}>
        <FieldLabel htmlFor={vcardWebsiteId}>Sitio web</FieldLabel>
        <Input
          id={vcardWebsiteId}
          type="url"
          placeholder="https://miempresa.com"
          value={vcardData?.website || ''}
          onChange={(e) => onChange('website', e.target.value)}
          onBlur={() => onBlur('website')}
          aria-invalid={websiteError}
          aria-describedby={getFieldDescribedBy(vcardWebsiteId, websiteError)}
          maxLength={200}
          autoComplete="url"
        />
        <FormFieldFeedback
          id={vcardWebsiteId}
          hasError={websiteError}
          error={errorMessage(errors, 'website')}
        >
          Opcional, máximo 200 caracteres. Debe incluir http:// o https://.
        </FormFieldFeedback>
      </Field>

      <Field data-invalid={getFieldInvalidValue(addressError)}>
        <FieldLabel htmlFor={vcardAddressId}>Dirección</FieldLabel>
        <Textarea
          id={vcardAddressId}
          placeholder="Calle Mayor 123, 28001 Madrid, España"
          value={vcardData?.address || ''}
          onChange={(e) => onChange('address', e.target.value)}
          onBlur={() => onBlur('address')}
          aria-invalid={addressError}
          aria-describedby={getFieldDescribedBy(vcardAddressId, addressError)}
          maxLength={200}
          rows={2}
        />
        <FormFieldFeedback
          id={vcardAddressId}
          hasError={addressError}
          error={errorMessage(errors, 'address')}
        >
          Opcional, máximo 200 caracteres.
        </FormFieldFeedback>
      </Field>
    </FieldGroup>
  )
}
