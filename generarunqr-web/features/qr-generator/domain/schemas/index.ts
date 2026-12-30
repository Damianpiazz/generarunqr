/**
 * GenerarUnQR - Esquemas de validación Zod por tipo
 * Única fuente de verdad para validación y tipos inferidos
 */

import { z } from 'zod'
import type { QrType, QrInput } from '../types'

// Esquema base para campos comunes
const hexColorSchema = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, 'Color hexadecimal inválido (formato #RRGGBB)')

// Esquema URL
export const urlInputSchema = z.object({
  type: z.literal('url'),
  url: z
    .string()
    .min(1, 'La URL es obligatoria')
    .max(2048, 'La URL no puede exceder 2048 caracteres')
    .transform((val) => val.trim()),
})

// Esquema WiFi
export const wifiSecuritySchema = z.enum(['WPA', 'WEP', 'OPEN'])

export const wifiInputSchema = z
  .object({
    type: z.literal('wifi'),
    ssid: z
      .string()
      .min(1, 'El nombre de la red es obligatorio')
      .refine((s) => new TextEncoder().encode(s).length <= 32, 'El SSID no puede exceder 32 bytes'),
    security: wifiSecuritySchema,
    password: z
      .string()
      .max(63, 'La contraseña no puede exceder 63 caracteres')
      .optional()
      .default(''),
    hidden: z.boolean().default(false),
  })
  .refine(
    (data) => {
      if (
        data.security === 'WPA' &&
        (!data.password || data.password.length < 8 || data.password.length > 63)
      ) {
        return false
      }
      if (data.security === 'WEP' && (!data.password || data.password.length > 63)) {
        return false
      }
      return true
    },
    { message: 'Contraseña inválida para el tipo de seguridad', path: ['password'] },
  )

// Esquema WhatsApp
export const whatsappInputSchema = z.object({
  type: z.literal('whatsapp'),
  phone: z
    .string()
    .min(7, 'El número debe tener al menos 7 dígitos')
    .max(15, 'El número no puede exceder 15 dígitos')
    .regex(/^[\d\s\-()+]{7,20}$/, 'Formato de teléfono inválido')
    .transform((val) => val.replace(/[\s\-()]/g, '')),
  message: z.string().max(500, 'El mensaje no puede exceder 500 caracteres').optional().default(''),
})

// Esquema Teléfono
export const phoneInputSchema = z.object({
  type: z.literal('phone'),
  phone: z
    .string()
    .min(7, 'El número debe tener al menos 7 dígitos')
    .max(15, 'El número no puede exceder 15 dígitos')
    .regex(/^[\d\s\-()+]{7,20}$/, 'Formato de teléfono inválido')
    .transform((val) => val.replace(/[\s\-()]/g, '')),
})

// Esquema Texto
export const textInputSchema = z.object({
  type: z.literal('text'),
  text: z
    .string()
    .min(1, 'El texto no puede estar vacío')
    .max(1000, 'El texto no puede exceder 1000 caracteres')
    .refine((val) => val.trim().length > 0, 'El texto no puede ser solo espacios'),
})

// Esquema Email
const emailSchema = z
  .string()
  .email('Email inválido')
  .max(254, 'El email no puede exceder 254 caracteres')

export const emailInputSchema = z.object({
  type: z.literal('email'),
  to: emailSchema,
  subject: z.string().max(100, 'El asunto no puede exceder 100 caracteres').optional().default(''),
  body: z.string().max(500, 'El cuerpo no puede exceder 500 caracteres').optional().default(''),
})

// Esquema vCard
export const vcardInputSchema = z.object({
  type: z.literal('vcard'),
  firstName: z
    .string()
    .min(1, 'El nombre es obligatorio')
    .max(100, 'El nombre no puede exceder 100 caracteres'),
  lastName: z
    .string()
    .max(100, 'El apellido no puede exceder 100 caracteres')
    .optional()
    .default(''),
  phone: z.string().max(200, 'El teléfono no puede exceder 200 caracteres').optional().default(''),
  // Campos opcionales con formato: la UI los marca "Opcional" y el payload
  // builder (vcard.ts) omite los vacíos, así que el schema acepta '' y
  // valida el formato solo cuando hay valor (mantiene el error inline).
  email: z
    .string()
    .max(200, 'El email no puede exceder 200 caracteres')
    .refine(
      (value) => value === '' || z.string().email('Email inválido').safeParse(value).success,
      { error: 'Email inválido' },
    )
    .optional()
    .default(''),
  organization: z
    .string()
    .max(200, 'La organización no puede exceder 200 caracteres')
    .optional()
    .default(''),
  jobTitle: z.string().max(200, 'El cargo no puede exceder 200 caracteres').optional().default(''),
  website: z
    .string()
    .max(200, 'El sitio web no puede exceder 200 caracteres')
    .refine((value) => value === '' || z.string().url('URL inválida').safeParse(value).success, {
      error: 'URL inválida',
    })
    .optional()
    .default(''),
  address: z
    .string()
    .max(200, 'La dirección no puede exceder 200 caracteres')
    .optional()
    .default(''),
})

// Unión discriminada de todos los esquemas de entrada
export const qrInputSchema = z.discriminatedUnion('type', [
  urlInputSchema,
  wifiInputSchema,
  whatsappInputSchema,
  phoneInputSchema,
  textInputSchema,
  emailInputSchema,
  vcardInputSchema,
])

// Tipo inferido para formularios
export type QrFormData = z.infer<typeof qrInputSchema>

// Esquemas por tipo para uso individual
export const schemasByType: Record<QrType, z.ZodTypeAny> = {
  url: urlInputSchema,
  wifi: wifiInputSchema,
  whatsapp: whatsappInputSchema,
  phone: phoneInputSchema,
  text: textInputSchema,
  email: emailInputSchema,
  vcard: vcardInputSchema,
}

export function getSchemaForType(type: QrType) {
  return schemasByType[type]
}
