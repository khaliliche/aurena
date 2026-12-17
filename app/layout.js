import MetaPixel from '../components/MetaPixel'
import { Suspense } from 'react'
import './globals.css'
import { Cormorant_Garamond, Inter, Tajawal } from 'next/font/google'
import { SITE_URL } from '../lib/config'
const display = Cormorant_Garamond({ subsets: ['latin'], weight: ['400', '500', '600', '700'], style: ['normal', 'italic'], variable: '--font-display', display: 'swap' })
const body = Inter({ subsets: ['latin'], variable: '--font-body', display: 'swap' })
const ar = Tajawal({ subsets: ['arabic'], weight: ['400', '500', '700'], variable: '--font-ar', display: 'swap' })
const title = 'Aurena Cosmetics Maroc | Soins naturels & Beauté'

const description = 'Découvrez les soins AURENA : huiles capillaires, huile d’argan, gommages, sels de bain et packs beauté. Livraison gratuite au Maroc et paiement à la livraison.'

export const viewport = {
  themeColor: '#1a0408',
  width: 'device-width',
  initialScale: 1
}

export const metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default: title,
    template: '%s | Aurena Cosmetics'
  },

  description,

  applicationName: 'Aurena Cosmetics',

  authors: [
    { name: 'Aurena Cosmetics' }
  ],

  creator: 'Aurena Cosmetics',
  publisher: 'Aurena Cosmetics',

  keywords: [
    'Aurena Cosmetics',
    'Aurena Maroc',
    'Aurena officielle',
    'cosmetiques naturels Maroc',
    'soins naturels Maroc',
    'huile cheveux Maroc',
    'huile argan Maroc',
    'gommage visage Maroc',
    'gommage nila',
    'sel de bain',
    'soins capillaires Maroc',
    'pack beaute Maroc',
    'beaute naturelle',
    'أورينا',
    'مستحضرات التجميل الطبيعية',
    'زيت الشعر',
    'زيت أركان',
    'العناية بالبشرة',
    'العناية بالشعر',
    'منتجات التجميل المغرب'
  ],

  alternates: {
    canonical: '/'
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1
    }
  },

  openGraph: {
    type: 'website',
    siteName: 'Aurena Cosmetics',
    locale: 'fr_MA',
    alternateLocale: ['ar_MA'],
    url: '/',
    title,
    description,
    images: [
      {
        url: '/images/logo.jpg',
        width: 1080,
        height: 1080,
        alt: 'Aurena Cosmetics Maroc'
      }
    ]
  },

  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: ['/images/logo.jpg']
  },

  icons: {
    icon: '/images/logo.jpg',
    shortcut: '/images/logo.jpg',
    apple: '/images/logo.jpg'
  },

  category: 'Beauty and Cosmetics',

  formatDetection: {
    telephone: false
  }
}
export default function RootLayout({ children }) {
  return (
    <html lang="fr" suppressHydrationWarning className={`${display.variable} ${body.variable} ${ar.variable}`}>
      <body>{children}<Suspense fallback={null}><MetaPixel /></Suspense></body>
    </html>
  )
}