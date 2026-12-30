/**
 * GenerarUnQR - Página principal (Server Component)
 * SEO, FAQ, contenido editorial + monta la isla del generador
 */

import { Header } from '@/components/layout/header'
import { Hero } from '@/components/layout/hero'
import { QrComparison } from '@/components/layout/qr-comparison'
import { AdSlot } from '@/components/ads'
import { QrGenerator } from '@/features/qr-generator'
import { config } from '@/lib/config'
import {
  DownloadIcon,
  FileDownIcon,
  InfinityIcon,
  ListChecksIcon,
  MinusIcon,
  PaletteIcon,
  PencilLineIcon,
  PlusIcon,
  QrCodeIcon,
  ShieldCheckIcon,
} from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'GenerarUnQR — Generador de códigos QR gratis',
  description:
    'Crea códigos QR personalizados gratis y sin registro. Elige URL, WiFi, WhatsApp, teléfono, texto, email o vCard y descarga en PNG, SVG o PDF.',
  metadataBase: new URL(config.appUrl),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'GenerarUnQR — Generador de códigos QR gratis',
    description: 'Crea códigos QR personalizados gratis y sin registro.',
    url: '/',
    siteName: 'GenerarUnQR',
    type: 'website',
    locale: 'es_ES',
  },
  robots: {
    index: config.appEnv === 'production',
    follow: true,
  },
}

function BrandMark({ className = 'size-7' }: { className?: string }) {
  return (
    <span className={`flex ${className} bg-primary items-center justify-center rounded-md`}>
      <QrCodeIcon className="text-primary-foreground size-4" aria-hidden="true" />
    </span>
  )
}

