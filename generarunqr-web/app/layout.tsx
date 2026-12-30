import type { Metadata, Viewport } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import { config } from '@/lib/config'
import { AnalyticsScript } from '@/components/analytics-script'
import './globals.css'

const inter = Inter({
  variable: '--font-sans',
  subsets: ['latin'],
  display: 'swap',
  weight: 'variable',
})

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-mono',
  subsets: ['latin'],
  display: 'swap',
  weight: 'variable',
})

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
    index: true,
    follow: true,
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}>
      <body className="bg-background text-foreground flex min-h-full flex-col">
        {children}
        <AnalyticsScript />
      </body>
    </html>
  )
}
