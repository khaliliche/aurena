import path from 'path'
import { fileURLToPath } from 'url'
const prod = process.env.NODE_ENV === 'production'
const csp = ["default-src 'self'", "script-src 'self' 'unsafe-inline' https://connect.facebook.net", "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob: https://www.facebook.com", "font-src 'self' data:", "connect-src 'self' https://www.facebook.com", "frame-ancestors 'none'", "base-uri 'self'", "form-action 'self'", "object-src 'none'"].join('; ')
const security = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  ...(prod ? [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' }, { key: 'Content-Security-Policy', value: csp }] : []),
]
export default {
  poweredByHeader: false,
  turbopack: { root: path.dirname(fileURLToPath(import.meta.url)) },
  reactStrictMode: true,
  devIndicators: false,
  async headers() {
    return [
      { source: '/(.*)', headers: security },
      { source: '/images/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }] },
    ]
  },
}