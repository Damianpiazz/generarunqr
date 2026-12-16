import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { ArrowRightIcon, PlayIcon } from 'lucide-react'

export function Hero() {
  return (
    <section id="hero" className="bg-background px-4 py-10 md:px-10 md:py-[88px] xl:px-20">
      <div className="mx-auto flex max-w-[800px] flex-col items-center gap-6 text-center md:gap-7">
        <div className="bg-secondary flex h-6 items-center gap-1.5 rounded-full px-2.5">
          <span aria-hidden="true">😮</span>
          <span className="text-primary text-[10px] font-semibold tracking-[0.6px] uppercase md:text-[11px] md:tracking-[0.66px]">
            <span className="md:hidden">Generador gratis</span>
            <span className="hidden md:inline">Generador de códigos QR gratis</span>
          </span>
        </div>

        <div className="flex flex-col items-center gap-4 md:gap-5">
          <h1 className="text-display-md text-foreground md:text-display-xl tracking-[-0.6px] md:tracking-[-1.12px]">
            Crea tu código QR en segundos
          </h1>
          <p className="text-muted-foreground md:text-body-lg max-w-[620px] text-[15px] leading-6">
            <span className="md:hidden">
              Elige el tipo, completa los datos y descarga en PNG, SVG o PDF. Sin registro ni marca
              de agua.
            </span>
            <span className="hidden md:inline">
              Elige el tipo, completa los datos y descarga en PNG, SVG o PDF. Sin registro, sin
              marca de agua y sin límites de escaneo.
            </span>
          </p>
        </div>

        <div className="flex w-full flex-col items-center gap-3 md:w-auto md:flex-row">
          <a
            href="#generador"
            className={cn(
              buttonVariants({ variant: 'default' }),
              'h-12 w-full gap-2 rounded-lg px-[18px] text-[15px] font-medium md:h-11 md:w-auto lg:h-10',
            )}
          >
            Crear mi código QR
            <ArrowRightIcon className="size-4" aria-hidden="true" />
          </a>
          <a
            href="#como-funciona"
            className={cn(
              buttonVariants({ variant: 'outline' }),
              'border-border bg-background hidden h-11 gap-2 rounded-lg px-[18px] text-[15px] font-medium md:inline-flex lg:h-10',
            )}
          >
            Ver cómo funciona
            <PlayIcon className="size-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  )
}
