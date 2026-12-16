/**
 * GenerarUnQR - Formulario contextual por tipo de QR
 * Cada tipo muestra solo sus campos con etiqueta, ayuda y validación
 * Validación en blur y al solicitar generación (FR-003)
 */

'use client'

import { useId } from 'react'
import { LinkIcon } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Field, FieldLabel, FieldDescription, FieldError, FieldGroup } from '@/components/ui/field'
import type {
  QrType,
  QrInput,
  UrlInput,
  WifiInput,
  WhatsappInput,
  PhoneInput,
  TextInput,
  EmailInput,
  VcardInput,
} from '@/features/qr-generator/domain'

interface QrFormProps {
  type: QrType
  data: QrInput | undefined
  onChange: (field: string, value: string) => void
  onBlur: (field: string) => void
  errors?: Array<{ field: string; code: string; message: string }>
  touchedFields?: Set<string>
  submitted?: boolean
}

function isUrlInput(data: QrInput | undefined): data is UrlInput {
  return data?.type === 'url'
}

function isWifiInput(data: QrInput | undefined): data is WifiInput {
  return data?.type === 'wifi'
}

function isWhatsappInput(data: QrInput | undefined): data is WhatsappInput {
  return data?.type === 'whatsapp'
}

function isPhoneInput(data: QrInput | undefined): data is PhoneInput {
  return data?.type === 'phone'
}

function isTextInput(data: QrInput | undefined): data is TextInput {
  return data?.type === 'text'
}

function isEmailInput(data: QrInput | undefined): data is EmailInput {
  return data?.type === 'email'
}

function isVcardInput(data: QrInput | undefined): data is VcardInput {
  return data?.type === 'vcard'
}

function getError(errors: QrFormProps['errors'], field: string) {
  return errors?.find((e) => e.field === field)
}

function hasError(
  errors: QrFormProps['errors'],
  field: string,
  touchedFields: Set<string> | undefined,
  submitted?: boolean,
): boolean {
  const error = getError(errors, field)
  if (!error) return false
  // Mostrar error si: el campo fue tocado (blur) O se intentó generar (submitted)
  return (touchedFields?.has(field) ?? false) || (submitted ?? false)
}

function errorMessage(errors: QrFormProps['errors'], field: string) {
  return getError(errors, field)?.message
}

