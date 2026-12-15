'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { QrCodeIcon } from 'lucide-react'

const navItems = [
  { href: '#generador', label: 'Generador' },
  { href: '#como-funciona', label: 'Cómo funciona' },
  { href: '#ventajas', label: 'Ventajas' },
  { href: '#preguntas', label: 'Preguntas frecuentes' },
] as const

export function Header() {
  return (
    <header className="sticky top-0 z-10 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-16 max-w-[1312px] items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2" aria-label="GenerarUnQR - Inicio">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary">
            <QrCodeIcon className="h-5 w-5 text-primary-foreground" aria-hidden="true" />
          </span>
          <span className="text-heading-md font-semibold text-foreground">GenerarUnQR</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6" aria-label="Navegación principal">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-label-lg font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href="#login"
            className="hidden md:text-label-lg font-medium text-foreground transition-colors hover:text-muted-foreground"
          >
            Iniciar sesión
          </a>
          <Button size="default" className="hidden md:inline-flex">
            <QrCodeIcon className="mr-2 h-4 w-4" aria-hidden="true" />
            Crear QR
          </Button>
          <Button variant="ghost" size="icon" className="md:hidden" aria-label="Menú">
            <svg
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </Button>
        </div>
      </div>
    </header>
  )
}