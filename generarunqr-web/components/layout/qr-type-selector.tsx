'use client'

import { cn } from '@/lib/utils'
import {
  LinkIcon,
  WifiIcon,
  MessageSquareIcon,
  PhoneIcon,
  TypeIcon,
  MailIcon,
  UserIcon,
} from 'lucide-react'

export type QrType =
  | 'url'
  | 'wifi'
  | 'whatsapp'
  | 'phone'
  | 'text'
  | 'email'
  | 'vcard'

interface QrTypeConfig {
  type: QrType
  label: string
  icon: React.ReactNode
  description: string
}

const qrTypes: QrTypeConfig[] = [
  {
    type: 'url',
    label: 'Enlace',
    icon: (
      <LinkIcon className="h-6 w-6" strokeWidth={1.5} aria-hidden="true">
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
      </LinkIcon>
    ),
    description: 'Comparte un enlace web',
  },
  {
    type: 'wifi',
    label: 'WiFi',
    icon: (
      <WifiIcon className="h-6 w-6" strokeWidth={1.5} aria-hidden="true">
        <path d="M12 20a8 8 0 0 1-.44-1.79" />
        <path d="M5 12.55a11 11 0 0 1 .5-.7" />
        <path d="M19 12.55a11 11 0 0 0-.5-.7" />
      </WifiIcon>
    ),
    description: 'Comparte tu red WiFi',
  },
  {
    type: 'whatsapp',
    label: 'WhatsApp',
    icon: (
      <MessageSquareIcon className="h-6 w-6" strokeWidth={1.5} aria-hidden="true">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </MessageSquareIcon>
    ),
    description: 'Abre un chat de WhatsApp',
  },
  {
    type: 'phone',
    label: 'Teléfono',
    icon: (
      <PhoneIcon className="h-6 w-6" strokeWidth={1.5} aria-hidden="true">
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
      </PhoneIcon>
    ),
    description: 'Facilita una llamada',
  },
  {
    type: 'text',
    label: 'Texto',
    icon: (
      <TypeIcon className="h-6 w-6" strokeWidth={1.5} aria-hidden="true">
        <polyline points="4 7 4 4 20 4 20 7" />
        <line x1="9" x2="15" y1="20" y2="20" />
        <line x1="12" x2="12" y1="4" y2="20" />
      </TypeIcon>
    ),
    description: 'Comparte texto libre',
  },
  {
    type: 'email',
    label: 'Email',
    icon: (
      <MailIcon className="h-6 w-6" strokeWidth={1.5} aria-hidden="true">
        <rect width="20" height="16" x="2" y="4" rx="2" />
        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
      </MailIcon>
    ),
    description: 'Prepara un correo',
  },
  {
    type: 'vcard',
    label: 'vCard',
    icon: (
      <UserIcon className="h-6 w-6" strokeWidth={1.5} aria-hidden="true">
        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </UserIcon>
    ),
    description: 'Comparte un contacto',
  },
]

interface QrTypeSelectorProps {
  selectedType: QrType
  onTypeChange: (type: QrType) => void
}

export function QrTypeSelector({ selectedType, onTypeChange }: QrTypeSelectorProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-heading-sm font-semibold text-foreground">Elige el tipo de QR</h2>
          <p className="text-caption text-muted-foreground">7 disponibles</p>
        </div>
      </div>
      <div
        className="grid grid-cols-2 md:grid-cols-4 gap-3"
        role="radiogroup"
        aria-label="Tipo de código QR"
      >
        {qrTypes.map((qrType) => (
          <button
            key={qrType.type}
            type="button"
            onClick={() => onTypeChange(qrType.type)}
            role="radio"
            aria-checked={selectedType === qrType.type}
            aria-label={qrType.label}
            className={cn(
              'relative flex flex-col items-center gap-2 rounded-lg p-4 transition-all',
              'border-2',
              selectedType === qrType.type
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-border-strong hover:bg-muted/50',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'
            )}
          >
            <span
              className={cn(
                'flex h-12 w-12 items-center justify-center rounded-md transition-colors',
                selectedType === qrType.type
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-foreground'
              )}
              aria-hidden="true"
            >
              {qrType.icon}
            </span>
            <span className="text-label-md font-medium text-center text-foreground">
              {qrType.label}
            </span>
            <span className="text-caption text-muted-foreground text-center px-2">
              {qrType.description}
            </span>
            {selectedType === qrType.type && (
              <span
                className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex h-2 w-2 items-center justify-center"
                aria-hidden="true"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}