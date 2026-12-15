'use client'

import { cn } from '@/lib/utils'
import {
  CircleCheckIcon,
  LinkIcon,
  MailIcon,
  MessageCircleIcon,
  PhoneIcon,
  TypeIcon,
  UserRoundIcon,
  WifiIcon,
  type LucideIcon,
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
  icon: LucideIcon
}

const qrTypes: QrTypeConfig[] = [
  { type: 'url', label: 'Enlace', icon: LinkIcon },
  { type: 'wifi', label: 'WiFi', icon: WifiIcon },
  { type: 'whatsapp', label: 'WhatsApp', icon: MessageCircleIcon },
  { type: 'phone', label: 'Teléfono', icon: PhoneIcon },
  { type: 'text', label: 'Texto', icon: TypeIcon },
  { type: 'email', label: 'Email', icon: MailIcon },
  { type: 'vcard', label: 'vCard', icon: UserRoundIcon },
]

interface QrTypeSelectorProps {
  selectedType: QrType
  onTypeChange: (type: QrType) => void
}

export function QrTypeSelector({ selectedType, onTypeChange }: QrTypeSelectorProps) {
  return (
    <div
      className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-2.5"
      role="radiogroup"
      aria-label="Tipo de código QR"
    >
      {qrTypes.map((qrType) => {
        const Icon = qrType.icon
        const isSelected = selectedType === qrType.type
        return (
          <button
            key={qrType.type}
            type="button"
            onClick={() => onTypeChange(qrType.type)}
            role="radio"
            aria-checked={isSelected}
            className={cn(
              'relative flex h-[68px] flex-col justify-between rounded-lg border-2 bg-background p-3 text-left transition-colors md:h-[76px]',
              isSelected
                ? 'border-primary'
                : 'border-border hover:border-border-strong',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'
            )}
          >
            <span
              className={cn(
                'flex size-7 items-center justify-center rounded-md transition-colors',
                isSelected
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-foreground'
              )}
              aria-hidden="true"
            >
              <Icon className="size-[15px]" />
            </span>
            <span className="text-label-md text-foreground">{qrType.label}</span>
            {isSelected && (
              <CircleCheckIcon
                className="absolute right-3 top-3 size-3.5 text-primary"
                aria-hidden="true"
              />
            )}
          </button>
        )
      })}
    </div>
  )
}
