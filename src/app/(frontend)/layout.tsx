import type { Metadata, Viewport } from 'next'
import { Noto_Sans_Georgian } from 'next/font/google'
import React from 'react'

import { ka } from '@/lib/ka'
import './globals.css'

const font = Noto_Sans_Georgian({
  subsets: ['georgian', 'latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-georgian',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'),
  title: ka.title,
  description: ka.subtitle,
  icons: { icon: '/favicon.svg' },
}

export const viewport: Viewport = { themeColor: '#1b6dff' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ka" className={font.variable}>
      <body>{children}</body>
    </html>
  )
}
