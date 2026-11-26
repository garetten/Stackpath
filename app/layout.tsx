import { Analytics } from '@vercel/analytics/next'
import NextTopLoader from 'nextjs-toploader'
import type { Metadata, Viewport } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import { SessionProvider } from 'next-auth/react'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
})

export const metadata: Metadata = {
  title: 'Stackpath — Developer Skill Tree',
  description:
    'Map your developer learning roadmap as a skill tree, and unlock new nodes by passing AI-verified exams.',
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
  colorScheme: 'dark light',
  themeColor: '#090D16',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang='en' className={`dark ${inter.variable} ${jetbrains.variable}`}>
      <body className='antialiased'>
        <SessionProvider refetchOnWindowFocus={false} refetchInterval={0}>
          {children}
          {process.env.NODE_ENV === 'production' && <Analytics />}
        </SessionProvider>
        <NextTopLoader />
      </body>
    </html>
  )
}
