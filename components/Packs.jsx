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
      <div className="mb-8 text-center">
        <p className="eyebrow">{ar ? 'عروض حصرية' : 'Offres exclusives'}</p>
        <h2 className="sec-title">{t.packsT}</h2>
        <div className="rule mx-auto mt-4 w-40" />
        <p className="mt-3 text-sm text-cream/70">{t.packsS}</p>
      </div>
      <Countdown ar={ar} />
      <div className="mx-auto flex max-w-4xl flex-col gap-5">
        {PACKS.map((p) => {
          const worth = p.items.reduce((s, id) => s + get(id).price, 0)
          const pct = Math.round((1 - p.price / worth) * 100)
          return (
            <article key={p.id} className={`card relative grid grid-cols-[116px_1fr] sm:grid-cols-[210px_1fr] md:grid-cols-[250px_1fr] ${p.best ? 'border-gold/60 shadow-[0_0_40px_rgba(227,180,138,.12)]' : ''}`}>
              <div className="relative bg-black/30">
                <div className="aspect-[4/5] h-full w-full overflow-hidden"><Img src={p.image} label={p.n[i]} alt={p.n[i]} /></div>
                <span className="absolute end-2 top-2 flex h-10 w-10 items-center justify-center rounded-full bg-ruby text-[11px] font-bold text-white ring-1 ring-gold/60 sm:h-12 sm:w-12 sm:text-xs">-{pct}%</span>
              </div>
              <div className="flex min-w-0 flex-col p-4 sm:p-6">
                <div className="flex flex-wrap items-center gap-2">
                  {p.best && <span className="rounded-full bg-gold px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-wine-dark">★ {ar ? 'الأكثر مبيعاً' : 'Le plus vendu'}</span>}
                  {live && <span className="rounded-full border border-gold/50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold">{t.limited}</span>}
                </div>
                <h3 className="mt-2 font-display text-2xl leading-tight sm:text-3xl">{p.n[i]}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-cream/65 sm:text-sm">{p.items.map((id) => get(id).n[i]).join(' · ')}</p>
                <div className="rule my-4" />
                <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <s className="block text-sm text-cream/50">{dh(worth)}</s>
                    <span className="whitespace-nowrap font-display text-3xl font-semibold text-gold sm:text-4xl">{dh(p.price)}</span>
                    <span className="mt-0.5 block text-xs font-semibold text-gold/80">{t.save} {dh(worth - p.price)}</span>
                  </div>
                  <button className="btn w-full px-5 py-2.5 text-sm sm:w-auto" onClick={() => onAdd(p.id)}>{t.add}</button>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-cream/65">
                  <span className="text-sage">✓ {t.free}</span>
                  {p.best && PROMO.stock > 0 && <span className="font-semibold text-ruby-light">🔥 {ar ? `بقي ${PROMO.stock} فقط` : `Plus que ${PROMO.stock} en stock`}</span>}
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}