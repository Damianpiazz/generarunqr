/**
 * GenerarUnQR - Página principal (Server Component)
 * SEO, FAQ, contenido editorial + monta la isla del generador
 */

import { Header } from '@/components/layout/header'
import { Hero } from '@/components/layout/hero'
import { QrGenerator } from '@/features/qr-generator'
import { AdSlot } from '@/components/ads'
import { config } from '@/lib/config'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'GenerarUnQR — Generador de códigos QR gratis',
  description: 'Crea códigos QR personalizados gratis y sin registro. Elige URL, WiFi, WhatsApp, teléfono, texto, email o vCard y descarga en PNG, SVG o PDF.',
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

function HowItWorks() {
  const steps = [
    {
      icon: (
        <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
          <path d="M9 11l3 3L22 4" />
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
        </svg>
      ),
      title: 'Elige el tipo',
      description: 'Siete tipos: enlace, WiFi, WhatsApp, teléfono, texto, email y vCard.',
    },
    {
      icon: (
        <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
          <path d="M15.88 5.11A1 1 0 0 1 17 4h3a1 1 0 0 1 1 1v3a1 1 0 0 1-.29.71l-9 9a1 1 0 0 1-.71.29H7a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h3" />
          <path d="M11 15.5l3 3 5-5" />
        </svg>
      ),
      title: 'Completa los datos',
      description: 'El formulario cambia según el tipo y valida mientras escribes.',
    },
    {
      icon: (
        <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
          <path d="M9 11.25L9 2.25M15.75 11.25L15.75 14.25C15.75 15.08 15.08 15.75 14.25 15.75L3.75 15.75C2.92 15.75 2.25 15.08 2.25 14.25L2.25 11.25" />
          <path d="M5.25 7.5L9 11.25L12.75 7.5" />
        </svg>
      ),
      title: 'Descarga',
      description: 'PNG para redes, SVG para imprenta, PDF listo para A4.',
    },
  ]

  return (
    <section id="como-funciona" className="py-16 md:py-24 bg-muted/30">
      <div className="mx-auto max-w-[1312px] px-6">
        <header className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-label-md font-medium text-primary mb-2">Cómo funciona</p>
          <h2 className="text-display-md font-semibold tracking-tight text-foreground mb-4">
            Tres pasos, sin fricción
          </h2>
          <p className="text-body-lg text-muted-foreground">
            Genera tu código QR en segundos sin registrarte ni instalar nada.
          </p>
        </header>

        <div className="grid md:grid-cols-3 gap-6">
          {steps.map((step, index) => (
            <article
              key={step.title}
              className="group relative p-6 rounded-2xl bg-card border border-border hover:border-border-strong transition-colors"
            >
              <div className="absolute -top-3 -right-3 text-6xl font-bold text-muted/10 group-hover:text-muted/20 transition-colors">
                {index + 1}
              </div>
              <div className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 mb-4 group-hover:bg-primary/20 transition-colors">
                <span className="h-6 w-6 text-primary">{step.icon}</span>
              </div>
              <h3 className="text-heading-sm font-semibold text-foreground mb-2">{step.title}</h3>
              <p className="text-body-md text-muted-foreground">{step.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Benefits() {
  const benefits = [
    {
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
          <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
      title: 'Sin registro',
      description: 'Genera y descarga códigos QR sin crear cuenta ni dar datos personales.',
    },
    {
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
          <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
          <path d="M8 14s1.5 2 4 2 4-2 4-2" />
          <path d="M9 9h.01M15 9h.01" />
        </svg>
      ),
      title: 'Sin marca de agua',
      description: 'Tus códigos QR son limpios, sin logos ni marcas de terceros.',
    },
    {
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
          <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z" />
          <path d="M12 6v6l4 2" />
        </svg>
      ),
      title: 'Escaneos ilimitados',
      description: 'Los códigos estáticos no caducan y no tienen límite de escaneos.',
    },
    {
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
          <rect width="20" height="14" x="2" y="7" rx="2" />
          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
        </svg>
      ),
      title: 'Tres formatos',
      description: 'Descarga en PNG, SVG vectorial o PDF listo para imprimir en A4.',
    },
    {
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
          <path d="M12 15v2m-6 4h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2z" />
          <path d="M12 3v2m0 14v2" />
        </svg>
      ),
      title: 'Personalización',
      description: 'Colores, patrones, esquinas, logotipo y control total de legibilidad.',
    },
    {
      icon: (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      ),
      title: 'Privacidad total',
      description: 'Todo ocurre en tu navegador. Nada se envía a servidores ni se guarda.',
    },
  ]

  return (
    <section id="ventajas" className="py-16 md:py-24">
      <div className="mx-auto max-w-[1312px] px-6">
        <header className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-display-md font-semibold tracking-tight text-foreground mb-4">
            Por qué elegir GenerarUnQR
          </h2>
          <p className="text-body-lg text-muted-foreground">
            Diseñado para ser simple, rápido y respetuoso con tu privacidad.
          </p>
        </header>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {benefits.map((benefit) => (
            <article
              key={benefit.title}
              className="p-6 rounded-2xl bg-card border border-border hover:border-border-strong transition-colors"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary mb-4">
                {benefit.icon}
              </div>
              <h3 className="text-heading-sm font-semibold text-foreground mb-2">{benefit.title}</h3>
              <p className="text-body-md text-muted-foreground">{benefit.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function FAQ() {
  const faqs = [
    {
      question: '¿Los códigos caducan?',
      answer: 'No. Un código estático no caduca: el contenido va codificado dentro del QR. Solo los enlaces dinámicos pueden dejar de funcionar.',
    },
    {
      question: '¿Puedo usar mi logo?',
      answer: 'Sí. Puedes subir tu logotipo (PNG, JPEG o WebP, máx. 1 MB) y se centrará automáticamente en el QR con corrección de errores alta.',
    },
    {
      question: '¿Hay marca de agua?',
      answer: 'No. Tus códigos QR son completamente tuyos, sin logos, marcas de agua ni atribuciones obligatorias.',
    },
    {
      question: '¿Necesito registrarme?',
      answer: 'No. GenerarUnQR funciona sin cuenta, sin login y sin guardar tus datos. Todo ocurre en tu navegador.',
    },
    {
      question: '¿Puedo usar los QR comercialmente?',
      answer: 'Sí. Los códigos generados son tuyos para uso personal o comercial sin restricciones ni atribución requerida.',
    },
    {
      question: '¿Funciona en móvil?',
      answer: 'Sí. La web es totalmente responsive y optimizada para móvil con teclados adecuados y barra de descarga fija.',
    },
  ]

  return (
    <section id="preguntas" className="py-16 md:py-24 bg-muted/30">
      <div className="mx-auto max-w-[1312px] px-6">
        <header className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-display-md font-semibold tracking-tight text-foreground mb-4">
            Preguntas frecuentes
          </h2>
          <p className="text-body-lg text-muted-foreground">
            Resolvemos tus dudas sobre el generador de códigos QR.
          </p>
        </header>

        <div className="max-w-3xl mx-auto space-y-4">
          {faqs.map((faq, index) => (
            <details
              key={index}
              className="group rounded-xl bg-card border border-border overflow-hidden transition-colors"
            >
              <summary className="flex items-center justify-between p-5 cursor-pointer list-none">
                <h3 className="text-heading-sm font-semibold text-foreground pr-8">
                  {faq.question}
                </h3>
                <svg
                  className="h-5 w-5 text-muted-foreground transition-transform group-open:rotate-180"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </summary>
              <div className="px-5 pb-5 text-muted-foreground border-t border-border">
                <p className="text-body-md">{faq.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t border-border bg-background py-12">
      <div className="mx-auto max-w-[1312px] px-6">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary">
                <svg className="h-5 w-5 text-primary-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <rect width="18" height="18" x="3" y="3" rx="2" />
                  <path d="M9 3v18M15 3v18M3 9h18M3 15h18" />
                </svg>
              </span>
              <span className="text-heading-md font-semibold text-foreground">GenerarUnQR</span>
            </div>
            <p className="text-body-md text-muted-foreground max-w-xs">
              Generador de códigos QR gratis, sin registro y sin límites. Crea códigos QR para URL, WiFi, WhatsApp, teléfono, texto, email y vCard.
            </p>
          </div>

          <nav aria-label="Enlaces rápidos">
            <h4 className="text-label-lg font-semibold text-foreground mb-4">Enlaces</h4>
            <ul className="space-y-2">
              <li><a href="#como-funciona" className="text-body-md text-muted-foreground hover:text-foreground transition-colors">Cómo funciona</a></li>
              <li><a href="#ventajas" className="text-body-md text-muted-foreground hover:text-foreground transition-colors">Ventajas</a></li>
              <li><a href="#preguntas" className="text-body-md text-muted-foreground hover:text-foreground transition-colors">Preguntas frecuentes</a></li>
            </ul>
          </nav>

          <nav aria-label="Legal">
            <h4 className="text-label-lg font-semibold text-foreground mb-4">Legal</h4>
            <ul className="space-y-2">
              <li><a href="/privacidad" className="text-body-md text-muted-foreground hover:text-foreground transition-colors">Política de privacidad</a></li>
              <li><a href="/terminos" className="text-body-md text-muted-foreground hover:text-foreground transition-colors">Términos de uso</a></li>
              <li><a href="/cookies" className="text-body-md text-muted-foreground hover:text-foreground transition-colors">Política de cookies</a></li>
            </ul>
          </nav>
        </div>

        <div className="pt-8 border-t border-border">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              © {currentYear} GenerarUnQR. Todos los derechos reservados.
            </p>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span>Hecho con ❤️ en español</span>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">
                Código abierto
              </a>
            </div>
          </div>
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
    description: 'Generador de códigos QR gratis, sin registro y sin límites. Crea códigos QR para URL, WiFi, WhatsApp, teléfono, texto, email y vCard.',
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

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
    />
  )
}

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <JsonLd />
      <Header />

      <main className="flex-1">
        {/* Slot publicitario superior (opcional) */}
        {config.adsEnabled && (
          <AdSlot slotId="top-banner" adSize="728x90" className="mx-auto max-w-[1312px] px-6 mb-8" />
        )}

        <Hero />

        {/* Generador (isla de cliente) */}
        <section id="generador" className="py-8 md:py-16" aria-labelledby="generador-heading">
          <div className="mx-auto max-w-[1312px] px-6">
            <QrGenerator />
          </div>
        </section>

        <HowItWorks />

        <Benefits />

        {/* Slot publicitario inferior (opcional) */}
        {config.adsEnabled && (
          <AdSlot slotId="bottom-banner" adSize="728x90" className="mx-auto max-w-[1312px] px-6 my-16" />
        )}

        <FAQ />
      </main>

      <Footer />
    </div>
  )
}