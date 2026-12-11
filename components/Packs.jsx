'use client'
import { useEffect, useState } from 'react'
import { PRODUCTS, PACKS } from '../lib/products'
import { PROMO } from '../lib/promo'
import { T } from '../lib/i18n'

const get = (id) => PRODUCTS.find((x) => x.id === id)
const pad = (n) => String(n).padStart(2, '0')

function Countdown({ ar }) {
  const end = PROMO.endsAt ? new Date(PROMO.endsAt).getTime() : 0
  const [now, setNow] = useState(null)
  useEffect(() => { setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  if (!end || now === null || now >= end) return null
  const s = Math.floor((end - now) / 1000)
  const parts = [[Math.floor(s / 86400), ar ? 'يوم' : 'j'], [Math.floor(s / 3600) % 24, ar ? 'س' : 'h'], [Math.floor(s / 60) % 60, ar ? 'د' : 'min'], [s % 60, ar ? 'ث' : 's']]
  return (
    <div className="mb-8 flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-gold/30 bg-white/[.04] px-4 py-4 text-center">
      <span className="text-sm font-semibold text-gold">{ar ? '⏳ العرض ينتهي خلال' : "⏳ L'offre se termine dans"}</span>
      <span dir="ltr" className="flex gap-2">
        {parts.map(([v, u]) => (
          <span key={u} className="min-w-[3.5rem] rounded-lg bg-gold px-2 py-1.5 text-wine-dark"><b className="block text-xl leading-none">{pad(v)}</b><span className="text-[10px] font-semibold">{u}</span></span>
        ))}
      </span>
    </div>
  )
}

export default function Packs({ lang, onAdd, Img }) {
  const ar = lang === 'ar'
  const t = T[lang]
  const i = ar ? 1 : 0
  const dh = (n) => `${n} ${t.cur}`
  const live = PROMO.endsAt && new Date(PROMO.endsAt).getTime() > Date.now()
  return (
    <section id="packs" className="mx-auto max-w-6xl px-4 py-12">
      <h2 className="font-display text-4xl gold-text">{t.packsT}</h2>
      <p className="mb-8 mt-1 text-cream/70">{t.packsS}</p>
      <Countdown ar={ar} />
      <div className="grid gap-6 md:grid-cols-2">
        {PACKS.map((p) => {
          const worth = p.items.reduce((s, id) => s + get(id).price, 0)
          const pct = Math.round((1 - p.price / worth) * 100)
          return (
            <article key={p.id} className={`card relative ${p.best ? 'border-gold/70 shadow-[0_0_50px_rgba(227,180,138,.18)]' : ''}`}>
              <div className="relative aspect-[4/5] overflow-hidden">
                <Img src={p.image} label={p.n[i]} alt={p.n[i]} />
                <div className="absolute start-3 top-3 flex flex-col items-start gap-2">
                  {p.best && <span className="rounded-full bg-gold px-3 py-1 text-xs font-bold uppercase tracking-wide text-wine-dark">★ {ar ? 'الأكثر مبيعاً' : 'Le plus vendu'}</span>}
                  {live && <span className="rounded-full bg-wine px-3 py-1 text-xs font-bold text-gold">{t.limited}</span>}
                </div>
                <span className="absolute end-3 top-3 flex h-14 w-14 items-center justify-center rounded-full bg-wine text-sm font-bold text-gold ring-2 ring-gold/60">-{pct}%</span>
              </div>
              <div className="p-5">
                <h3 className="font-display text-2xl">{p.n[i]}</h3>
                <p className="mt-1 text-sm text-cream/75">{p.items.map((id) => get(id).n[i]).join(' · ')}</p>
                <div className="mt-4 space-y-1.5 rounded-xl border border-gold/20 bg-black/20 p-4 text-sm">
                  <div className="flex justify-between text-cream/70"><span>{ar ? `ثمن ${p.items.length} منتجات بشكل منفصل` : `${p.items.length} produits achetés séparément`}</span><s>{dh(worth)}</s></div>
                  <div className="flex justify-between text-lg font-semibold text-gold"><span>{ar ? 'ثمن الباك' : 'Prix du pack'}</span><span>{dh(p.price)}</span></div>
                  <div className="flex justify-between border-t border-gold/15 pt-1.5 font-semibold"><span>{t.save}</span><span className="text-gold">{dh(worth - p.price)}</span></div>
                </div>
                {p.best && PROMO.stock > 0 && <p className="mt-3 text-sm font-semibold text-gold">🔥 {ar ? `بقي ${PROMO.stock} فقط في المخزون` : `Plus que ${PROMO.stock} en stock`}</p>}
                <div className="mt-4 flex items-center justify-between gap-3">
                  <p className="text-xs text-cream/70">✓ {t.free}</p>
                  <button className="btn" onClick={() => onAdd(p.id)}>{t.add}</button>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}