function HowItWorks() {
  const steps = [
    {
      icon: ListChecksIcon,
      number: '01',
      title: 'Elige el tipo',
      description:
        'Enlace, WiFi, WhatsApp, teléfono, texto, email o vCard. Siete tipos, un mismo flujo.',
      mobileDescription: 'Siete tipos: enlace, WiFi, WhatsApp, teléfono, texto, email y vCard.',
    },
    {
      icon: PencilLineIcon,
      number: '02',
      title: 'Completa los datos',
      description:
        'El formulario se adapta al tipo elegido y valida en tiempo real mientras escribes.',
      mobileDescription: 'El formulario cambia según el tipo y valida mientras escribes.',
    },
    {
      icon: DownloadIcon,
      number: '03',
      title: 'Descarga y usa',
      mobileTitle: 'Descarga',
      description: 'PNG para redes, SVG para imprenta y PDF listo para imprimir en A4.',
      mobileDescription: 'PNG para redes, SVG para imprenta, PDF listo para A4.',
    },
  ]

  return (
    <section id="como-funciona" className="bg-background px-4 py-9 md:px-10 md:py-24 xl:px-20">
      <div className="mx-auto flex max-w-[1280px] flex-col items-center gap-8 md:gap-10">
        <header className="flex flex-col items-center gap-3 text-center">
          <p className="text-overline text-muted-foreground">Cómo funciona</p>
          <h2 className="text-foreground xl:text-display-md text-[24px] leading-7 font-semibold tracking-[-0.24px] md:text-[30px] md:leading-[34px] md:tracking-[-0.3px] xl:tracking-[-0.6px]">
            Tres pasos, sin fricción
          </h2>
          <p className="text-body-lg text-muted-foreground hidden max-w-[620px] md:block">
            Nada de cuentas ni asistentes. El generador hace una cosa y la hace bien.
          </p>
        </header>

        <div className="grid w-full grid-cols-1 gap-2.5 md:grid-cols-3 md:gap-5">
          {steps.map((step) => {
            const Icon = step.icon
            return (
              <article
                key={step.title}
                className="border-border bg-card flex flex-row items-start gap-3 rounded-xl border p-4 md:flex-col md:gap-3.5 md:rounded-2xl md:p-6"
              >
                <div className="flex w-full items-center justify-between">
                  <span className="bg-secondary flex size-9 shrink-0 items-center justify-center rounded-lg md:size-10 md:rounded-xl">
                    <Icon className="text-foreground size-[18px] md:size-5" aria-hidden="true" />
                  </span>
                  <span className="text-label-md text-muted-foreground hidden font-mono font-semibold md:inline">
                    {step.number}
                  </span>
                </div>
                <div className="flex flex-col gap-1 md:gap-1.5">
                  <h3 className="text-foreground text-sm font-semibold md:text-[17px]">
                    <span className="md:hidden">{step.mobileTitle ?? step.title}</span>
                    <span className="hidden md:inline">{step.title}</span>
                  </h3>
                  <p className="text-muted-foreground md:text-body-md text-xs leading-4">
                    <span className="md:hidden">{step.mobileDescription}</span>
                    <span className="hidden md:inline">{step.description}</span>
                  </p>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function Benefits() {
  const benefits = [
    {
      icon: InfinityIcon,
      title: 'Sin caducidad',
      description: 'Tus códigos funcionan para siempre, sin límite de escaneos ni suscripción.',
    },
    {
      icon: PaletteIcon,
      title: 'Personalización real',
      description: 'Colores, patrones, estilos de esquina y tu logo en el centro del código.',
    },
    {
      icon: FileDownIcon,
      title: 'Tres formatos',
      description: 'PNG de alta resolución, SVG vectorial y PDF listo para imprimir.',
    },
    {
      icon: ShieldCheckIcon,
      title: 'Privacidad primero',
      description:
        'El contenido vive dentro del QR. No guardamos tus datos ni los de tus clientes.',
    },
  ]

  return (
    <section
      id="ventajas"
      className="border-border bg-secondary/50 hidden border-y px-10 py-24 md:block xl:px-20"
    >
      <div className="mx-auto flex max-w-[1280px] flex-col items-center gap-10">
        <header className="flex flex-col items-center gap-3 text-center">
          <p className="text-overline text-muted-foreground">Ventajas</p>
          <h2 className="text-foreground xl:text-display-md text-[30px] leading-[34px] font-semibold tracking-[-0.3px] xl:tracking-[-0.6px]">
            Todo lo que necesitas, nada que estorbe
          </h2>
          <p className="text-body-lg text-muted-foreground max-w-[620px]">
            Un generador gratuito que no te pide la tarjeta ni te limita los escaneos.
          </p>
        </header>

        <div className="grid w-full grid-cols-3 gap-4 xl:grid-cols-4">
          {benefits.map((benefit) => {
            const Icon = benefit.icon
            return (
              <article
                key={benefit.title}
                className="border-border bg-card flex flex-col gap-3 rounded-xl border p-6"
              >
                <span className="bg-secondary flex size-9 items-center justify-center rounded-lg">
                  <Icon className="text-foreground size-[18px]" aria-hidden="true" />
                </span>
                <h3 className="text-foreground text-[15px] font-semibold">{benefit.title}</h3>
                <p className="text-body-sm text-muted-foreground leading-5">
                  {benefit.description}
                </p>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function FAQ() {
  const faqs = [
    {
      question: '¿Los códigos caducan?',
      answer:
        'No. Un código estático no caduca: el contenido va codificado dentro del propio QR y funciona mientras exista la imagen. Los enlaces dinámicos son la única excepción y se marcan como tales.',
      mobileAnswer:
        'No. Un código estático no caduca: el contenido va codificado dentro del QR. Solo los enlaces dinámicos pueden dejar de funcionar.',
    },
    {
      question: '¿Puedo usar mi logo?',
      answer:
        'Sí. Puedes subir tu logotipo (PNG, JPEG o WebP, máx. 1 MB) y se centrará automáticamente en el QR con corrección de errores alta.',
      mobileAnswer: null,
    },
    {
      question: '¿Hay marca de agua?',
      answer:
        'No. Tus códigos QR son completamente tuyos, sin logos, marcas de agua ni atribuciones obligatorias.',
      mobileAnswer: null,
    },
    {
      question: '¿Necesito registrarme?',
      answer:
        'No. GenerarUnQR funciona sin cuenta, sin login y sin guardar tus datos. Todo ocurre en tu navegador.',
      mobileAnswer: null,
    },
    {
      question: '¿Puedo cambiar el destino después?',
      answer:
        'Con un código estático no: el destino va codificado dentro del QR, así que tendrás que generar uno nuevo. Los enlaces dinámicos permiten cambiar el destino sin reimprimir y están marcados como tales.',
      mobileAnswer: null,
      desktopOnly: true,
    },
  ]

  return (
    <section id="preguntas" className="bg-background px-4 py-9 md:px-10 md:py-24 xl:px-20">
      <div className="mx-auto flex max-w-[1280px] flex-col items-center gap-8 md:gap-9">
        <header className="flex flex-col items-center gap-3 text-center">
          <p className="text-overline text-muted-foreground hidden md:block">
            Preguntas frecuentes
          </p>
          <h2 className="text-foreground xl:text-display-md text-[24px] leading-7 font-semibold tracking-[-0.24px] md:text-[30px] md:leading-[34px] md:tracking-[-0.3px] xl:tracking-[-0.6px]">
            <span className="md:hidden">Preguntas frecuentes</span>
            <span className="hidden md:inline">Lo que todos preguntan</span>
          </h2>
          <p className="text-body-lg text-muted-foreground hidden max-w-[620px] md:block">
            Si falta algo, escríbenos y lo añadimos a esta lista.
          </p>
        </header>

        <div className="border-border w-full max-w-[800px] border-t">
          {faqs.map((faq, index) => (
            <details
              key={faq.question}
              open={index === 0}
              className={
                faq.desktopOnly
                  ? 'group border-border hidden border-b py-[18px] md:block'
                  : 'group border-border border-b py-[18px]'
              }
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 [&::-webkit-details-marker]:hidden">
                <h3 className="text-foreground text-sm font-medium md:text-[15px]">
                  {faq.question}
                </h3>
                <span className="text-muted-foreground shrink-0">
                  <PlusIcon className="size-4 group-open:hidden" aria-hidden="true" />
                  <MinusIcon className="hidden size-4 group-open:block" aria-hidden="true" />
                </span>
              </summary>
              <p className="text-muted-foreground md:text-body-md mt-2.5 max-w-[720px] text-xs leading-4">
                {faq.mobileAnswer ? (
                  <>
                    <span className="md:hidden">{faq.mobileAnswer}</span>
                    <span className="hidden md:inline">{faq.answer}</span>
                  </>
                ) : (
                  faq.answer
                )}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

function SocialIcon({ children }: { children: React.ReactNode }) {
  return (
    <a
      href="#"
      className="border-border text-muted-foreground hover:text-foreground flex size-8 items-center justify-center rounded-lg border transition-colors"
      aria-label="Red social"
    >
      <svg
        className="size-[15px]"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {children}
      </svg>
    </a>
  )
}

function Footer() {
  const currentYear = new Date().getFullYear()

  const productLinks = [
    { label: 'Generador', href: '#generador' },
    { label: 'Tipos de QR', href: '#generador' },
    { label: 'Personalización', href: '#generador' },
    { label: 'Descargas', href: '#generador' },
  ]
  const resourceLinks = [
    { label: 'Guía de uso', href: '#como-funciona' },
    { label: 'Preguntas frecuentes', href: '#preguntas' },
    { label: 'API', href: '#' },
    { label: 'Estado', href: '#' },
  ]
  const legalLinks = [
    { label: 'Privacidad', href: '/privacidad' },
    { label: 'Términos', href: '/terminos' },
    { label: 'Cookies', href: '/cookies' },
    { label: 'Contacto', href: '#' },
  ]
  const mobileLinks = [
    { label: 'Generador', href: '#generador' },
    { label: 'Tipos de QR', href: '#generador' },
    { label: 'Preguntas', href: '#preguntas' },
    { label: 'Privacidad', href: '/privacidad' },
    { label: 'Términos', href: '/terminos' },
  ]

  return (
    <footer className="border-border bg-secondary/50 border-t">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 py-8 md:gap-10 md:px-10 md:py-14 xl:px-20">
        <div className="flex flex-col gap-8 md:flex-row md:justify-between">
          <div className="flex flex-col gap-3 md:w-[320px] md:shrink-0">
            <div className="flex items-center gap-2.5">
              <BrandMark className="size-6 md:size-7" />
              <span className="text-foreground text-[13px] font-semibold md:text-base md:tracking-[-0.16px]">
                GenerarUnQR
              </span>
            </div>
            <p className="text-body-sm text-muted-foreground hidden leading-5 md:block">
              Códigos QR gratuitos, personalizables y sin marca de agua. Hecho para negocios
              pequeños.
            </p>
            <div className="hidden items-center gap-2">
              <SocialIcon>
                <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
              </SocialIcon>
              <SocialIcon>
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </SocialIcon>
              <SocialIcon>
                <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                <path d="M9 18c-4.51 2-5-2-7-2" />
              </SocialIcon>
            </div>
          </div>

          <nav
            aria-label="Enlaces del pie en móvil"
            className="flex flex-wrap gap-x-5 gap-y-3 md:hidden"
          >
            {mobileLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-muted-foreground hover:text-foreground text-xs transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden gap-10 xl:gap-16">
            {[
              { title: 'Producto', links: productLinks },
              { title: 'Recursos', links: resourceLinks },
              { title: 'Legal', links: legalLinks },
            ].map((column) => (
              <div key={column.title} className="flex w-[180px] flex-col gap-2.5">
                <h4 className="text-foreground text-xs font-semibold tracking-[0.66px] uppercase">
                  {column.title}
                </h4>
                {column.links.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    className="text-body-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-border h-px w-full" aria-hidden="true" />

        <div className="text-muted-foreground flex flex-col gap-2 text-[11px] md:flex-row md:items-center md:justify-between md:text-xs">
          <p className="md:hidden">© {currentYear} GenerarUnQR · Hecho para negocios pequeños.</p>
          <p className="hidden md:block">
            © {currentYear} GenerarUnQR. Todos los derechos reservados.
          </p>
          <p className="hidden">Hecho en español, para todo el mundo.</p>
          <p>Hecho por Damian Piazza</p>
        </div>
      </div>
    </footer>
  )
}

function JsonLd() {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'GenerarUnQR',
    description:
      'Generador de códigos QR gratis, sin registro y sin límites. Crea códigos QR para URL, WiFi, WhatsApp, teléfono, texto, email y vCard.',
    url: config.appUrl,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Web',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'EUR',
      availability: 'https://schema.org/InStock',
    },
    featureList: [
      'Generador de códigos QR estáticos',
      '7 tipos: URL, WiFi, WhatsApp, Teléfono, Texto, Email, vCard',
      'Personalización: colores, patrones, esquinas, logotipo',
      'Exportación PNG, SVG vectorial, PDF A4',
      'Control de contraste y legibilidad',
      'Sin registro, sin marca de agua, escaneos ilimitados',
    ],
    screenshot: `${config.appUrl}/og-image.png`,
  }

  const jsonLd = JSON.stringify(structuredData)
    .replace(/&/g, '\\u0026')
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
}

export default function Home() {
  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col">
      <JsonLd />
      <Header />

      <main className="flex-1">
        <Hero />

        {/* Banner publicitario (fuera del generador y de la vista previa) */}
        <AdSlot slotId="slot-banner" adSize="728x90" mobileAdSize="320x100" />

        {/* Generador (isla de cliente) */}
        <section
          id="generador"
          className="border-border bg-secondary/50 border-y px-4 py-8 md:px-10 md:py-16 xl:px-20"
          aria-labelledby="generador-heading"
        >
          <h2 id="generador-heading" className="sr-only">
            Generador de códigos QR
          </h2>
          <QrGenerator />
        </section>

        {/* Slot publicitario post-descarga (fuera del generador y de la vista previa) */}
        <AdSlot slotId="slot-post-download" adSize="300x250" />

        <HowItWorks />

        <Benefits />

        <QrComparison />

        <FAQ />
      </main>

      <Footer />
    </div>
  )
}
