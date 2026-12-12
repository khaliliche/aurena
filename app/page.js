import Store from '../components/Store'
import { CatalogProvider } from "../lib/aurena-catalog"
import { PRODUCTS } from '../lib/products'
import { SITE_URL, CONFIG } from '../lib/config'

export default function Page() {
  const ld = [
    { '@context': 'https://schema.org', '@type': 'Organization', name: 'Aurena Cosmetics', url: SITE_URL, logo: `${SITE_URL}/images/logo.jpg`, sameAs: [CONFIG.instagram] },
    ...PRODUCTS.map((p) => ({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: p.n[0],
      image: `${SITE_URL}${p.image}`,
      description: p.tags.length ? p.tags.map((g) => g[0]).join(', ') : undefined,
      brand: { '@type': 'Brand', name: 'Aurena' },
      offers: { '@type': 'Offer', price: String(p.price), priceCurrency: 'MAD', url: `${SITE_URL}/#products` },
    })),
  ]
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <CatalogProvider><Store /></CatalogProvider>
    </>
  )
}