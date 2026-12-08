import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Inter, Geist_Mono } from 'next/font/google'
import { AppStoreProvider } from '@/lib/store'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })

export const metadata: Metadata = {
  title: {
    default: 'CampusVoice — Student Grievance Intelligence',
    template: '%s · CampusVoice',
  },
  description:
    'CampusVoice is an AI-assisted student grievance resolution and stakeholder collaboration platform for South African public universities. Developed by The AI Whisperers for the DIRISA Student Datathon Challenge 2026.',
  generator: 'v0.app',
  applicationName: 'CampusVoice',
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#0F2747',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en-ZA" className={`${inter.variable} ${geistMono.variable} bg-background`}>
      <body className="antialiased">
        <AppStoreProvider>{children}</AppStoreProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
