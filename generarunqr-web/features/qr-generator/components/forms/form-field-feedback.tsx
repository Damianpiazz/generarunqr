'use client'

import type { ReactNode } from 'react'
import { FieldDescription, FieldError } from '@/components/ui/field'

interface FormFieldFeedbackProps {
  id: string
  hasError: boolean
  error?: string
  children: ReactNode
}

export function FormFieldFeedback({ id, hasError, error, children }: FormFieldFeedbackProps) {
  return hasError ? (
    <FieldError id={`${id}-error`}>{error}</FieldError>
  ) : (
    <FieldDescription id={`${id}-help`}>{children}</FieldDescription>
  )
}
