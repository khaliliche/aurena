import { SwipeDots } from './MotionEffects'
import { REVIEWS, REVIEW_TOTAL } from '../lib/reviews'

const Stars = ({ n = 5, className = '' }) => (
  <span className={`text-[#b07a4f] ${className}`} aria-label={`${n}/5`}>{'★'.repeat(n)}<span className="text-[#b07a4f]/25">{'★'.repeat(5 - n)}</span></span>
)

export default function Reviews({ lang }) {
  if (!REVIEWS.length) return null
  const ar = lang === 'ar'
  return (
    <div className="bg-cream text-wine-dark">
      <section id="avis" className="mx-auto max-w-6xl px-4 py-14">
        <div className="text-center">
          <p className="eyebrow !text-[#b07a4f]">{ar ? 'آراء الزبونات' : 'Avis clientes'}</p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-wine md:text-4xl">{ar ? 'زبوناتنا يثقن بنا' : 'Elles nous font confiance'}</h2>
          <span className="mx-auto mt-4 block h-px w-40 bg-gradient-to-r from-transparent via-[#b07a4f] to-transparent" />
          {REVIEW_TOTAL > 0 && (
            <p className="mt-6 inline-flex items-center gap-3 rounded-full border border-wine/15 bg-white px-6 py-3 text-sm font-semibold shadow-sm">
              <Stars className="text-lg tracking-wider" />
              <span>{ar ? `+${REVIEW_TOTAL} زبونة راضية` : `+${REVIEW_TOTAL} clientes satisfaites`}</span>
            </p>
          )}
        </div>
        <div className="-mx-4 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
          {REVIEWS.map((r, k) => (
            <figure key={k} className="flex min-w-[85%] snap-center flex-col rounded-2xl border border-wine/10 bg-white p-6 shadow-[0_10px_30px_rgba(90,15,26,.08)] md:min-w-0">
              <span className="font-display text-5xl leading-none text-[#b07a4f]/70" aria-hidden="true">“</span>
              <blockquote dir="auto" className="mt-1 flex-1 italic text-wine-dark/85">{r.text}</blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-wine font-semibold text-gold">{r.name.trim()[0]}</span>
                <span className="text-sm">
                  <span className="block font-semibold">{r.name}{r.city && <span className="font-normal text-wine-dark/60"> · {r.city}</span>}</span>
                  <Stars n={r.stars || 5} className="text-xs tracking-wider" />
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
          <SwipeDots lang={lang} />
    </section>
    </div>
  )
}