import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Geist_Mono, Inter, Instrument_Serif } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const instrument = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-instrument',
  display: 'swap',
})

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-mono-geist',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'InsightFlow — Turn any file into a report',
  description:
    'InsightFlow is a business intelligence assistant. Drop in Excel, CSV or PDF files and get an instant analyst-grade report, plus live dashboards for premium teams.',
  generator: 'v0.app',
  keywords: [
    'business intelligence',
    'AI data analyst',
    'CSV report generator',
    'Excel dashboard',
    'PDF data extraction',
  ],
  openGraph: {
    title: 'InsightFlow — Turn any file into a report',
    description:
      'Drop in a spreadsheet or PDF and get an analyst-grade report in seconds. Live dashboards for premium teams.',
    type: 'website',
  },
  icons: {
    icon: [
      { url: '/icon-light-32x32.png', media: '(prefers-color-scheme: light)' },
      { url: '/icon-dark-32x32.png', media: '(prefers-color-scheme: dark)' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#2f4156',
  width: 'device-width',
  initialScale: 1,
}

import { ThemeProvider } from '@/components/theme-provider'
import { AuthProvider } from '@/components/auth-provider'
import { AuthModal } from '@/components/auth-modal'
import { AiFloatingButton } from '@/components/ai-floating-button'

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`bg-background ${inter.variable} ${instrument.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <body className="font-sans antialiased bg-background text-foreground transition-colors duration-300">
        <ThemeProvider>
          <AuthProvider>
            {children}
            <AuthModal />
            <AiFloatingButton />
            {process.env.NODE_ENV === 'production' && <Analytics />}
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
