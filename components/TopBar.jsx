import { CONFIG } from '../lib/config'

export default function TopBar({ lang }) {
  const ar = lang === 'ar'
  const items = [
    CONFIG.shippingFee === 0 && (ar ? '🚚 توصيل مجاني لجميع مدن المغرب' : '🚚 Livraison gratuite partout au Maroc'),
    ar ? '💵 الدفع عند الاستلام' : '💵 Paiement à la livraison',
    ar ? '🌿 منتجات طبيعية 100%' : '🌿 100% naturel',
  ].filter(Boolean)
  return (
    <div className="bg-gold px-4 py-2 text-center text-xs font-semibold text-wine-dark sm:text-sm">
      <ul className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-1">
        {items.map((x, k) => <li key={x} className={k === 2 ? 'hidden sm:block' : ''}>{x}</li>)}
      </ul>
    </div>
  )
}