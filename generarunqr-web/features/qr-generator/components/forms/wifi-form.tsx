'use client'

import { useId } from 'react'
import { Input } from '@/components/ui/input'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { FormFieldFeedback } from './form-field-feedback'
import {
  errorMessage,
  getFieldDescribedBy,
  getFieldInvalidValue,
  getWifiPasswordHelp,
  getWifiPasswordLabelSuffix,
  getWifiPasswordPlaceholder,
  hasError,
  type QrFormFieldProps,
} from './qr-form-helpers'

export function WifiForm({
  data,
  onChange,
  onBlur,
  errors,
  touchedFields,
  submitted,
}: QrFormFieldProps) {
  const wifiSsidId = useId()
  const wifiPasswordId = useId()
  const wifiData = data?.type === 'wifi' ? data : undefined
  const ssidError = hasError(errors, 'ssid', touchedFields, submitted)
  const securityError = hasError(errors, 'security', touchedFields, submitted)
  const passwordError = hasError(errors, 'password', touchedFields, submitted)

  return (
    <FieldGroup>
      <Field data-invalid={getFieldInvalidValue(ssidError)}>
        <FieldLabel htmlFor={wifiSsidId}>Nombre de la red (SSID) *</FieldLabel>
        <Input
          id={wifiSsidId}
          type="text"
          placeholder="MiWiFi_Casa"
          value={wifiData?.ssid || ''}
          onChange={(e) => onChange('ssid', e.target.value)}
          onBlur={() => onBlur('ssid')}
          aria-invalid={ssidError}
          aria-describedby={getFieldDescribedBy(wifiSsidId, ssidError)}
          maxLength={32}
          autoComplete="off"
        />
        <FormFieldFeedback
          id={wifiSsidId}
          hasError={ssidError}
          error={errorMessage(errors, 'ssid')}
        >
          1-32 caracteres. Se escapan automáticamente caracteres especiales.
        </FormFieldFeedback>
      </Field>

      <Field data-invalid={getFieldInvalidValue(securityError)}>
        <FieldLabel htmlFor={`${wifiSsidId}-security`}>Seguridad *</FieldLabel>
        <Select
          value={wifiData?.security || 'WPA'}
          onValueChange={(value) => {
            if (value) onChange('security', value)
          }}
          aria-invalid={securityError}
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

      <Field data-invalid={getFieldInvalidValue(passwordError)}>
        <FieldLabel htmlFor={wifiPasswordId}>
          Contraseña {getWifiPasswordLabelSuffix(wifiData?.security)}
        </FieldLabel>
        <Input
          id={wifiPasswordId}
          type="password"
          placeholder={getWifiPasswordPlaceholder(wifiData?.security)}
          value={wifiData?.password || ''}
          onChange={(e) => onChange('password', e.target.value)}
          onBlur={() => onBlur('password')}
          disabled={wifiData?.security === 'OPEN'}
          aria-invalid={passwordError}
          aria-describedby={getFieldDescribedBy(wifiPasswordId, passwordError)}
          autoComplete="off"
          maxLength={63}
        />
        <FormFieldFeedback
          id={wifiPasswordId}
          hasError={passwordError}
          error={errorMessage(errors, 'password')}
        >
          {getWifiPasswordHelp(wifiData?.security)}
        </FormFieldFeedback>
      </Field>

      <Field>
        <FieldLabel htmlFor={`${wifiSsidId}-hidden`}>Red oculta</FieldLabel>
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
        <FieldDescription>Si está activado, el QR indicará que la red es oculta.</FieldDescription>
      </Field>
    </FieldGroup>
  )
}
