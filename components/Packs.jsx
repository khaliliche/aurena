'use client'
import { SwipeDots } from './MotionEffects'
import { useEffect, useState } from 'react'
import { PRODUCTS, PACKS } from '../lib/products'
import { useCatalog } from "../lib/aurena-catalog"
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
  const {products:PRODUCTS,packs:PACKS}=useCatalog()
  const get=id=>PRODUCTS.find(x=>x.id===id)

  const ar = lang === 'ar'
  const t = T[lang]
  const i = ar ? 1 : 0
  const dh = (n) => `${n} ${t.cur}`

  return (
    <section id="packs" className="mx-auto max-w-6xl px-4 py-12 md:py-20">

      <div className="mb-8 text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[.35em] text-gold">
          AURENA COSMETICS
        </p>

        <h2 className="mt-3 font-display text-4xl text-cream md:text-5xl">
          {t.packsT}
        </h2>

        <p className="mt-2 text-sm text-gold/70">
          {t.packsS}
        </p>

        <div className="mx-auto mt-5 h-px w-16 bg-gold/50" />
      </div>

      <Countdown ar={ar} />

<p className="mb-5 flex items-center justify-center gap-3 text-xs tracking-wider text-gold/70 md:hidden">
  <span>←</span>
  {ar ? 'اسحب لاكتشاف العروض' : 'Glissez pour découvrir nos packs'}
  <span>→</span>
</p>

      <div className="mx-auto flex max-w-4xl snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-smooth pb-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-2 md:gap-7 md:overflow-visible">

        {PACKS.map((p) => {
          const worth = p.items.reduce((s, id) => s + get(id).price, 0)
          const pct = Math.round((1 - p.price / worth) * 100)

          const featured = p.best
            ? ['huile-cheveux', 'sel-rose', 'gommage-nila']
            : p.items

          return (
            <article
              key={p.id}
              className="relative w-[88%] shrink-0 snap-center overflow-hidden rounded-[24px] border border-gold/40 bg-[#f6ece2] md:w-full text-[#321018] shadow-xl"
            >

              {/* Compact luxury product gallery */}

              <div className="relative overflow-hidden bg-[radial-gradient(ellipse_at_center,#702333,#24080e)] px-4 pb-4 pt-12">

                <div className="absolute inset-x-4 top-4 flex items-center justify-between">

                  <span className="text-[10px] font-semibold uppercase tracking-[.15em] text-gold">
                    {p.best
                      ? (ar ? 'الأكثر مبيعاً' : '★ LE PLUS VENDU')
                      : (ar ? 'عرض خاص' : 'OFFRE DUO')}
                  </span>

                  <span className="rounded-full bg-gold px-3 py-1 text-xs font-bold text-wine-dark">
                    -{pct}%
                  </span>

                </div>

                <div className="flex items-center justify-center gap-2">

                  {featured.map((id, index) => (
                    <div
                      key={id}
                      className={`relative overflow-hidden rounded-t-full border border-gold/30 shadow-lg ${
                        index === 0
                          ? 'aspect-[3/4] w-[38%]'
                          : 'aspect-[3/4] w-[29%]'
                      }`}
                    >
                      <Img
                        src={get(id).image}
                        label={get(id).n[i]}
                        alt={get(id).n[i]}
                      />
                    </div>
                  ))}

                </div>

                <p className="mt-4 text-center text-[10px] uppercase tracking-[.2em] text-gold/80">
                  {p.items.length} {ar ? 'منتجات للعناية' : 'soins essentiels'}
                </p>

              </div>

              {/* Minimal information */}

              <div className="p-5 sm:p-7">

                <h3 className="font-display text-[28px] font-medium leading-tight">
                  {p.n[i]}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-[#82666a]">
                  {p.best
                    ? (ar
                        ? 'روتين متكامل للشعر والوجه والجسم والقدمين.'
                        : 'Votre rituel complet pour les cheveux, le visage, le corps et les pieds.')
                    : (ar
                        ? 'عناية بالشعر والوجه في روتين واحد.'
                        : 'Deux soins essentiels pour vos cheveux et votre visage.')}
                </p>

                {/* Expandable pack contents */}

                <details className="mt-4 border-y border-[#321018]/10">

                  <summary className="flex cursor-pointer list-none items-center justify-between py-3 text-xs font-semibold [&::-webkit-details-marker]:hidden">

                    <span>
                      {ar ? 'محتويات الباك' : 'Découvrir le contenu du pack'}
                    </span>

                    <span className="text-lg font-normal">+</span>

                  </summary>

                  <ul className="space-y-2 pb-4">

                    {p.items.map((id) => (
                      <li
                        key={id}
                        className="flex items-center gap-2 text-xs text-[#76585d]"
                      >
                        <span className="text-[#92643e]">✓</span>
                        {get(id).n[i]}
                      </li>
                    ))}

                  </ul>

                </details>

                {/* Pricing */}

                <div className="mt-5 flex items-end justify-between gap-3">

                  <div>
                    <s className="block text-sm text-[#987e80]">
                      {dh(worth)}
                    </s>

                    <p className="mt-1 font-display text-[40px] font-semibold leading-none text-[#5a0f1a]">
                      {p.price}
                      <span className="ms-1 text-xl">{t.cur}</span>
                    </p>
                  </div>

                  <div className="rounded-lg bg-[#5a0f1a]/[.07] px-3 py-2 text-center">

                    <p className="text-[10px] text-[#82666a]">
                      {t.save}
                    </p>

                    <p className="text-sm font-bold text-[#5a0f1a]">
                      {dh(worth - p.price)}
                    </p>

                  </div>

                </div>

                {/* Add to cart */}

                <button
                  type="button"
                  onClick={() => onAdd(p.id)}
                  className="mt-5 flex min-h-[52px] w-full items-center justify-center gap-3 rounded-xl bg-[#5a0f1a] px-5 py-3.5 text-sm font-semibold text-[#f6ece2] transition hover:bg-[#741d2a] active:scale-[.98]"
                >

                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 7h14l2 14H3L5 7zM9 9V5a3 3 0 0 1 6 0v4" />
                  </svg>

                  {t.add}

                </button>

                {/* Delivery */}

                <div className="mt-4 flex items-center justify-center gap-2 text-xs text-[#82666a]">

                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  >
                    <path d="M3 6h11v9H3zM14 9h4l3 3v3h-7M7.5 18a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm10 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" />
                  </svg>

                  {t.free}

                </div>

                {p.best && PROMO.stock > 0 && (
                  <p className="mt-3 text-center text-xs font-semibold text-[#9b1b30]">
                    {ar
                      ? `بقي ${PROMO.stock} فقط`
                      : `Plus que ${PROMO.stock} en stock`}
                  </p>
                )}

              </div>

            </article>
          )
        })}

      </div>

        <SwipeDots lang={lang} />
    </section>
  )
}