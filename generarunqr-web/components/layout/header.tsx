'use client'

import { useState } from 'react'
import Link from 'next/link'
import { MenuIcon, QrCodeIcon } from 'lucide-react'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'

const navItems = [
  { href: '#generador', label: 'Generador' },
  { href: '#como-funciona', label: 'Cómo funciona' },
  { href: '#ventajas', label: 'Ventajas' },
  { href: '#preguntas', label: 'Preguntas' },
] as const

const mobileNavItems = navItems.filter((item) => item.href !== '#ventajas')

export function Header() {
  const [open, setOpen] = useState(false)

  return (
    <header className="border-border bg-background/95 supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10 w-full border-b backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-4 md:h-16 md:px-10 xl:px-20">
        <div className="flex items-center gap-10">
          <Link href="/" className="flex items-center gap-2.5" aria-label="GenerarUnQR - Inicio">
            <span className="bg-primary flex size-6 items-center justify-center rounded-md md:size-7">
              <QrCodeIcon className="text-primary-foreground size-4" aria-hidden="true" />
            </span>
            <span className="text-foreground text-sm font-semibold tracking-[-0.16px] md:text-base">
              GenerarUnQR
            </span>
          </Link>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Navegación principal">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-muted-foreground hover:text-foreground text-sm font-medium transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            className="border-border text-foreground flex size-8 items-center justify-center rounded-lg border lg:hidden"
            aria-label="Abrir menú"
          >
            <MenuIcon className="size-4" aria-hidden="true" />
          </SheetTrigger>
          <SheetContent side="right" className="w-64">
            <SheetHeader>
              <SheetTitle>Menú</SheetTitle>
            </SheetHeader>
            <nav className="flex flex-col px-4" aria-label="Navegación móvil">
              {mobileNavItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="border-border text-foreground hover:text-muted-foreground border-b py-3 text-sm font-medium transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}
