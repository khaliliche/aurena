'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'

const PIXEL_ID = '1122556447497699'
const CONSENT_KEY = 'aurena_marketing_consent'

function initPixel() {
  if (window.fbq) return

  const fbq = function () {
    fbq.callMethod
      ? fbq.callMethod.apply(fbq, arguments)
      : fbq.queue.push(arguments)
  }

  window.fbq = fbq
  window._fbq = fbq

  fbq.push = fbq
  fbq.loaded = true
  fbq.version = '2.0'
  fbq.queue = []

  fbq('init', PIXEL_ID)

  const script = document.createElement('script')
  script.async = true
  script.src = 'https://connect.facebook.net/en_US/fbevents.js'
  document.head.appendChild(script)
}

export default function MetaPixel() {
  const pathname = usePathname()
  const [consent, setConsent] = useState(null)
  const [showSettings, setShowSettings] = useState(false)
  const lastPage = useRef(null)

  const isAdmin = pathname === '/admin' ||
    pathname?.startsWith('/admin/')

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CONSENT_KEY)
      setConsent(saved || 'undecided')
    } catch {
      setConsent('undecided')
    }
  }, [])

  useEffect(() => {
    if (consent !== 'granted' || isAdmin) {
      if (window.fbq) {
        window.fbq('consent', 'revoke')
      }
      lastPage.current = null
      return
    }

    if (!pathname) return

    initPixel()
    window.fbq('consent', 'grant')

    if (lastPage.current !== pathname) {
      window.fbq('track', 'PageView')
      lastPage.current = pathname
    }
  }, [consent, pathname, isAdmin])

  function choose(value) {
    try {
      localStorage.setItem(CONSENT_KEY, value)
    } catch {}

    setConsent(value)
    setShowSettings(false)
  }

  if (isAdmin || consent === null) return null

  if (consent !== 'undecided' && !showSettings) {
    return (
      <button
        type="button"
        onClick={() => setShowSettings(true)}
        style={{
          position: 'fixed',
          bottom: 4,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 9999,
          fontSize: 10,
          background: '#ffffff',
          color: '#333333',
          padding: '3px 8px',
          borderRadius: 8
        }}
      >
        Cookies
      </button>
    )
  }

  return (
    <div style={{
      position: 'fixed',
      top: 12,
      left: 12,
      right: 12,
      maxWidth: 440,
      margin: '0 auto',
      background: '#1a0408',
      color: '#ffffff',
      border: '1px solid #c9a46c',
      borderRadius: 14,
      padding: 16,
      zIndex: 99999,
      fontSize: 13
    }}>
      <strong>Vos preferences de confidentialite</strong>

      <p style={{ margin: '8px 0 12px' }}>
        Nous utilisons le Pixel Meta pour mesurer
        et ameliorer nos publicites, avec votre accord.
      </p>

      <div style={{ display: 'flex', gap: 8 }}>
        <button
          type="button"
          onClick={() => choose('granted')}
          style={{
            flex: 1,
            padding: 10,
            borderRadius: 8,
            background: '#c9a46c',
            color: '#1a0408'
          }}
        >
          Accepter
        </button>

        <button
          type="button"
          onClick={() => choose('denied')}
          style={{
            flex: 1,
            padding: 10,
            borderRadius: 8,
            background: 'transparent',
            color: '#ffffff',
            border: '1px solid #c9a46c'
          }}
        >
          Refuser
        </button>
      </div>
    </div>
  )
}
