import './globals.css'
import { Cormorant_Garamond, Jost, Tajawal } from 'next/font/google'
const display = Cormorant_Garamond({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-display' })
const body = Jost({ subsets: ['latin'], variable: '--font-body' })
const ar = Tajawal({ subsets: ['arabic'], weight: ['400', '500', '700'], variable: '--font-ar' })
export const metadata = {
  title: 'Aurena Cosmetics | Révélez votre beauté naturelle',
  description: 'Huiles, gommages et sels de bain naturels. Livraison partout au Maroc.',
  icons: { icon: '/images/logo.jpg' },
}
export default function RootLayout({ children }) {
  return (
    <html lang="fr" suppressHydrationWarning className={`${display.variable} ${body.variable} ${ar.variable}`}>
      <body>{children}</body>
    </html>
  )
}