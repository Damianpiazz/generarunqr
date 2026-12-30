/**
 * GenerarUnQR - Formulario contextual por tipo de QR
 * Cada tipo muestra solo sus campos con etiqueta, ayuda y validación
 * Validación en blur y al solicitar generación (FR-003)
 */

'use client'

import type { QrFormProps } from './qr-form-helpers'
import { EmailForm } from './email-form'
import { PhoneForm } from './phone-form'
import { TextForm } from './text-form'
import { UrlForm } from './url-form'
import { VcardForm } from './vcard-form'
import { WhatsappForm } from './whatsapp-form'
import { WifiForm } from './wifi-form'

export function QrForm({ type, onGenerate, ...fieldProps }: QrFormProps) {
  return (
    <form
      className="flex flex-col gap-4"
      aria-label={`Formulario ${type}`}
      noValidate
      action={() => onGenerate?.()}
    >
      {type === 'url' && <UrlForm {...fieldProps} />}
      {type === 'wifi' && <WifiForm {...fieldProps} />}
      {type === 'whatsapp' && <WhatsappForm {...fieldProps} />}
      {type === 'phone' && <PhoneForm {...fieldProps} />}
      {type === 'text' && <TextForm {...fieldProps} />}
      {type === 'email' && <EmailForm {...fieldProps} />}
      {type === 'vcard' && <VcardForm {...fieldProps} />}
    </form>
  )
}
