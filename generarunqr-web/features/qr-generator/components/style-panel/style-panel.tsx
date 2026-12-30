/**
 * GenerarUnQR - Panel de personalización
 * Colores, presets, patrones, esquinas, margen, logotipo
 */

'use client'

import { RotateCcwIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import type { ContrastResult, QrStyle } from '@/features/qr-generator/domain'
import { ColorSection } from './color-section'
import { ContrastAlert } from './contrast-alert'
import { LogoSection } from './logo-section'
import { MarginSection } from './margin-section'
import { ShapeSection } from './shape-section'
import { useLogoUpload } from './use-logo-upload'

interface StylePanelProps {
  style: QrStyle
  logo: QrStyle['logo']
  onStyleChange: (style: Partial<QrStyle>) => void
  onLogoUpload: (file: File) => Promise<void>
  onLogoRemove: () => void
  onReset: () => void
  contrastWarning: ContrastResult | null
}

export function StylePanel({
  style,
  logo,
  onStyleChange,
  onLogoUpload,
  onLogoRemove,
  onReset,
  contrastWarning,
}: StylePanelProps) {
  const logoUpload = useLogoUpload({ onLogoUpload, onLogoRemove, onReset })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-heading-sm text-foreground font-semibold">Personalizar diseño</h3>
        <Button variant="ghost" size="sm" onClick={logoUpload.handleReset}>
          <RotateCcwIcon className="mr-1.5 h-4 w-4" aria-hidden="true" />
          Restablecer
        </Button>
      </div>

      {contrastWarning && (contrastWarning.showsWarning || contrastWarning.blocksDownload) && (
        <ContrastAlert warning={contrastWarning} />
      )}

      <Separator />

      <ColorSection style={style} contrastWarning={contrastWarning} onStyleChange={onStyleChange} />

      <Separator />

      <ShapeSection style={style} onStyleChange={onStyleChange} />

      <Separator />

      <MarginSection style={style} onStyleChange={onStyleChange} />

      <Separator />

      <LogoSection
        logo={logo}
        fileInputRef={logoUpload.fileInputRef}
        logoError={logoUpload.logoError}
        isDragActive={logoUpload.isDragActive}
        onFileChange={logoUpload.handleFileChange}
        onDragOver={logoUpload.handleDragOver}
        onDragLeave={logoUpload.handleDragLeave}
        onDrop={logoUpload.handleDrop}
        onLogoRemove={logoUpload.handleLogoRemove}
      />
    </div>
  )
}
