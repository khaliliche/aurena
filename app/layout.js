import './globals.css'
import { Cormorant_Garamond, Inter, Tajawal } from 'next/font/google'
import { SITE_URL } from '../lib/config'
const display = Cormorant_Garamond({ subsets: ['latin'], weight: ['400', '500', '600', '700'], style: ['normal', 'italic'], variable: '--font-display', display: 'swap' })
const body = Inter({ subsets: ['latin'], variable: '--font-body', display: 'swap' })
const ar = Tajawal({ subsets: ['arabic'], weight: ['400', '500', '700'], variable: '--font-ar', display: 'swap' })
const title = 'Aurena Cosmetics | Soins naturels au Maroc'
const description = 'Huile pour cheveux, huile d’argan, gommages et sels de bain naturels Aurena. Livraison au Maroc, paiement à la livraison.'
export const viewport = { themeColor: '#1a0408', width: 'device-width', initialScale: 1 }
export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: '%s | Aurena Cosmetics' },
  description,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', siteName: 'Aurena Cosmetics', locale: 'fr_MA', url: '/', title, description, images: [{ url: '/images/logo.jpg', width: 1080, height: 1080, alt: 'Aurena Cosmetics' }] },
  twitter: { card: 'summary', title, description, images: ['/images/logo.jpg'] },
  icons: { icon: '/images/logo.jpg' },
}
export default function RootLayout({ children }) {
  return (
    <html lang="fr" suppressHydrationWarning className={`${display.variable} ${body.variable} ${ar.variable}`}>
      <body>{children}</body>
    </html>
  )
}