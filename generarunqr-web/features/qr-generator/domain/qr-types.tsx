/**
 * GenerarUnQR - Registro de tipos QR
 * Asocia cada tipo con su etiqueta, icono, esquema y constructor de payload
 */

import type {
  QrType,
  QrInput,
  QrContent,
  QrStyle,
  defaultQrStyle,
} from './types'
import { buildUrlPayload } from './payload/url'
import { buildWifiPayload } from './payload/wifi'
import { buildWhatsappPayload } from './payload/whatsapp'
import { buildPhonePayload } from './payload/phone'
import { buildTextPayload } from './payload/text'
import { buildEmailPayload } from './payload/email'
import { buildVcardPayload } from './payload/vcard'
import {
  LinkIcon,
  WifiIcon,
  MessageSquareIcon,
  PhoneIcon,
  TypeIcon,
  MailIcon,
  UserIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'

export interface QrTypeRegistryEntry {
  type: QrType
  label: string
  description: string
  icon: ReactNode
  buildPayload: (input: QrInput) => QrContent
  // zod schema will be added from schemas/
}

export const qrTypeRegistry: Record<QrType, QrTypeRegistryEntry> = {
  url: {
    type: 'url',
    label: 'Enlace',
    description: 'Comparte un enlace web',
    icon: (
      <LinkIcon className="h-6 w-6" strokeWidth={1.5} aria-hidden="true">
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
      </LinkIcon>
    ),
    buildPayload: buildUrlPayload as (input: QrInput) => QrContent,
  },
  wifi: {
    type: 'wifi',
    label: 'WiFi',
    description: 'Comparte tu red WiFi',
    icon: (
      <WifiIcon className="h-6 w-6" strokeWidth={1.5} aria-hidden="true">
        <path d="M12 20a8 8 0 0 1-.44-1.79" />
        <path d="M5 12.55a11 11 0 0 1 .5-.7" />
        <path d="M19 12.55a11 11 0 0 0-.5-.7" />
      </WifiIcon>
    ),
    buildPayload: buildWifiPayload as (input: QrInput) => QrContent,
  },
  whatsapp: {
    type: 'whatsapp',
    label: 'WhatsApp',
    description: 'Abre un chat de WhatsApp',
    icon: (
      <MessageSquareIcon className="h-6 w-6" strokeWidth={1.5} aria-hidden="true">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </MessageSquareIcon>
    ),
    buildPayload: buildWhatsappPayload as (input: QrInput) => QrContent,
  },
  phone: {
    type: 'phone',
    label: 'Teléfono',
    description: 'Facilita una llamada',
    icon: (
      <PhoneIcon className="h-6 w-6" strokeWidth={1.5} aria-hidden="true">
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
      </PhoneIcon>
    ),
    buildPayload: buildPhonePayload as (input: QrInput) => QrContent,
  },
  text: {
    type: 'text',
    label: 'Texto',
    description: 'Comparte texto libre',
    icon: (
      <TypeIcon className="h-6 w-6" strokeWidth={1.5} aria-hidden="true">
        <polyline points="4 7 4 4 20 4 20 7" />
        <line x1="9" x2="15" y1="20" y2="20" />
        <line x1="12" x2="12" y1="4" y2="20" />
      </TypeIcon>
    ),
    buildPayload: buildTextPayload as (input: QrInput) => QrContent,
  },
  email: {
    type: 'email',
    label: 'Email',
    description: 'Prepara un correo',
    icon: (
      <MailIcon className="h-6 w-6" strokeWidth={1.5} aria-hidden="true">
        <rect width="20" height="16" x="2" y="4" rx="2" />
        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
      </MailIcon>
    ),
    buildPayload: buildEmailPayload as (input: QrInput) => QrContent,
  },
  vcard: {
    type: 'vcard',
    label: 'vCard',
    description: 'Comparte un contacto',
    icon: (
      <UserIcon className="h-6 w-6" strokeWidth={1.5} aria-hidden="true">
        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </UserIcon>
    ),
    buildPayload: buildVcardPayload as (input: QrInput) => QrContent,
  },
}

export const qrTypeOrder: QrType[] = [
  'url',
  'wifi',
  'whatsapp',
  'phone',
  'text',
  'email',
  'vcard',
]

export const getQrTypeEntry = (type: QrType) => qrTypeRegistry[type]

export const getAllQrTypes = () => qrTypeOrder.map((t) => qrTypeRegistry[t])

export { defaultQrStyle } from './types'
export type { QrStyle } from './types'