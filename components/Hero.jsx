import { PRODUCTS, PACKS } from '../lib/products'
import { useCatalog } from "../lib/aurena-catalog"
import { REVIEWS, REVIEW_TOTAL } from '../lib/reviews'
import { T } from '../lib/i18n'
import { CONFIG } from '../lib/config'

const get = (id) => PRODUCTS.find((x) => x.id === id)
const ICON = {
  cash: <path d="M3 7h18v10H3zM7 12h.01M17 12h.01M12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" />,
  truck: <path d="M3 6h11v9H3zM14 9h4l3 3v3h-7M7.5 18a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm10 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" />,
  leaf: <path d="M5 21c0-9 6-15 15-16-1 9-7 15-15 16zm0 0 8-8" />,
}

export default function Hero({ lang, Img }) {
  const {products:liveProducts,packs:PACKS}=useCatalog()
  const get=id=>liveProducts.find(x=>x.id===id)||{id,n:["AURENA","أورينا"],image:"/images/logo.webp",price:0}

  const ar = lang === 'ar'
  const t = T[lang]
  const i = ar ? 1 : 0
  const pack = PACKS.find(p=>p.best)||PACKS[0]||{id:"",items:[],n:["",""],price:0,image:"/images/logo.webp"}
  const worth = pack.items.reduce((s, id) => s + get(id).price, 0)
  const pct = worth ? Math.round((1-pack.price/worth)*100) : 0
  const trust = [
    ['cash', ar ? 'الدفع عند الاستلام' : 'Paiement à la livraison'],
    ['truck', ar ? 'التوصيل لكل المدن' : 'Livraison partout au Maroc'],
    ['leaf', ar ? 'مكونات طبيعية' : 'Ingrédients naturels'],
  ]
  const oil = get('huile-cheveux'), argan = get('huile-argan'), salt = get('sel-rose')

  return (
    <>
    <section id="top" className="relative overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 end-[-10%] h-[600px] w-[600px] rounded-full bg-[radial-gradient(circle,rgba(160,30,50,.45),transparent_65%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute bottom-0 start-[-15%] h-[400px] w-[400px] rounded-full bg-[radial-gradient(circle,rgba(227,180,138,.10),transparent_65%)]" />

      <div className="relative mx-auto flex flex-col max-w-6xl items-center gap-8 px-4 py-6 md:grid md:gap-12 md:grid-cols-[1.05fr_1fr] md:py-20">
        
<div className="hero-in order-2 w-full md:order-none">
          
          <h1 className="aurena-brand-title aurena-desktop-headline font-display">
  {ar ? 'من خيرات الطبيعة' : 'La nature pour origine.'}
  <span className="aurena-brand-accent">
    {ar ? 'وبلمسة ديال الحب' : "L’amour pour signature."}
  </span>
</h1>
          <p className="aurena-brand-description">
  {ar
    ? 'من الورد وزيت أركان، خلقنا أورينا باش كل لحظة عناية براسك تولي لحظة حب. حيت جمالك طبيعي، وانتي تستاهلي الأفضل.'
    : "De la rose à l’huile d’argan, chaque soin AURENA est une invitation à prendre soin de vous, à vous aimer et à révéler votre éclat naturel."}
</p>

          {pack.id && (<a href="#packs" className="mt-7 flex w-full max-w-md items-center gap-4 rounded-2xl border border-gold/30 bg-white/[.05] p-3 pe-5 text-start transition hover:border-gold/60">
            <span className="h-16 w-16 shrink-0 overflow-hidden rounded-xl"><Img src={pack.image} label="A" alt="" /></span>
            <span className="flex-1">
              <span className="block text-xs uppercase tracking-wider text-gold">★ {ar ? 'الأكثر مبيعاً' : 'Le plus vendu'}</span>
              <span className="block font-semibold">{pack.n[i]}</span>
              <span className="text-sm"><b className="text-gold">{pack.price} {t.cur}</b> <s className="ms-1 text-cream/55">{worth} {t.cur}</s></span>
            </span>
            <span dir="ltr" className="rounded-full bg-ruby px-3 py-1 text-sm font-bold text-white ring-1 ring-gold/50">-{pct}%</span>
          </a>)}

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <a href="#packs" className="btn px-8">{t.cta} <span aria-hidden="true" className="ms-2 rtl:rotate-180">→</span></a>
            <a href="#products" className="btn-o">{t.products}</a>
          </div>

          {REVIEWS.length > 0 && REVIEW_TOTAL > 0 && (
            <p className="mt-6 flex items-center justify-center gap-3 text-sm text-cream/80">
              <span className="flex -space-x-2 rtl:space-x-reverse">
                {REVIEWS.slice(0, 4).map((r, k) => <span key={k} className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-wine-dark bg-gold text-xs font-bold text-wine-dark">{r.name.trim()[0]}</span>)}
              </span>
              <span><span className="text-gold">★★★★★</span> {ar ? `+${REVIEW_TOTAL} زبونة راضية` : `+${REVIEW_TOTAL} clientes satisfaites`}</span>
            </p>
          )}

          
        </div>

        <h1 className="aurena-brand-title aurena-mobile-headline font-display">
  {ar ? 'من خيرات الطبيعة' : 'La nature pour origine.'}
  <span className="aurena-brand-accent">
    {ar ? 'وبلمسة ديال الحب' : "L’amour pour signature."}
  </span>
</h1>

        <div className="relative mx-auto w-full max-w-md hero-in order-1 md:order-none [animation-delay:.15s]">
          <div aria-hidden="true" className="absolute -inset-3 rounded-full border border-gold/25 md:rounded-t-full" />
          <div className="relative aspect-square md:aspect-[4/5] overflow-hidden rounded-full border-2 border-gold/60 shadow-[0_0_90px_rgba(227,180,138,.25)] md:rounded-t-full">
            <div className="absolute inset-0 flex items-center justify-center md:hidden">
  <div className="flex h-[68%] w-[68%] items-center justify-center rounded-full border border-gold/50 bg-wine-dark/70 p-5 shadow-[0_0_40px_rgba(227,180,138,.18)] backdrop-blur-[2px]">
    <img
      src="/images/logo.webp"
      alt="Aurena Cosmetics"
      className="h-full w-full rounded-full object-contain"
      fetchPriority="high"
    />
  </div>
</div>

<div className="hidden h-full w-full md:block">
  <Img src={oil.image} label="AURENA" alt={oil.n[i]} eager />
</div>
            <div className="absolute inset-x-0 bottom-0 hidden md:block bg-gradient-to-t from-wine-dark/90 to-transparent p-5 pt-16 text-center">
              <p className="font-display text-2xl text-cream">{oil.n[i]}</p>
              {oil.price>0 && (<p className="text-sm font-semibold text-gold">{oil.price} {t.cur}</p>)}
            </div>
          </div>

          {argan.price>0 && (<div className="float absolute -start-2 top-[18%] w-20 overflow-hidden rounded-2xl border border-gold/50 bg-wine-dark shadow-2xl sm:-start-12 sm:w-32">
            <div className="aspect-square"><Img src={argan.image} label="Argan" alt={argan.n[i]} /></div>
            <p className="px-2 py-1.5 text-center text-[11px] font-semibold text-gold">{argan.n[i]}</p>
          </div>)}
          {salt.price>0 && (<div className="float absolute -end-2 bottom-[22%] w-20 overflow-hidden rounded-2xl border border-gold/50 bg-wine-dark shadow-2xl [animation-delay:1.5s] sm:-end-10 sm:w-32">
            <div className="aspect-square"><Img src={salt.image} label="Sel" alt={salt.n[i]} /></div>
            <p className="px-2 py-1.5 text-center text-[11px] font-semibold text-gold">{salt.n[i]}</p>
          </div>)}

          
          <div className="aurena-hero-ingredient aurena-ingredient-rose">
            <img
              src="/images/ingredients/rose.webp"
              alt={ar ? 'الورد' : 'Rose'}
            />
            <span>{ar ? 'الورد' : 'Rose'}</span>
          </div>

          <div className="aurena-hero-ingredient aurena-ingredient-coffee">
            <img
              src="/images/ingredients/coffee.webp"
              alt={ar ? 'القهوة' : 'Café'}
            />
            <span>{ar ? 'القهوة' : 'Café'}</span>
          </div>

          
          

          {get('gommage-visage').price>0 && (<div className="aurena-hero-ingredient aurena-hero-scrub">
            <img
              src={get('gommage-visage').image}
              alt={ar ? 'كوماج الوجه' : 'Gommage visage'}
              decoding="async"
            />
            <span>{ar ? 'كوماج الوجه' : 'Gommage visage'}</span>
          </div>)}

          {CONFIG.shippingFee === 0 && <div className="absolute -top-3 end-6 flex h-20 w-20 rotate-12 flex-col items-center justify-center rounded-full bg-gold text-center text-wine-dark shadow-xl">
            <span className="text-[10px] font-bold uppercase leading-tight">{ar ? 'توصيل' : 'Livraison'}</span>
            <span className="text-sm font-black leading-tight">{ar ? 'مجاني' : 'Gratuite'}</span>
          </div>}
        </div>
      </div>
    </section>
    <section id="quality" className="relative border-y border-gold/15 bg-white/[.025] py-10 md:py-14">
      <div className="mx-auto max-w-6xl px-4">

        <div className="mb-8 text-center">
          <p className="eyebrow">
            {ar ? 'أورينا' : 'AURENA COSMETICS'}
          </p>

          <h2 className="mt-2 font-display text-3xl gold-text md:text-5xl">
            {ar ? 'الجودة' : 'Qualité'}
          </h2>

          <div className="rule mx-auto mt-4 w-24" />
        </div>

        <ul className="grid grid-cols-3 gap-3 md:gap-6">
          {trust.map(([ic, label]) => (
            <li
              key={ic}
              className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-gold/20 bg-wine-dark/40 px-2 py-5 text-center md:p-8"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 bg-gold/[.05] text-gold md:h-16 md:w-16">
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5 md:h-7 md:w-7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {ICON[ic]}
                </svg>
              </span>

              <p className="text-xs font-medium leading-relaxed text-cream/90 md:text-base">
                {label}
              </p>
            </li>
          ))}
        </ul>

      </div>
    </section>
    </>
  )
}