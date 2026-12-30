'use client'

import type { ChangeEvent, DragEvent, RefObject } from 'react'
import { ImageIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import type { QrStyle } from '@/features/qr-generator/domain'
import { getLogoErrorMessage } from './style-panel-helpers'
import type { LogoUploadError } from './use-logo-upload'

interface LogoSectionProps {
  logo: QrStyle['logo']
  fileInputRef: RefObject<HTMLInputElement | null>
  logoError: LogoUploadError | null
  isDragActive: boolean
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void
  onDragOver: (event: DragEvent<HTMLDivElement>) => void
  onDragLeave: (event: DragEvent<HTMLDivElement>) => void
  onDrop: (event: DragEvent<HTMLDivElement>) => void
  onLogoRemove: () => void
}

export function LogoSection({
  logo,
  fileInputRef,
  logoError,
  isDragActive,
  onFileChange,
  onDragOver,
  onDragLeave,
  onDrop,
  onLogoRemove,
}: LogoSectionProps) {
  return (
    <section className="space-y-4">
      <h4 className="text-label-lg text-foreground font-medium">Logotipo</h4>

      {logo ? (
        <div className="space-y-3">
          <div className="border-border bg-muted/50 flex items-center justify-between rounded-lg border p-3">
            <div className="flex items-center gap-3">
              <div className="border-border bg-background flex h-12 w-12 items-center justify-center overflow-hidden rounded-lg border">
                <img
                  src={logo.dataUrl}
                  alt=""
                  className="h-full w-full object-contain"
                  aria-hidden="true"
                />
              </div>
              <div>
                <p className="text-foreground text-sm font-medium">Logotipo cargado</p>
                <p className="text-muted-foreground text-xs">
                  {logo.width}×{logo.height} px · {logo.kind.toUpperCase()} ·{' '}
                  {(logo.bytes / 1024).toFixed(1)} KB
                </p>
              </div>
            </div>
            <Button variant="destructive" size="sm" onClick={onLogoRemove}>
              Eliminar
            </Button>
          </div>
        </div>
      ) : (
        <>
          {logoError && (
            <div
              className="border-destructive/50 bg-destructive/5 relative rounded-lg border-2 p-4 text-center transition-colors"
              role="alert"
            >
              <div className="flex flex-col items-center gap-2">
                <div className="border-destructive/20 bg-destructive/10 flex h-10 w-10 items-center justify-center rounded-lg border">
                  <ImageIcon className="text-destructive h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-destructive text-sm font-medium">
                    {getLogoErrorMessage(logoError.code)}
                  </p>
                  <p className="text-destructive/80 mt-0.5 text-xs">{logoError.message}</p>
                </div>
              </div>
            </div>
          )}
          <div
            className={cn(
              'relative rounded-lg border-2 p-6 text-center transition-colors',
              'border-dashed',
              isDragActive
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-border-strong',
              logoError ? 'border-destructive/50' : '',
            )}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={onFileChange}
              className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
              aria-label="Seleccionar archivo de logotipo"
              aria-invalid={!!logoError}
            />
            <div className="relative flex flex-col items-center gap-3">
              <ImageIcon
                className={cn(
                  'h-12 w-12',
                  logoError ? 'text-destructive' : 'text-muted-foreground',
                )}
                aria-hidden="true"
              />
              <div>
                <p className="text-label-lg text-foreground font-medium">
                  Arrastra tu logotipo aquí
                </p>
                <p className="text-muted-foreground text-sm">o haz clic para seleccionar</p>
              </div>
              <p className="text-muted-foreground text-xs">
                PNG, JPEG o WebP · se ajusta automáticamente al QR
              </p>
            </div>
          </div>
        </>
      )}
    </section>
  )
}
