import { SPOTLIGHT as S } from '../lib/spotlight'
import { PRODUCTS } from '../lib/products'

const ICONS = {
  leaf: <path d="M5 21c0-9 6-15 15-16-1 9-7 15-15 16zm0 0 8-8" />,
  root: <path d="M12 3v8m0 0c-3 0-5 2-5 5v3m5-8c3 0 5 2 5 5v3m-5-8v10" />,
  shield: <path d="M12 3 5 6v5c0 5 3 8 7 10 4-2 7-5 7-10V6l-7-3zm-3 9 2 2 4-4" />,
  drop: <path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z" />,
}

export default function Spotlight({ lang, onAdd }) {
  const p = PRODUCTS.find((x) => x.id === S.id)
  if (!p) return null
  const i = lang === 'ar' ? 1 : 0
  const ar = i === 1
  return (
    <section id="vedette" className="mx-auto max-w-4xl px-4 py-12">
      <div className="card grid gap-0 md:grid-cols-[300px_1fr]">
        <div className="relative aspect-[4/3] overflow-hidden md:aspect-auto">
          <picture className="contents">
            <source srcSet={p.image.replace(/\.jpg$/, '.webp')} type="image/webp" />
            <img src={p.image} alt={p.n[i]} loading="lazy" decoding="async" className="h-full w-full object-cover" />
          </picture>
          <span className="absolute start-3 top-3 rounded-full bg-gold px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-wine-dark">★ {S.badge[i]}</span>
        </div>

        <div className="p-5 md:p-8">
          <h2 className="font-display text-3xl leading-tight gold-text md:text-4xl">{S.title[i]}</h2>
          <p className="mt-2 text-cream/75">{S.sub[i]}</p>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <span className="text-2xl font-semibold text-gold">{p.price} {ar ? 'درهم' : 'DH'}</span>
            <button className="btn px-5 py-2.5 text-sm" onClick={() => onAdd(p.id)}>{ar ? 'أضف إلى السلة' : 'Ajouter au panier'}</button>
          </div>

          <div className="rule mt-6" />
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {S.benefits.map((b) => (
              <li key={b.t[0]} className="flex gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/40 text-gold">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[b.icon]}</svg>
                </span>
                <span className="text-sm"><span className="block font-semibold">{b.t[i]}</span><span className="text-cream/65">{b.d[i]}</span></span>
              </li>
            ))}
          </ul>

          <div className="rule mt-6" />
          <h3 className="mt-6 font-display text-xl text-gold">{ar ? 'طريقة الاستعمال' : "Mode d'emploi"}</h3>
          <ol className="mt-3 space-y-3">
            {S.steps.map((s, k) => (
              <li key={k} className="flex items-start gap-3 text-sm">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold text-xs font-bold text-wine-dark">{k + 1}</span>
                <span className="pt-1 text-cream/85">{s[i]}</span>
              </li>
            ))}
          </ol>

          {S.ingredients.length > 0 && (
            <>
              <h3 className="mt-6 font-display text-xl text-gold">{ar ? 'المكونات' : 'Ingrédients'}</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {S.ingredients.map((g) => <span key={g[0]} className="rounded-full border border-gold/30 px-3 py-1 text-xs text-gold">{g[i]}</span>)}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  )
}