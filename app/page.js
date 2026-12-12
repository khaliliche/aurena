import Store from '../components/Store'
import { CatalogProvider } from "../lib/aurena-catalog"
import { SITE_URL, CONFIG } from '../lib/config'

export default function Page() {
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': SITE_URL + '/#organization',
        name: 'Aurena Cosmetics',
        alternateName: ['Aurena', 'أورينا'],
        url: SITE_URL,
        logo: SITE_URL + '/images/logo.jpg',
        image: SITE_URL + '/images/logo.jpg',
        description: 'Marque de soins cosmétiques au Maroc.',
        sameAs: [CONFIG.instagram],
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: '+' + CONFIG.whatsapp,
          contactType: 'customer service',
          areaServed: 'MA',
          availableLanguage: ['French', 'Arabic']
        }
      },
      {
        '@type': 'WebSite',
        '@id': SITE_URL + '/#website',
        name: 'Aurena Cosmetics',
        alternateName: 'Aurena Maroc',
        url: SITE_URL,
        inLanguage: ['fr-MA', 'ar-MA'],
        publisher: {
          '@id': SITE_URL + '/#organization'
        }
      },
      {
        '@type': 'WebPage',
        '@id': SITE_URL + '/#webpage',
        url: SITE_URL,
        name: 'Aurena Cosmetics Maroc',
        description: 'Soins naturels, huiles, gommages et packs beauté au Maroc.',
        isPartOf: {
          '@id': SITE_URL + '/#website'
        },
        about: {
          '@id': SITE_URL + '/#organization'
        }
      }
    ]
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      <CatalogProvider><Store /></CatalogProvider>
    </>
  )
}