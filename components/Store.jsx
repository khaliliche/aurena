'use client'
import { useEffect, useRef, useState } from 'react'
import { CONFIG } from '../lib/config'
import { PRODUCTS, PACKS } from '../lib/products'
import { T } from '../lib/i18n'

const ALL = [...PRODUCTS, ...PACKS]
const get = (id) => ALL.find((x) => x.id === id)

function Img({ eager = false, src, tf, label, alt = '' }) {
  const [bad, setBad] = useState(!src)
  const ref = useRef(null)
  useEffect(() => { const e = ref.current; if (e && e.complete && e.naturalWidth === 0) setBad(true) }, [])
  if (bad) return <div className="ph">{label}</div>
  return <picture className="contents"><source srcSet={src.replace(/\.jpg$/, '.webp')} type="image/webp" /><img ref={ref} src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" fetchPriority={eager ? 'high' : 'auto'} onError={() => setBad(true)} style={tf ? { transform: tf } : undefined} className="h-full w-full object-cover" /></picture>
}

export default function Store() {
  const [lang, setLang] = useState('fr')
  const [cart, setCart] = useState({})
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState('cart')
  const [f, setF] = useState({ name: '', phone: '', city: '', address: '' })
  const [err, setErr] = useState('')
  const [toast, setToast] = useState(false)
  const t = T[lang]
  const i = lang === 'ar' ? 1 : 0
  const dh = (n) => `${n} ${t.cur}`

  useEffect(() => {
    try {
      const l = localStorage.getItem('aurena_lang'); if (l === 'ar' || l === 'fr') setLang(l)
      const c = JSON.parse(localStorage.getItem('aurena_cart') || '{}'); if (c && typeof c === 'object') setCart(c)
    } catch {}
  }, [])
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try { localStorage.setItem('aurena_lang', lang) } catch {}
  }, [lang])
  useEffect(() => { try { localStorage.setItem('aurena_cart', JSON.stringify(cart)) } catch {} }, [cart])

  const lines = Object.entries(cart).map(([id, q]) => ({ x: get(id), q })).filter((l) => l.x && l.q > 0)
  const count = lines.reduce((s, l) => s + l.q, 0)
  const subtotal = lines.reduce((s, l) => s + l.x.price * l.q, 0)
  const shipping = count ? CONFIG.shippingFee : 0
  const total = subtotal + shipping
  const inc = (id) => setCart((c) => ({ ...c, [id]: (c[id] || 0) + 1 }))
  const dec = (id) => setCart((c) => { const n = { ...c }; if ((n[id] || 0) <= 1) delete n[id]; else n[id] -= 1; return n })
  const add = (id) => { inc(id); setToast(true); setTimeout(() => setToast(false), 1300) }
  const close = () => { setOpen(false); if (step === 'done') setStep('cart') }
  const drawerRef = useRef(null)
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement
    drawerRef.current?.focus()
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') return close()
      if (e.key !== 'Tab' || !drawerRef.current) return
      const els = drawerRef.current.querySelectorAll('button, input, a[href]')
      if (!els.length) return
      const first = els[0], last = els[els.length - 1]
      if (e.shiftKey && (document.activeElement === first || document.activeElement === drawerRef.current)) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; prev?.focus?.() }
  }, [open])

  const submit = (e) => {
    e.preventDefault()
    const ph = f.phone.replace(/[\s.\-]/g, '')
    if (!f.name.trim() || !f.city.trim() || !f.address.trim() || !/^(\+212|00212|0)[5-7]\d{8}$/.test(ph)) return setErr(T.fr && t.err)
    const items = lines.map((l) => ({ id: l.x.id, name: l.x.n[0], qty: l.q, price: l.x.price }))
    fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ customer: f, items, subtotal, shipping, total, at: new Date().toISOString() }) }).catch(() => {})
    const msg = ['Nouvelle commande AURENA', '', ...items.map((x) => `${x.qty} x ${x.name} = ${x.qty * x.price} DH`), '', `Livraison: ${shipping ? shipping + ' DH' : 'Gratuite'}`, `Total: ${total} DH (paiement à la livraison)`, '', `Nom: ${f.name}`, `Tel: ${f.phone}`, `Ville: ${f.city}`, `Adresse: ${f.address}`].join('\n')
    window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank')
    setCart({}); setErr(''); setStep('done')
  }

  const totals = (
    <div className="mt-4 space-y-1 border-t border-gold/20 pt-4 text-sm">
      <div className="flex justify-between"><span>{t.subt}</span><span>{dh(subtotal)}</span></div>
      <div className="flex justify-between"><span>{t.ship}</span><span>{shipping ? dh(shipping) : t.gratis}</span></div>
      <div className="flex justify-between text-lg font-semibold text-gold"><span>{t.total}</span><span>{dh(total)}</span></div>
    </div>
  )

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[70] focus:rounded focus:bg-gold focus:px-4 focus:py-2 focus:text-wine-dark">{lang === 'ar' ? 'انتقل إلى المحتوى' : 'Aller au contenu'}</a><header className="sticky top-0 z-40 border-b border-gold/20 bg-wine-dark/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <a href="#top" className="flex items-center gap-3">
            <span className="h-10 w-10 overflow-hidden rounded-full border border-gold/50"><Img src="/images/logo.jpg" label="A" /></span>
            <span className="font-display text-2xl tracking-[.25em] gold-text">AURENA</span>
          </a>
          <nav aria-label="Navigation" className="hidden gap-8 text-sm md:flex"><a href="#packs">{t.packs}</a><a href="#products">{t.products}</a><a href="#why">{t.why}</a></nav>
          <div className="flex items-center gap-3">
            <button onClick={() => setLang(lang === 'fr' ? 'ar' : 'fr')} className="rounded-full border border-gold/40 px-3 py-1 text-sm">{lang === 'fr' ? 'عربي' : 'FR'}</button>
            <button onClick={() => { setStep('cart'); setOpen(true) }} className="rounded-full bg-gold px-4 py-1.5 text-sm font-semibold text-wine-dark">
              {t.cart}{count > 0 && <span className="ms-2 rounded-full bg-wine px-2 text-xs text-gold">{count}</span>}
            </button>
          </div>
        </div>
      </header>

      <main id="main">
        <section id="top" className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-2 md:py-24">
          <div>
            <p className="mb-3 text-xs uppercase tracking-[.4em] text-gold">Aurena Cosmetics</p>
            <h1 className="font-display text-5xl leading-tight gold-text md:text-7xl">{t.hero}</h1>
            <p className="mt-5 max-w-md text-cream/80">{t.sub}</p>
            <div className="mt-8 flex flex-wrap gap-3"><a href="#packs" className="btn">{t.cta}</a><a href="#products" className="btn-o">{t.products}</a></div>
          </div>
          <div className="mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-full border-2 border-gold/60 shadow-[0_0_80px_rgba(227,180,138,.25)]"><Img src="/images/logo.jpg" label="AURENA" alt="Aurena Cosmetics" eager /></div>
        </section>

        <section id="packs" className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="font-display text-4xl gold-text">{t.packsT}</h2>
          <p className="mb-8 mt-1 text-cream/70">{t.packsS}</p>
          <div className="grid gap-6 md:grid-cols-2">
            {PACKS.map((p) => {
              const worth = p.items.reduce((s, id) => s + get(id).price, 0)
              return (
                <article key={p.id} className="card">
                  <div className="relative aspect-[4/5] overflow-hidden">
                    <Img src={p.image} label={p.n[i]} alt={p.n[i]} />
                    <span className="absolute start-3 top-3 rounded-full bg-gold px-3 py-1 text-xs font-bold text-wine-dark">{t.limited}</span>
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-2xl">{p.n[i]}</h3>
                    <p className="mt-1 text-sm text-cream/75">{p.items.map((id) => get(id).n[i]).join(' · ')}</p>
                    <div className="mt-4 flex items-end justify-between gap-3">
                      <div>
                        <span className="text-3xl font-semibold text-gold">{dh(p.price)}</span>
                        <s className="ms-2 text-sm text-cream/70">{dh(worth)}</s>
                        <p className="text-xs text-gold">{t.save} {dh(worth - p.price)} · {t.free}</p>
                      </div>
                      <button className="btn" onClick={() => add(p.id)}>{t.add}</button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        <section id="products" className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="font-display text-4xl gold-text">{t.prodT}</h2>
          <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-3">
            {PRODUCTS.map((p) => (
              <article key={p.id} className="card flex flex-col">
                <div className="aspect-[4/5] overflow-hidden"><Img src={p.image} tf={p.tf} label={p.n[i]} alt={p.n[i]} /></div>
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="font-display text-xl leading-tight">{p.n[i]}</h3>
                  {p.size && <p className="text-xs text-cream/70">{p.size}</p>}
                  <div className="mt-2 flex flex-wrap gap-1">
                    {p.tags.map((g) => <span key={g[0]} className="rounded-full border border-gold/30 px-2 py-0.5 text-[11px] text-gold">{g[i]}</span>)}
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-4">
                    <span className="text-xl font-semibold text-gold">{dh(p.price)}</span>
                    <button className="btn-s" onClick={() => add(p.id)}>{t.addS}</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="why" className="mx-auto grid max-w-6xl gap-4 px-4 py-12 md:grid-cols-3">
          {t.whyList.map((w) => (
            <div key={w[0]} className="card p-6 text-center"><h3 className="font-display text-2xl text-gold">{w[0]}</h3><p className="mt-2 text-sm text-cream/70">{w[1]}</p></div>
          ))}
        </section>
      </main>

      <footer className="mt-8 border-t border-gold/20 py-8 text-center text-sm text-cream/75">
        <div className="mb-3 flex justify-center gap-6 text-gold">
          <a href={CONFIG.instagram} target="_blank" rel="noreferrer">Instagram</a>
          <a href={`https://wa.me/${CONFIG.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp</a>
        </div>
        © {new Date().getFullYear()} Aurena Cosmetics. {t.rights}
      </footer>

      {toast && <div role="status" className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-gold px-5 py-2 text-sm font-semibold text-wine-dark">{t.added}</div>}

      {open && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/60" onClick={close} />
          <aside ref={drawerRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={t.cart} className="flex h-full w-full max-w-md flex-col overflow-y-auto bg-[#240812] p-5 outline-none">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-3xl gold-text">{t.cart}</h2>
              <button onClick={close} className="text-2xl text-gold" aria-label={t.close}>×</button>
            </div>

            {step === 'cart' && (!lines.length ? <p className="py-16 text-center text-cream/75">{t.empty}</p> : (
              <>
                <ul className="divide-y divide-gold/15">
                  {lines.map(({ x, q }) => (
                    <li key={x.id} className="flex items-center gap-3 py-3">
                      <div className="h-16 w-14 shrink-0 overflow-hidden rounded"><Img src={x.image} tf={x.tf} label="A" alt={x.n[i]} /></div>
                      <div className="flex-1 text-sm"><p>{x.n[i]}</p><p className="text-gold">{dh(x.price * q)}</p></div>
                      <div className="flex items-center gap-2"><button className="qty" aria-label={`- ${x.n[i]}`} onClick={() => dec(x.id)}>−</button><span>{q}</span><button className="qty" aria-label={`+ ${x.n[i]}`} onClick={() => inc(x.id)}>+</button></div>
                    </li>
                  ))}
                </ul>
                {totals}
                <button className="btn mt-4 w-full" onClick={() => setStep('form')}>{t.checkout}</button>
              </>
            ))}

            {step === 'form' && (
              <form onSubmit={submit} className="space-y-3">
                {[['name', t.fName, 'text'], ['phone', t.fPhone, 'tel'], ['city', t.fCity, 'text'], ['address', t.fAddr, 'text']].map(([k, label, type]) => (
                  <label key={k} className="block text-sm">{label}
                    <input type={type} required maxLength={200} autoComplete={{ name: 'name', phone: 'tel', city: 'address-level2', address: 'street-address' }[k]} value={f[k]} dir={k === 'phone' ? 'ltr' : undefined} onChange={(e) => setF({ ...f, [k]: e.target.value })} className="mt-1 w-full rounded-lg border border-gold/30 bg-black/30 px-3 py-2.5 outline-none focus:border-gold" />
                  </label>
                ))}
                {totals}
                <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={f.website || ''} onChange={(e) => setF({ ...f, website: e.target.value })} />{err && <p role="alert" className="text-sm text-red-300">{err}</p>}
                <button className="btn w-full">{t.confirm}</button>
                <button type="button" onClick={() => setStep('cart')} className="w-full text-sm text-cream/75">{t.back}</button>
              </form>
            )}

            {step === 'done' && (
              <div className="py-16 text-center">
                <p className="mb-6 text-lg">{t.done}</p>
                <button className="btn" onClick={close}>{t.close}</button>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  )
}