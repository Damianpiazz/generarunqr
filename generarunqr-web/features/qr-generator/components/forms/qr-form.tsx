/**
 * GenerarUnQR - Formulario contextual por tipo de QR
 * Cada tipo muestra solo sus campos con etiqueta, ayuda y validación
 */

'use client'

import { useId } from 'react'
import { cn } from '@/lib/utils'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldGroup,
} from '@/components/ui/field'
import { validateContrast } from '@/features/qr-generator/domain'
import type { QrType, QrInput, UrlInput, WifiInput, WhatsappInput, PhoneInput, TextInput, EmailInput, VcardInput } from '@/features/qr-generator/domain'

interface QrFormProps {
  type: QrType
  data: QrInput | undefined
  onChange: (field: string, value: string) => void
  errors?: Array<{ field: string; code: string; message: string }>
}

// Type guards para estrechar el tipo union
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

export function QrForm({ type, data, onChange, errors }: QrFormProps) {
  const getError = (field: string) => errors?.find((e) => e.field === field)
  const hasError = (field: string) => !!getError(field)
  const errorMessage = (field: string) => getError(field)?.message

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
    return (
      <FieldGroup>
        <Field data-invalid={hasError('url')}>
          <FieldLabel htmlFor={urlId}>Enlace de destino *</FieldLabel>
          <Input
            id={urlId}
            type="url"
            placeholder="https://ejemplo.com"
            value={urlData?.url || ''}
            onChange={(e) => onChange('url', e.target.value)}
            aria-invalid={hasError('url')}
            aria-describedby={hasError('url') ? `${urlId}-error` : `${urlId}-help`}
            autoComplete="url"
            inputMode="url"
          />
          {hasError('url') ? (
            <FieldError id={`${urlId}-error`}>{errorMessage('url')}</FieldError>
          ) : (
            <FieldDescription id={`${urlId}-help`}>El código se actualiza mientras escribes.</FieldDescription>
          )}
        </Field>
      </FieldGroup>
    )
  }

  const renderWifiForm = () => {
    const wifiData = isWifiInput(data) ? data : undefined
    return (
      <FieldGroup>
        <Field data-invalid={hasError('ssid')}>
          <FieldLabel htmlFor={wifiSsidId}>Nombre de la red (SSID) *</FieldLabel>
          <Input
            id={wifiSsidId}
            type="text"
            placeholder="MiWiFi_Casa"
            value={wifiData?.ssid || ''}
            onChange={(e) => onChange('ssid', e.target.value)}
            aria-invalid={hasError('ssid')}
            aria-describedby={hasError('ssid') ? `${wifiSsidId}-error` : `${wifiSsidId}-help`}
            maxLength={32}
            autoComplete="off"
          />
          {hasError('ssid') ? (
            <FieldError id={`${wifiSsidId}-error`}>{errorMessage('ssid')}</FieldError>
          ) : (
            <FieldDescription id={`${wifiSsidId}-help`}>1-32 caracteres. Se escapan automáticamente caracteres especiales.</FieldDescription>
          )}
        </Field>

        <Field data-invalid={hasError('security')}>
          <FieldLabel htmlFor={wifiSsidId + '-security'}>Seguridad *</FieldLabel>
          <Select
            value={wifiData?.security || 'WPA'}
            onValueChange={(value) => { if (value) onChange('security', value) }}
            aria-invalid={hasError('security')}
            aria-describedby={hasError('security') ? `${wifiSsidId}-security-error` : undefined}
          >
            <SelectTrigger id={`${wifiSsidId}-security`} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="WPA">WPA / WPA2 / WPA3 (Recomendado)</SelectItem>
              <SelectItem value="WEP">WEP (Solo compatibilidad heredada)</SelectItem>
              <SelectItem value="OPEN">Abierta (Sin contraseña)</SelectItem>
            </SelectContent>
          </Select>
          {hasError('security') && (
            <FieldError id={`${wifiSsidId}-security-error`}>{errorMessage('security')}</FieldError>
          )}
        </Field>

        <Field data-invalid={hasError('password')}>
          <FieldLabel htmlFor={wifiPasswordId}>
            Contraseña {wifiData?.security !== 'OPEN' ? '*' : '(no aplica)'}
          </FieldLabel>
          <Input
            id={wifiPasswordId}
            type="password"
            placeholder={wifiData?.security === 'WPA' ? 'Mínimo 8 caracteres' : wifiData?.security === 'WEP' ? 'Requerida para WEP' : 'No se usa en redes abiertas'}
            value={wifiData?.password || ''}
            onChange={(e) => onChange('password', e.target.value)}
            disabled={wifiData?.security === 'OPEN'}
            aria-invalid={hasError('password')}
            aria-describedby={hasError('password') ? `${wifiPasswordId}-error` : `${wifiPasswordId}-help`}
            autoComplete="off"
            maxLength={63}
          />
          {hasError('password') ? (
            <FieldError id={`${wifiPasswordId}-error`}>{errorMessage('password')}</FieldError>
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
              className="h-4 w-4 rounded border-input bg-transparent text-primary focus-visible:ring-2 focus-visible:ring-ring"
            />
            <label htmlFor={`${wifiSsidId}-hidden`} className="text-sm text-foreground cursor-pointer">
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
    return (
      <FieldGroup>
        <Field data-invalid={hasError('phone')}>
          <FieldLabel htmlFor={whatsappPhoneId}>Número con código de país *</FieldLabel>
          <Input
            id={whatsappPhoneId}
            type="tel"
            placeholder="+34 600 123 456"
            value={whatsappData?.phone || ''}
            onChange={(e) => onChange('phone', e.target.value)}
            aria-invalid={hasError('phone')}
            aria-describedby={hasError('phone') ? `${whatsappPhoneId}-error` : `${whatsappPhoneId}-help`}
            autoComplete="tel"
            inputMode="tel"
            maxLength={20}
          />
          {hasError('phone') ? (
            <FieldError id={`${whatsappPhoneId}-error`}>{errorMessage('phone')}</FieldError>
          ) : (
            <FieldDescription id={`${whatsappPhoneId}-help`}>7-15 dígitos. Se eliminan espacios, guiones y paréntesis automáticamente.</FieldDescription>
          )}
        </Field>

        <Field data-invalid={hasError('message')}>
          <FieldLabel htmlFor={whatsappMessageId}>Mensaje inicial</FieldLabel>
          <Textarea
            id={whatsappMessageId}
            placeholder="Hola, vi tu código QR..."
            value={whatsappData?.message || ''}
            onChange={(e) => onChange('message', e.target.value)}
            aria-invalid={hasError('message')}
            aria-describedby={hasError('message') ? `${whatsappMessageId}-error` : `${whatsappMessageId}-help`}
            maxLength={500}
            rows={3}
          />
          {hasError('message') ? (
            <FieldError id={`${whatsappMessageId}-error`}>{errorMessage('message')}</FieldError>
          ) : (
            <FieldDescription id={`${whatsappMessageId}-help`}>Opcional, máximo 500 caracteres. Se codifica automáticamente.</FieldDescription>
          )}
        </Field>
      </FieldGroup>
    )
  }

  const renderPhoneForm = () => {
    const phoneData = isPhoneInput(data) ? data : undefined
    return (
      <FieldGroup>
        <Field data-invalid={hasError('phone')}>
          <FieldLabel htmlFor={phoneId}>Número de teléfono *</FieldLabel>
          <Input
            id={phoneId}
            type="tel"
            placeholder="+34 600 123 456"
            value={phoneData?.phone || ''}
            onChange={(e) => onChange('phone', e.target.value)}
            aria-invalid={hasError('phone')}
            aria-describedby={hasError('phone') ? `${phoneId}-error` : `${phoneId}-help`}
            autoComplete="tel"
            inputMode="tel"
            maxLength={20}
          />
          {hasError('phone') ? (
            <FieldError id={`${phoneId}-error`}>{errorMessage('phone')}</FieldError>
          ) : (
            <FieldDescription id={`${phoneId}-help`}>7-15 dígitos. Se recomienda incluir prefijo internacional (ej: +34).</FieldDescription>
          )}
        </Field>
      </FieldGroup>
    )
  }

  const renderTextForm = () => {
    const textData = isTextInput(data) ? data : undefined
    return (
      <FieldGroup>
        <Field data-invalid={hasError('text')}>
          <FieldLabel htmlFor={textId}>Texto del QR *</FieldLabel>
          <Textarea
            id={textId}
            placeholder="Escribe el texto que quieres codificar..."
            value={textData?.text || ''}
            onChange={(e) => onChange('text', e.target.value)}
            aria-invalid={hasError('text')}
            aria-describedby={hasError('text') ? `${textId}-error` : `${textId}-help`}
            maxLength={1000}
            rows={4}
          />
          {hasError('text') ? (
            <FieldError id={`${textId}-error`}>{errorMessage('text')}</FieldError>
          ) : (
            <FieldDescription id={`${textId}-help`}>
              Máximo 1000 caracteres. Se conservan saltos de línea, acentos y emojis.
              <span className="ml-2 text-muted-foreground">{(textData?.text?.length || 0)}/1000</span>
            </FieldDescription>
          )}
        </Field>
      </FieldGroup>
    )
  }

  const renderEmailForm = () => {
    const emailData = isEmailInput(data) ? data : undefined
    return (
      <FieldGroup>
        <Field data-invalid={hasError('to')}>
          <FieldLabel htmlFor={emailToId}>Destinatario *</FieldLabel>
          <Input
            id={emailToId}
            type="email"
            placeholder="correo@ejemplo.com"
            value={emailData?.to || ''}
            onChange={(e) => onChange('to', e.target.value)}
            aria-invalid={hasError('to')}
            aria-describedby={hasError('to') ? `${emailToId}-error` : `${emailToId}-help`}
            autoComplete="email"
            inputMode="email"
            maxLength={254}
          />
          {hasError('to') ? (
            <FieldError id={`${emailToId}-error`}>{errorMessage('to')}</FieldError>
          ) : (
            <FieldDescription id={`${emailToId}-help`}>Máximo 254 caracteres.</FieldDescription>
          )}
        </Field>

        <Field data-invalid={hasError('subject')}>
          <FieldLabel htmlFor={emailSubjectId}>Asunto</FieldLabel>
          <Input
            id={emailSubjectId}
            type="text"
            placeholder="Asunto del correo"
            value={emailData?.subject || ''}
            onChange={(e) => onChange('subject', e.target.value)}
            aria-invalid={hasError('subject')}
            aria-describedby={hasError('subject') ? `${emailSubjectId}-error` : `${emailSubjectId}-help`}
            maxLength={100}
          />
          {hasError('subject') ? (
            <FieldError id={`${emailSubjectId}-error`}>{errorMessage('subject')}</FieldError>
          ) : (
            <FieldDescription id={`${emailSubjectId}-help`}>Opcional, máximo 100 caracteres.</FieldDescription>
          )}
        </Field>

        <Field data-invalid={hasError('body')}>
          <FieldLabel htmlFor={emailBodyId}>Cuerpo del mensaje</FieldLabel>
          <Textarea
            id={emailBodyId}
            placeholder="Cuerpo del mensaje..."
            value={emailData?.body || ''}
            onChange={(e) => onChange('body', e.target.value)}
            aria-invalid={hasError('body')}
            aria-describedby={hasError('body') ? `${emailBodyId}-error` : `${emailBodyId}-help`}
            maxLength={500}
            rows={3}
          />
          {hasError('body') ? (
            <FieldError id={`${emailBodyId}-error`}>{errorMessage('body')}</FieldError>
          ) : (
            <FieldDescription id={`${emailBodyId}-help`}>Opcional, máximo 500 caracteres.</FieldDescription>
          )}
        </Field>
      </FieldGroup>
    )
  }

  const renderVcardForm = () => {
    const vcardData = isVcardInput(data) ? data : undefined
    return (
      <FieldGroup>
        <Field data-invalid={hasError('firstName')}>
          <FieldLabel htmlFor={vcardFirstNameId}>Nombre *</FieldLabel>
          <Input
            id={vcardFirstNameId}
            type="text"
            placeholder="Juan"
            value={vcardData?.firstName || ''}
            onChange={(e) => onChange('firstName', e.target.value)}
            aria-invalid={hasError('firstName')}
            aria-describedby={hasError('firstName') ? `${vcardFirstNameId}-error` : `${vcardFirstNameId}-help`}
            maxLength={100}
            autoComplete="given-name"
          />
          {hasError('firstName') ? (
            <FieldError id={`${vcardFirstNameId}-error`}>{errorMessage('firstName')}</FieldError>
          ) : (
            <FieldDescription id={`${vcardFirstNameId}-help`}>Obligatorio, máximo 100 caracteres.</FieldDescription>
          )}
        </Field>

        <Field data-invalid={hasError('lastName')}>
          <FieldLabel htmlFor={vcardLastNameId}>Apellido</FieldLabel>
          <Input
            id={vcardLastNameId}
            type="text"
            placeholder="García"
            value={vcardData?.lastName || ''}
            onChange={(e) => onChange('lastName', e.target.value)}
            aria-invalid={hasError('lastName')}
            aria-describedby={hasError('lastName') ? `${vcardLastNameId}-error` : `${vcardLastNameId}-help`}
            maxLength={100}
            autoComplete="family-name"
          />
          {hasError('lastName') ? (
            <FieldError id={`${vcardLastNameId}-error`}>{errorMessage('lastName')}</FieldError>
          ) : (
            <FieldDescription id={`${vcardLastNameId}-help`}>Opcional, máximo 100 caracteres.</FieldDescription>
          )}
        </Field>

        <Field data-invalid={hasError('phone')}>
          <FieldLabel htmlFor={vcardPhoneId}>Teléfono</FieldLabel>
          <Input
            id={vcardPhoneId}
            type="tel"
            placeholder="+34 600 123 456"
            value={vcardData?.phone || ''}
            onChange={(e) => onChange('phone', e.target.value)}
            aria-invalid={hasError('phone')}
            aria-describedby={hasError('phone') ? `${vcardPhoneId}-error` : `${vcardPhoneId}-help`}
            maxLength={200}
            autoComplete="tel"
          />
          {hasError('phone') ? (
            <FieldError id={`${vcardPhoneId}-error`}>{errorMessage('phone')}</FieldError>
          ) : (
            <FieldDescription id={`${vcardPhoneId}-help`}>Opcional, máximo 200 caracteres.</FieldDescription>
          )}
        </Field>

        <Field data-invalid={hasError('email')}>
          <FieldLabel htmlFor={vcardEmailId}>Email</FieldLabel>
          <Input
            id={vcardEmailId}
            type="email"
            placeholder="correo@ejemplo.com"
            value={vcardData?.email || ''}
            onChange={(e) => onChange('email', e.target.value)}
            aria-invalid={hasError('email')}
            aria-describedby={hasError('email') ? `${vcardEmailId}-error` : `${vcardEmailId}-help`}
            maxLength={200}
            autoComplete="email"
          />
          {hasError('email') ? (
            <FieldError id={`${vcardEmailId}-error`}>{errorMessage('email')}</FieldError>
          ) : (
            <FieldDescription id={`${vcardEmailId}-help`}>Opcional, máximo 200 caracteres.</FieldDescription>
          )}
        </Field>

        <Field data-invalid={hasError('organization')}>
          <FieldLabel htmlFor={vcardOrgId}>Organización</FieldLabel>
          <Input
            id={vcardOrgId}
            type="text"
            placeholder="Mi Empresa S.L."
            value={vcardData?.organization || ''}
            onChange={(e) => onChange('organization', e.target.value)}
            aria-invalid={hasError('organization')}
            aria-describedby={hasError('organization') ? `${vcardOrgId}-error` : `${vcardOrgId}-help`}
            maxLength={200}
            autoComplete="organization"
          />
          {hasError('organization') ? (
            <FieldError id={`${vcardOrgId}-error`}>{errorMessage('organization')}</FieldError>
          ) : (
            <FieldDescription id={`${vcardOrgId}-help`}>Opcional, máximo 200 caracteres.</FieldDescription>
          )}
        </Field>

        <Field data-invalid={hasError('jobTitle')}>
          <FieldLabel htmlFor={vcardJobTitleId}>Cargo</FieldLabel>
          <Input
            id={vcardJobTitleId}
            type="text"
            placeholder="Director General"
            value={vcardData?.jobTitle || ''}
            onChange={(e) => onChange('jobTitle', e.target.value)}
            aria-invalid={hasError('jobTitle')}
            aria-describedby={hasError('jobTitle') ? `${vcardJobTitleId}-error` : `${vcardJobTitleId}-help`}
            maxLength={200}
            autoComplete="organization-title"
          />
          {hasError('jobTitle') ? (
            <FieldError id={`${vcardJobTitleId}-error`}>{errorMessage('jobTitle')}</FieldError>
          ) : (
            <FieldDescription id={`${vcardJobTitleId}-help`}>Opcional, máximo 200 caracteres.</FieldDescription>
          )}
        </Field>

        <Field data-invalid={hasError('website')}>
          <FieldLabel htmlFor={vcardWebsiteId}>Sitio web</FieldLabel>
          <Input
            id={vcardWebsiteId}
            type="url"
            placeholder="https://miempresa.com"
            value={vcardData?.website || ''}
            onChange={(e) => onChange('website', e.target.value)}
            aria-invalid={hasError('website')}
            aria-describedby={hasError('website') ? `${vcardWebsiteId}-error` : `${vcardWebsiteId}-help`}
            maxLength={200}
            autoComplete="url"
          />
          {hasError('website') ? (
            <FieldError id={`${vcardWebsiteId}-error`}>{errorMessage('website')}</FieldError>
          ) : (
            <FieldDescription id={`${vcardWebsiteId}-help`}>Opcional, máximo 200 caracteres. Debe incluir http:// o https://.</FieldDescription>
          )}
        </Field>

        <Field data-invalid={hasError('address')}>
          <FieldLabel htmlFor={vcardAddressId}>Dirección</FieldLabel>
          <Textarea
            id={vcardAddressId}
            placeholder="Calle Mayor 123, 28001 Madrid, España"
            value={vcardData?.address || ''}
            onChange={(e) => onChange('address', e.target.value)}
            aria-invalid={hasError('address')}
            aria-describedby={hasError('address') ? `${vcardAddressId}-error` : `${vcardAddressId}-help`}
            maxLength={200}
            rows={2}
          />
          {hasError('address') ? (
            <FieldError id={`${vcardAddressId}-error`}>{errorMessage('address')}</FieldError>
          ) : (
            <FieldDescription id={`${vcardAddressId}-help`}>Opcional, máximo 200 caracteres.</FieldDescription>
          )}
        </Field>
      </FieldGroup>
    )
  }

  return (
    <div className="space-y-4" role="form" aria-label={`Formulario ${type}`}>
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