import { PRODUCTS } from '../lib/products'

export const NEEDS = [
  { id: 'cheveux', n: ['Cheveux', 'الشعر'], icon: <path d="M8 3c-3 4-3 9 0 13m4-13c-3 4-3 9 0 13m4-13c-3 4-3 9 0 13M6 21h12" /> },
  { id: 'visage', n: ['Visage', 'الوجه'], icon: <path d="M12 3a7 8 0 1 0 0 16 7 8 0 0 0 0-16zM9 10h.01M15 10h.01M9.5 14.5c1.5 1.2 3.5 1.2 5 0" /> },
  { id: 'corps', n: ['Corps', 'الجسم'], icon: <path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11zM10 15a2 2 0 0 0 2 2" /> },
  { id: 'pieds', n: ['Pieds', 'القدمين'], icon: <path d="M9 21c-2.5 0-4-2-3.5-5S8 10 8 7a2.5 2.5 0 0 1 5 0c0 3-.5 5-1 8s-.5 6-3 6zM15 6h.01M17.5 8h.01M19 11h.01" /> },
  { id: 'bain', n: ['Bain', 'الحمام'], icon: <path d="M3 12h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5v-2zM6 12V6a2 2 0 0 1 4 0M7 19l-1 2m11-2 1 2" /> },
]

export default function Needs({ value, onChange, lang }) {
  const i = lang === 'ar' ? 1 : 0
  const count = (id) => PRODUCTS.filter((p) => p.cat?.includes(id)).length
  const all = { id: '', n: ['Tout', 'الكل'], icon: <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" /> }
  return (
    <div className="-mx-4 mt-6 flex gap-4 overflow-x-auto px-4 pb-2 pt-2 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0" role="group" aria-label={i ? 'تسوقي حسب الحاجة' : 'Acheter par besoin'}>
      {[all, ...NEEDS].map((x) => {
        const on = value === x.id
        const c = x.id ? count(x.id) : PRODUCTS.length
        if (!c) return null
        return (
          <button key={x.id || 'all'} type="button" aria-pressed={on} onClick={() => onChange(x.id)} className="group flex shrink-0 flex-col items-center gap-2">
            <span className={`relative flex h-16 w-16 items-center justify-center rounded-full border-2 transition sm:h-20 sm:w-20 ${on ? 'border-gold bg-gold text-wine-dark shadow-[0_0_30px_rgba(227,180,138,.35)]' : 'border-gold/30 bg-white/[.04] text-gold group-hover:border-gold/70'}`}>
              <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{x.icon}</svg>
              <span className={`absolute -end-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-[11px] font-bold ${on ? 'bg-wine text-gold' : 'bg-gold text-wine-dark'}`}>{c}</span>
            </span>
            <span className={`text-sm ${on ? 'font-semibold text-gold' : 'text-cream/80'}`}>{x.n[i]}</span>
          </button>
        )
      })}
    </div>
  )
}