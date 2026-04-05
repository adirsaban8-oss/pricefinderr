import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'PriceFinder 🔍 — מצא את המחיר הכי זול',
  description: 'צלם כל מוצר ונמצא לך אותו בזול יותר. השוואת מחירים מ-AliExpress, Temu, Amazon, eBay ועוד.',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'PriceFinder',
  },
  formatDetection: {
    telephone: false,
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#05050d',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-touch-fullscreen" content="yes" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
      </head>
      <body className="bg-[#05050d] text-[#f0f0ff] min-h-screen antialiased overscroll-none">
        {children}
      </body>
    </html>
  )
}