export function QrForm({
  type,
  data,
  onChange,
  onBlur,
  errors,
  touchedFields,
  submitted,
}: QrFormProps) {
  const urlId = useId()
  const wifiSsidId = useId()
  const wifiPasswordId = useId()
  const whatsappPhoneId = useId()
  const whatsappMessageId = useId()
  const phoneId = useId()
  const textId = useId()
  const emailToId = useId()
  const emailSubjectId = useId()
  const emailBodyId = useId()
  const vcardFirstNameId = useId()
  const vcardLastNameId = useId()
  const vcardPhoneId = useId()
  const vcardEmailId = useId()
  const vcardOrgId = useId()
  const vcardJobTitleId = useId()
  const vcardWebsiteId = useId()
  const vcardAddressId = useId()

  const renderUrlForm = () => {
    const urlData = isUrlInput(data) ? data : undefined
    const fieldHasError: boolean = hasError(errors, 'url', touchedFields, submitted)
    return (
      <FieldGroup>
        <Field data-invalid={fieldHasError ? 'true' : 'false'}>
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
              aria-invalid={fieldHasError as boolean}
              aria-describedby={fieldHasError ? `${urlId}-error` : `${urlId}-help`}
              autoComplete="url"
              inputMode="url"
              className="pl-9"
            />
          </div>
          {fieldHasError ? (
            <FieldError id={`${urlId}-error`}>{errorMessage(errors, 'url')}</FieldError>
          ) : (
            <FieldDescription id={`${urlId}-help`}>
              El código se actualiza mientras escribes.
            </FieldDescription>
          )}
        </Field>
      </FieldGroup>
    )
  }

  const renderWifiForm = () => {
    const wifiData = isWifiInput(data) ? data : undefined
    const ssidError: boolean = hasError(errors, 'ssid', touchedFields, submitted)
    const securityError: boolean = hasError(errors, 'security', touchedFields, submitted)
    const passwordError: boolean = hasError(errors, 'password', touchedFields, submitted)
    return (
      <FieldGroup>
        <Field data-invalid={ssidError ? 'true' : 'false'}>
          <FieldLabel htmlFor={wifiSsidId}>Nombre de la red (SSID) *</FieldLabel>
          <Input
            id={wifiSsidId}
            type="text"
            placeholder="MiWiFi_Casa"
            value={wifiData?.ssid || ''}
            onChange={(e) => onChange('ssid', e.target.value)}
            onBlur={() => onBlur('ssid')}
            aria-invalid={ssidError as boolean}
            aria-describedby={ssidError ? `${wifiSsidId}-error` : `${wifiSsidId}-help`}
            maxLength={32}
            autoComplete="off"
          />
          {ssidError ? (
            <FieldError id={`${wifiSsidId}-error`}>{errorMessage(errors, 'ssid')}</FieldError>
          ) : (
            <FieldDescription id={`${wifiSsidId}-help`}>
              1-32 caracteres. Se escapan automáticamente caracteres especiales.
            </FieldDescription>
          )}
        </Field>

        <Field data-invalid={securityError ? 'true' : 'false'}>
          <FieldLabel htmlFor={wifiSsidId + '-security'}>Seguridad *</FieldLabel>
          <Select
            value={wifiData?.security || 'WPA'}
            onValueChange={(value) => {
              if (value) onChange('security', value)
            }}
            aria-invalid={securityError as boolean}
            aria-describedby={securityError ? `${wifiSsidId}-security-error` : undefined}
          >
            <SelectTrigger
              id={`${wifiSsidId}-security`}
              className="w-full"
              onBlur={() => onBlur('security')}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="WPA">WPA / WPA2 / WPA3 (Recomendado)</SelectItem>
              <SelectItem value="WEP">WEP (Solo compatibilidad heredada)</SelectItem>
              <SelectItem value="OPEN">Abierta (Sin contraseña)</SelectItem>
            </SelectContent>
          </Select>
          {securityError && (
            <FieldError id={`${wifiSsidId}-security-error`}>
              {errorMessage(errors, 'security')}
            </FieldError>
          )}
        </Field>

        <Field data-invalid={passwordError ? 'true' : 'false'}>
          <FieldLabel htmlFor={wifiPasswordId}>
            Contraseña {wifiData?.security !== 'OPEN' ? '*' : '(no aplica)'}
          </FieldLabel>
          <Input
            id={wifiPasswordId}
            type="password"
            placeholder={
              wifiData?.security === 'WPA'
                ? 'Mínimo 8 caracteres'
                : wifiData?.security === 'WEP'
                  ? 'Requerida para WEP'
                  : 'No se usa en redes abiertas'
            }
            value={wifiData?.password || ''}
            onChange={(e) => onChange('password', e.target.value)}
            onBlur={() => onBlur('password')}
            disabled={wifiData?.security === 'OPEN'}
            aria-invalid={passwordError as boolean}
            aria-describedby={passwordError ? `${wifiPasswordId}-error` : `${wifiPasswordId}-help`}
            autoComplete="off"
            maxLength={63}
          />
          {passwordError ? (
            <FieldError id={`${wifiPasswordId}-error`}>
              {errorMessage(errors, 'password')}
            </FieldError>
          ) : (
            <FieldDescription id={`${wifiPasswordId}-help`}>
              {wifiData?.security === 'WPA'
                ? '8-63 caracteres. Se escapan automáticamente caracteres especiales.'
                : wifiData?.security === 'WEP'
                  ? 'Requerida para WEP, máximo 63 caracteres.'
                  : 'No se incluye en el QR para redes abiertas.'}
            </FieldDescription>
          )}
        </Field>

        <Field>
          <FieldLabel htmlFor={wifiSsidId + '-hidden'}>Red oculta</FieldLabel>
          <div className="flex items-center gap-2">
            <input
              id={`${wifiSsidId}-hidden`}
              type="checkbox"
              checked={wifiData?.hidden || false}
              onChange={(e) => onChange('hidden', String(e.target.checked))}
              onBlur={() => onBlur('hidden')}
              className="border-input text-primary focus-visible:ring-ring h-4 w-4 rounded bg-transparent focus-visible:ring-2"
            />
            <label
              htmlFor={`${wifiSsidId}-hidden`}
              className="text-foreground cursor-pointer text-sm"
            >
              Esta red no emite su SSID (hidden network)
            </label>
          </div>
          <FieldDescription>
            Si está activado, el QR indicará que la red es oculta.
          </FieldDescription>
        </Field>
      </FieldGroup>
    )
  }

  const renderWhatsappForm = () => {
    const whatsappData = isWhatsappInput(data) ? data : undefined
    const phoneError: boolean = hasError(errors, 'phone', touchedFields, submitted)
    const messageError: boolean = hasError(errors, 'message', touchedFields, submitted)
    return (
      <FieldGroup>
        <Field data-invalid={phoneError ? 'true' : 'false'}>
          <FieldLabel htmlFor={whatsappPhoneId}>Número con código de país *</FieldLabel>
          <Input
            id={whatsappPhoneId}
            type="tel"
            placeholder="+34 600 123 456"
            value={whatsappData?.phone || ''}
            onChange={(e) => onChange('phone', e.target.value)}
            onBlur={() => onBlur('phone')}
            aria-invalid={phoneError as boolean}
            aria-describedby={phoneError ? `${whatsappPhoneId}-error` : `${whatsappPhoneId}-help`}
            autoComplete="tel"
            inputMode="tel"
            maxLength={20}
          />
          {phoneError ? (
            <FieldError id={`${whatsappPhoneId}-error`}>{errorMessage(errors, 'phone')}</FieldError>
          ) : (
            <FieldDescription id={`${whatsappPhoneId}-help`}>
              7-15 dígitos. Se eliminan espacios, guiones y paréntesis automáticamente.
            </FieldDescription>
          )}
        </Field>

        <Field data-invalid={messageError ? 'true' : 'false'}>
          <FieldLabel htmlFor={whatsappMessageId}>Mensaje inicial</FieldLabel>
          <Textarea
            id={whatsappMessageId}
            placeholder="Hola, vi tu código QR..."
            value={whatsappData?.message || ''}
            onChange={(e) => onChange('message', e.target.value)}
            onBlur={() => onBlur('message')}
            aria-invalid={messageError as boolean}
            aria-describedby={
              messageError ? `${whatsappMessageId}-error` : `${whatsappMessageId}-help`
            }
            maxLength={500}
            rows={3}
          />
          {messageError ? (
            <FieldError id={`${whatsappMessageId}-error`}>
              {errorMessage(errors, 'message')}
            </FieldError>
          ) : (
            <FieldDescription id={`${whatsappMessageId}-help`}>
              Opcional, máximo 500 caracteres. Se codifica automáticamente.
            </FieldDescription>
          )}
        </Field>
      </FieldGroup>
    )
  }

  const renderPhoneForm = () => {
    const phoneData = isPhoneInput(data) ? data : undefined
    const phoneError: boolean = hasError(errors, 'phone', touchedFields, submitted)
    return (
      <FieldGroup>
        <Field data-invalid={phoneError ? 'true' : 'false'}>
          <FieldLabel htmlFor={phoneId}>Número de teléfono *</FieldLabel>
          <Input
            id={phoneId}
            type="tel"
            placeholder="+34 600 123 456"
            value={phoneData?.phone || ''}
            onChange={(e) => onChange('phone', e.target.value)}
            onBlur={() => onBlur('phone')}
            aria-invalid={phoneError as boolean}
            aria-describedby={phoneError ? `${phoneId}-error` : `${phoneId}-help`}
            autoComplete="tel"
            inputMode="tel"
            maxLength={20}
          />
          {phoneError ? (
            <FieldError id={`${phoneId}-error`}>{errorMessage(errors, 'phone')}</FieldError>
          ) : (
            <FieldDescription id={`${phoneId}-help`}>
              7-15 dígitos. Se recomienda incluir prefijo internacional (ej: +34).
            </FieldDescription>
          )}
        </Field>
      </FieldGroup>
    )
  }

  const renderTextForm = () => {
    const textData = isTextInput(data) ? data : undefined
    const textError: boolean = hasError(errors, 'text', touchedFields, submitted)
    return (
      <FieldGroup>
        <Field data-invalid={textError ? 'true' : 'false'}>
          <FieldLabel htmlFor={textId}>Texto del QR *</FieldLabel>
          <Textarea
            id={textId}
            placeholder="Escribe el texto que quieres codificar..."
            value={textData?.text || ''}
            onChange={(e) => onChange('text', e.target.value)}
            onBlur={() => onBlur('text')}
            aria-invalid={textError as boolean}
            aria-describedby={textError ? `${textId}-error` : `${textId}-help`}
            maxLength={1000}
            rows={4}
          />
          {textError ? (
            <FieldError id={`${textId}-error`}>{errorMessage(errors, 'text')}</FieldError>
          ) : (
            <FieldDescription id={`${textId}-help`}>
              Máximo 1000 caracteres. Se conservan saltos de línea, acentos y emojis.
              <span className="text-muted-foreground ml-2">{textData?.text?.length || 0}/1000</span>
            </FieldDescription>
          )}
        </Field>
      </FieldGroup>
    )
  }

  const renderEmailForm = () => {
    const emailData = isEmailInput(data) ? data : undefined
    const toError: boolean = hasError(errors, 'to', touchedFields, submitted)
    const subjectError: boolean = hasError(errors, 'subject', touchedFields, submitted)
    const bodyError: boolean = hasError(errors, 'body', touchedFields, submitted)
    return (
      <FieldGroup>
        <Field data-invalid={toError ? 'true' : 'false'}>
          <FieldLabel htmlFor={emailToId}>Destinatario *</FieldLabel>
          <Input
            id={emailToId}
            type="email"
            placeholder="correo@ejemplo.com"
            value={emailData?.to || ''}
            onChange={(e) => onChange('to', e.target.value)}
            onBlur={() => onBlur('to')}
            aria-invalid={toError as boolean}
            aria-describedby={toError ? `${emailToId}-error` : `${emailToId}-help`}
            autoComplete="email"
            inputMode="email"
            maxLength={254}
          />
          {toError ? (
            <FieldError id={`${emailToId}-error`}>{errorMessage(errors, 'to')}</FieldError>
          ) : (
            <FieldDescription id={`${emailToId}-help`}>Máximo 254 caracteres.</FieldDescription>
          )}
        </Field>

        <Field data-invalid={subjectError ? 'true' : 'false'}>
          <FieldLabel htmlFor={emailSubjectId}>Asunto</FieldLabel>
          <Input
            id={emailSubjectId}
            type="text"
            placeholder="Asunto del correo"
            value={emailData?.subject || ''}
            onChange={(e) => onChange('subject', e.target.value)}
            onBlur={() => onBlur('subject')}
            aria-invalid={subjectError as boolean}
            aria-describedby={subjectError ? `${emailSubjectId}-error` : `${emailSubjectId}-help`}
            maxLength={100}
          />
          {subjectError ? (
            <FieldError id={`${emailSubjectId}-error`}>
              {errorMessage(errors, 'subject')}
            </FieldError>
          ) : (
            <FieldDescription id={`${emailSubjectId}-help`}>
              Opcional, máximo 100 caracteres.
            </FieldDescription>
          )}
        </Field>

        <Field data-invalid={bodyError ? 'true' : 'false'}>
          <FieldLabel htmlFor={emailBodyId}>Cuerpo del mensaje</FieldLabel>
          <Textarea
            id={emailBodyId}
            placeholder="Cuerpo del mensaje..."
            value={emailData?.body || ''}
            onChange={(e) => onChange('body', e.target.value)}
            onBlur={() => onBlur('body')}
            aria-invalid={bodyError as boolean}
            aria-describedby={bodyError ? `${emailBodyId}-error` : `${emailBodyId}-help`}
            maxLength={500}
            rows={3}
          />
          {bodyError ? (
            <FieldError id={`${emailBodyId}-error`}>{errorMessage(errors, 'body')}</FieldError>
          ) : (
            <FieldDescription id={`${emailBodyId}-help`}>
              Opcional, máximo 500 caracteres.
            </FieldDescription>
          )}
        </Field>
      </FieldGroup>
    )
  }

  const renderVcardForm = () => {
    const vcardData = isVcardInput(data) ? data : undefined
    const firstNameError: boolean = hasError(errors, 'firstName', touchedFields, submitted)
    const lastNameError: boolean = hasError(errors, 'lastName', touchedFields, submitted)
    const phoneError: boolean = hasError(errors, 'phone', touchedFields, submitted)
    const emailError: boolean = hasError(errors, 'email', touchedFields, submitted)
    const organizationError: boolean = hasError(errors, 'organization', touchedFields, submitted)
    const jobTitleError: boolean = hasError(errors, 'jobTitle', touchedFields, submitted)
    const websiteError: boolean = hasError(errors, 'website', touchedFields, submitted)
    const addressError: boolean = hasError(errors, 'address', touchedFields, submitted)
    return (
      <FieldGroup>
        <Field data-invalid={firstNameError ? 'true' : 'false'}>
          <FieldLabel htmlFor={vcardFirstNameId}>Nombre *</FieldLabel>
          <Input
            id={vcardFirstNameId}
            type="text"
            placeholder="Juan"
            value={vcardData?.firstName || ''}
            onChange={(e) => onChange('firstName', e.target.value)}
            onBlur={() => onBlur('firstName')}
            aria-invalid={firstNameError as boolean}
            aria-describedby={
              firstNameError ? `${vcardFirstNameId}-error` : `${vcardFirstNameId}-help`
            }
            maxLength={100}
            autoComplete="given-name"
          />
          {firstNameError ? (
            <FieldError id={`${vcardFirstNameId}-error`}>
              {errorMessage(errors, 'firstName')}
            </FieldError>
          ) : (
            <FieldDescription id={`${vcardFirstNameId}-help`}>
              Obligatorio, máximo 100 caracteres.
            </FieldDescription>
          )}
        </Field>

        <Field data-invalid={lastNameError ? 'true' : 'false'}>
          <FieldLabel htmlFor={vcardLastNameId}>Apellido</FieldLabel>
          <Input
            id={vcardLastNameId}
            type="text"
            placeholder="García"
            value={vcardData?.lastName || ''}
            onChange={(e) => onChange('lastName', e.target.value)}
            onBlur={() => onBlur('lastName')}
            aria-invalid={lastNameError as boolean}
            aria-describedby={
              lastNameError ? `${vcardLastNameId}-error` : `${vcardLastNameId}-help`
            }
            maxLength={100}
            autoComplete="family-name"
          />
          {lastNameError ? (
            <FieldError id={`${vcardLastNameId}-error`}>
              {errorMessage(errors, 'lastName')}
            </FieldError>
          ) : (
            <FieldDescription id={`${vcardLastNameId}-help`}>
              Opcional, máximo 100 caracteres.
            </FieldDescription>
          )}
        </Field>

        <Field data-invalid={phoneError ? 'true' : 'false'}>
          <FieldLabel htmlFor={vcardPhoneId}>Teléfono</FieldLabel>
          <Input
            id={vcardPhoneId}
            type="tel"
            placeholder="+34 600 123 456"
            value={vcardData?.phone || ''}
            onChange={(e) => onChange('phone', e.target.value)}
            onBlur={() => onBlur('phone')}
            aria-invalid={phoneError as boolean}
            aria-describedby={phoneError ? `${vcardPhoneId}-error` : `${vcardPhoneId}-help`}
            maxLength={200}
            autoComplete="tel"
          />
          {phoneError ? (
            <FieldError id={`${vcardPhoneId}-error`}>{errorMessage(errors, 'phone')}</FieldError>
          ) : (
            <FieldDescription id={`${vcardPhoneId}-help`}>
              Opcional, máximo 200 caracteres.
            </FieldDescription>
          )}
        </Field>

        <Field data-invalid={emailError ? 'true' : 'false'}>
          <FieldLabel htmlFor={vcardEmailId}>Email</FieldLabel>
          <Input
            id={vcardEmailId}
            type="email"
            placeholder="correo@ejemplo.com"
            value={vcardData?.email || ''}
            onChange={(e) => onChange('email', e.target.value)}
            onBlur={() => onBlur('email')}
            aria-invalid={emailError as boolean}
            aria-describedby={emailError ? `${vcardEmailId}-error` : `${vcardEmailId}-help`}
            maxLength={200}
            autoComplete="email"
          />
          {emailError ? (
            <FieldError id={`${vcardEmailId}-error`}>{errorMessage(errors, 'email')}</FieldError>
          ) : (
            <FieldDescription id={`${vcardEmailId}-help`}>
              Opcional, máximo 200 caracteres.
            </FieldDescription>
          )}
        </Field>

        <Field data-invalid={organizationError ? 'true' : 'false'}>
          <FieldLabel htmlFor={vcardOrgId}>Organización</FieldLabel>
          <Input
            id={vcardOrgId}
            type="text"
            placeholder="Mi Empresa S.L."
            value={vcardData?.organization || ''}
            onChange={(e) => onChange('organization', e.target.value)}
            onBlur={() => onBlur('organization')}
            aria-invalid={organizationError as boolean}
            aria-describedby={organizationError ? `${vcardOrgId}-error` : `${vcardOrgId}-help`}
            maxLength={200}
            autoComplete="organization"
          />
          {organizationError ? (
            <FieldError id={`${vcardOrgId}-error`}>
              {errorMessage(errors, 'organization')}
            </FieldError>
          ) : (
            <FieldDescription id={`${vcardOrgId}-help`}>
              Opcional, máximo 200 caracteres.
            </FieldDescription>
          )}
        </Field>

        <Field data-invalid={jobTitleError ? 'true' : 'false'}>
          <FieldLabel htmlFor={vcardJobTitleId}>Cargo</FieldLabel>
          <Input
            id={vcardJobTitleId}
            type="text"
            placeholder="Director General"
            value={vcardData?.jobTitle || ''}
            onChange={(e) => onChange('jobTitle', e.target.value)}
            onBlur={() => onBlur('jobTitle')}
            aria-invalid={jobTitleError as boolean}
            aria-describedby={
              jobTitleError ? `${vcardJobTitleId}-error` : `${vcardJobTitleId}-help`
            }
            maxLength={200}
            autoComplete="organization-title"
          />
          {jobTitleError ? (
            <FieldError id={`${vcardJobTitleId}-error`}>
              {errorMessage(errors, 'jobTitle')}
            </FieldError>
          ) : (
            <FieldDescription id={`${vcardJobTitleId}-help`}>
              Opcional, máximo 200 caracteres.
            </FieldDescription>
          )}
        </Field>

        <Field data-invalid={websiteError ? 'true' : 'false'}>
          <FieldLabel htmlFor={vcardWebsiteId}>Sitio web</FieldLabel>
          <Input
            id={vcardWebsiteId}
            type="url"
            placeholder="https://miempresa.com"
            value={vcardData?.website || ''}
            onChange={(e) => onChange('website', e.target.value)}
            onBlur={() => onBlur('website')}
            aria-invalid={websiteError as boolean}
            aria-describedby={websiteError ? `${vcardWebsiteId}-error` : `${vcardWebsiteId}-help`}
            maxLength={200}
            autoComplete="url"
          />
          {websiteError ? (
            <FieldError id={`${vcardWebsiteId}-error`}>
              {errorMessage(errors, 'website')}
            </FieldError>
          ) : (
            <FieldDescription id={`${vcardWebsiteId}-help`}>
              Opcional, máximo 200 caracteres. Debe incluir http:// o https://.
            </FieldDescription>
          )}
        </Field>

        <Field data-invalid={addressError ? 'true' : 'false'}>
          <FieldLabel htmlFor={vcardAddressId}>Dirección</FieldLabel>
          <Textarea
            id={vcardAddressId}
            placeholder="Calle Mayor 123, 28001 Madrid, España"
            value={vcardData?.address || ''}
            onChange={(e) => onChange('address', e.target.value)}
            onBlur={() => onBlur('address')}
            aria-invalid={addressError as boolean}
            aria-describedby={addressError ? `${vcardAddressId}-error` : `${vcardAddressId}-help`}
            maxLength={200}
            rows={2}
          />
          {addressError ? (
            <FieldError id={`${vcardAddressId}-error`}>
              {errorMessage(errors, 'address')}
            </FieldError>
          ) : (
            <FieldDescription id={`${vcardAddressId}-help`}>
              Opcional, máximo 200 caracteres.
            </FieldDescription>
          )}
        </Field>
      </FieldGroup>
    )
  }

  return (
    <div className="flex flex-col gap-4" role="form" aria-label={`Formulario ${type}`}>
      {type === 'url' && renderUrlForm()}
      {type === 'wifi' && renderWifiForm()}
      {type === 'whatsapp' && renderWhatsappForm()}
      {type === 'phone' && renderPhoneForm()}
      {type === 'text' && renderTextForm()}
      {type === 'email' && renderEmailForm()}
      {type === 'vcard' && renderVcardForm()}
    </div>
  )
}
