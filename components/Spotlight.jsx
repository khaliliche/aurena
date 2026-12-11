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

  const panel = "w-full overflow-hidden rounded-[26px] border border-gold/30 bg-[#f6ece2] text-[#321018] md:w-full"

  return (
    <section id="vedette" className="mx-auto max-w-6xl px-4 py-12">

      <div className="mb-7 text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[.3em] text-gold">
          AURENA COSMETICS
        </p>

        <h2 className="mt-3 font-display text-4xl gold-text">
          {ar ? 'منتجنا المميز' : 'Notre best-seller'}
        </h2>

        <div className="mx-auto mt-4 h-px w-20 bg-gold/50" />

        
      </div>

      <div className="mx-auto w-full max-w-lg">

        {/* CARD 1: PRODUCT */}

        <article className={panel}>

          <div className="relative aspect-square overflow-hidden bg-[#45101c]">

            <picture className="contents">
              <source
                srcSet={p.image.replace(/\.jpg$/, '.webp')}
                type="image/webp"
              />

              <img
                src={p.image}
                alt={p.n[i]}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </picture>

            <span className="absolute start-4 top-4 rounded-full bg-gold px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-wine-dark">
              ★ {S.badge[i]}
            </span>

          </div>

          <div className="p-5">

            <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-[#98704d]">
              {ar ? 'العناية بالشعر' : 'RITUEL CAPILLAIRE'}
            </p>

            <h3 className="mt-2 font-display text-3xl leading-tight">
              {S.title[i]}
            </h3>

            <p className="mt-3 text-sm leading-relaxed text-[#82666a]">
              {S.sub[i]}
            </p>

            <div className="mt-5 border-t border-[#321018]/10 pt-5">

              <p className="font-display text-4xl font-semibold text-[#5a0f1a]">
                {p.price}
                <span className="ms-1 text-xl">
                  {ar ? 'درهم' : 'DH'}
                </span>
              </p>

              <button
                type="button"
                onClick={() => onAdd(p.id)}
                className="mt-4 min-h-[52px] w-full rounded-xl bg-[#5a0f1a] px-4 py-3 text-sm font-semibold text-[#f6ece2] transition hover:bg-[#741d2a] active:scale-[.98]"
              >
                {ar ? 'أضف إلى السلة' : 'Ajouter au panier'}
              </button>

            </div>

          </div>

        </article>

        

      </div>

    </section>
  )
}