import { PRODUCTS, PACKS } from '../../../lib/products'
import { CONFIG } from '../../../lib/config'

const CATALOG = new Map([...PRODUCTS, ...PACKS].map((x) => [x.id, x]))
const hits = (globalThis.__aurenaRL ||= new Map()) // in-memory: replace with Supabase/Redis for real rate limiting
const clean = (s, n) => String(s ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n)
const fail = (error, status = 400) => Response.json({ ok: false, error }, { status })

export async function POST(req) {
  const origin = req.headers.get('origin')
  if (origin) {
    try { if (new URL(origin).host !== req.headers.get('host')) return fail('forbidden', 403) } catch { return fail('forbidden', 403) }
  }
  if (Number(req.headers.get('content-length') || 0) > 10000) return fail('too_large', 413)

  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown'
  const now = Date.now()
  const recent = (hits.get(ip) || []).filter((t) => now - t < 600000)
  if (recent.length >= 5) return fail('too_many_requests', 429)
  hits.set(ip, [...recent, now])
  if (hits.size > 5000) hits.clear()

  let body
  try { body = await req.json() } catch { return fail('invalid_json') }
  const c = body?.customer || {}
  if (c.website) return Response.json({ ok: true }) // honeypot: bots fill the hidden field

  const name = clean(c.name, 80)
  const phone = clean(c.phone, 20).replace(/[\s.\-]/g, '')
  const city = clean(c.city, 60)
  const address = clean(c.address, 200)
  if (name.length < 2 || city.length < 2 || address.length < 5 || !/^(\+212|00212|0)[5-7]\d{8}$/.test(phone)) return fail('invalid_customer')

  const raw = Array.isArray(body.items) ? body.items.slice(0, 30) : []
  const items = raw
    .map((i) => ({ x: CATALOG.get(i?.id), qty: Number.isInteger(i?.qty) ? i.qty : 0 }))
    .filter((i) => i.x && i.qty >= 1 && i.qty <= 20)
  if (!items.length || items.length !== raw.length) return fail('invalid_items')

  const total = items.reduce((s, i) => s + i.x.price * i.qty, 0) + CONFIG.shippingFee // prices always recomputed server-side
  if (process.env.NODE_ENV !== 'production') console.log('ORDER', { name, phone, city, address, items: items.map((i) => `${i.qty} x ${i.x.id}`), total })
  else console.info('order received', { lines: items.length, total })
  // TODO Supabase: persist order + notify delivery
  return Response.json({ ok: true, total })
}