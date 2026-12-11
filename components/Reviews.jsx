import { REVIEWS, REVIEW_TOTAL } from '../lib/reviews'

const Stars = ({ n = 5, className = '' }) => (
  <span className={`text-gold ${className}`} aria-label={`${n}/5`}>{'★'.repeat(n)}<span className="text-gold/25">{'★'.repeat(5 - n)}</span></span>
)

export default function Reviews({ lang }) {
  if (!REVIEWS.length) return null
  const ar = lang === 'ar'
  return (
    <section id="avis" className="mx-auto max-w-6xl px-4 py-14">
      <div className="text-center">
        <h2 className="font-display text-4xl gold-text md:text-5xl">{ar ? 'زبوناتنا يثقن بنا' : 'Elles nous font confiance'}</h2>
        <span className="mx-auto mt-3 block h-0.5 w-20 rounded bg-gradient-to-r from-transparent via-gold to-transparent" />
        {REVIEW_TOTAL > 0 && (
          <p className="mt-6 inline-flex items-center gap-3 rounded-full border border-gold/30 bg-white/[.06] px-6 py-3 text-sm font-semibold">
            <Stars className="text-lg tracking-wider" />
            <span>{ar ? `+${REVIEW_TOTAL} زبونة راضية` : `+${REVIEW_TOTAL} clientes satisfaites`}</span>
          </p>
        )}
      </div>
      <div className="-mx-4 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0">
        {REVIEWS.map((r, k) => (
          <figure key={k} className="card flex min-w-[85%] snap-center flex-col p-6 transition hover:-translate-y-1 hover:border-gold/50 md:min-w-0">
            <span className="font-display text-5xl leading-none text-gold/70" aria-hidden="true">“</span>
            <blockquote dir="auto" className="mt-1 flex-1 italic text-cream/85">{r.text}</blockquote>
            <figcaption className="mt-6 flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold font-semibold text-wine-dark">{r.name.trim()[0]}</span>
              <span className="text-sm">
                <span className="block font-semibold">{r.name}{r.city && <span className="font-normal text-cream/60"> · {r.city}</span>}</span>
                <Stars n={r.stars || 5} className="text-xs tracking-wider" />
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}