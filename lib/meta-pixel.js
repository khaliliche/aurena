export function trackMeta(event, params = {}, uniqueId = null) {
  if (typeof window === 'undefined') return

  try {
    if (localStorage.getItem('aurena_marketing_consent') !== 'granted') return
    if (typeof window.fbq !== 'function') return

    const key = uniqueId
      ? `aurena_meta_${event}_${uniqueId}`
      : null

    if (key && localStorage.getItem(key)) return

    window.fbq('track', event, params)

    if (key) localStorage.setItem(key, '1')
  } catch {
    // Tracking must never interrupt the order process.
  }
}
