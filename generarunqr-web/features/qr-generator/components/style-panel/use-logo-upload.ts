'use client'

import { useRef, useState } from 'react'
import type { ChangeEvent, DragEvent } from 'react'

export type LogoUploadError = {
  code: string
  message: string
}

function toLogoError(error: unknown): LogoUploadError {
  if (error && typeof error === 'object' && 'code' in error && 'message' in error) {
    return error as LogoUploadError
  }
  return { code: 'UNKNOWN', message: 'Error al subir el logotipo' }
}

interface UseLogoUploadOptions {
  onLogoUpload: (file: File) => Promise<void>
  onLogoRemove: () => void
  onReset: () => void
}

export function useLogoUpload({ onLogoUpload, onLogoRemove, onReset }: UseLogoUploadOptions) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [logoError, setLogoError] = useState<LogoUploadError | null>(null)
  const [isDragActive, setIsDragActive] = useState(false)

  const uploadFile = async (file: File) => {
    setLogoError(null)
    try {
      await onLogoUpload(file)
    } catch (error) {
      setLogoError(toLogoError(error))
    }
  }

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (file) {
      await uploadFile(file)
      input.value = ''
    }
  }

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.stopPropagation()
    setIsDragActive(true)
  }

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.stopPropagation()
    setIsDragActive(false)
  }

  const handleDrop = async (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.stopPropagation()
    setIsDragActive(false)

    const file = event.dataTransfer.files[0]
    if (file) {
      await uploadFile(file)
    }
  }

  const handleLogoRemove = () => {
    setLogoError(null)
    onLogoRemove()
  }

  const handleReset = () => {
    setLogoError(null)
    onReset()
  }

  return {
    fileInputRef,
    logoError,
    isDragActive,
    handleFileChange,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleLogoRemove,
    handleReset,
  }
}
