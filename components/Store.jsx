'use client'
import { trackMeta } from '../lib/meta-pixel'
import OurStory from './OurStory'
import MotionEffects from './MotionEffects'
import { useEffect, useRef, useState } from 'react'
import { CONFIG } from '../lib/config'
import { PRODUCTS, PACKS } from '../lib/products'
import { useCatalog } from "../lib/aurena-catalog"
import { T } from '../lib/i18n'
import TopBar from './TopBar'
import Reviews from './Reviews'
import Spotlight from './Spotlight'
import Packs from './Packs'
import Hero from './Hero'
import Needs from './Needs'

const Rule = () => <div aria-hidden="true" className="rule mx-auto max-w-5xl" />
const ALL = [...PRODUCTS, ...PACKS]
const get = (id) => ALL.find((x) => x.id === id)

function Img({ eager = false, src, tf, label, alt = '' }) {
  const [bad, setBad] = useState(!src)
  const ref = useRef(null)
  useEffect(() => { const e = ref.current; if (e && e.complete && e.naturalWidth === 0) setBad(true) }, [])
  if (bad) return <div className="ph">{label}</div>
  return <picture className="contents"><img ref={ref} src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" fetchPriority={eager ? 'high' : 'auto'} onError={() => setBad(true)} style={tf ? { transform: tf } : undefined} className="h-full w-full object-cover" /></picture>
}

export default function Store() {
  const {products: PRODUCTS,packs: PACKS,ready: catalogReady}=useCatalog()
  const ALL=[...PRODUCTS,...PACKS]
  const get=id=>ALL.find(x=>x.id===id)
  const pending=useRef(false)
  const orderRequest=useRef(null)
  const [sending,setSending]=useState(false)
  const [lang, setLang] = useState('fr')
  const [cart, setCart] = useState({})
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState('cart')
  const [f, setF] = useState({ name: '', phone: '', city: '', address: '' })
  const [err, setErr] = useState('')
  const [toast, setToast] = useState(false)
  const [need, setNeed] = useState('')
  const t = T[lang]
  const i = lang === 'ar' ? 1 : 0
  const dh = (n) => `${n} ${t.cur}`

  useEffect(() => {
    try {
      const l = localStorage.getItem('aurena_lang'); if (l === 'ar' || l === 'fr') setLang(l)
      const c = JSON.parse(localStorage.getItem('aurena_cart') || '{}'); if (c && typeof c === 'object') setCart(c)
    } catch {}
  }, [])
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try { localStorage.setItem('aurena_lang', lang) } catch {}
  }, [lang])
  useEffect(() => { try { localStorage.setItem('aurena_cart', JSON.stringify(cart)) } catch {} }, [cart])

  const lines = Object.entries(cart).map(([id, q]) => ({ x: get(id), q })).filter((l) => l.x && l.q > 0)
  const count = lines.reduce((s, l) => s + l.q, 0)
  const subtotal = lines.reduce((s, l) => s + l.x.price * l.q, 0)
  const shipping = count ? CONFIG.shippingFee : 0
  const total = subtotal + shipping
  const inc = (id) => {
    const product = get(id)

    setCart((c) => ({
      ...c,
      [id]: (c[id] || 0) + 1
    }))

    if (product) {
      trackMeta('AddToCart', {
        content_ids: [String(product.id)],
        content_type: 'product',
        currency: 'MAD',
        value: Number(product.price),
        num_items: 1
      })
    }
  }
  const dec = (id) => setCart((c) => { const n = { ...c }; if ((n[id] || 0) <= 1) delete n[id]; else n[id] -= 1; return n })
  const add = (id) => { inc(id); setToast(true); setTimeout(() => setToast(false), 1300) }
  const close = () => { setOpen(false); if (step === 'done') setStep('cart') }
  const drawerRef = useRef(null)
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement
    drawerRef.current?.focus()
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') return close()
      if (e.key !== 'Tab' || !drawerRef.current) return
      const els = drawerRef.current.querySelectorAll('button, input, a[href]')
      if (!els.length) return
      const first = els[0], last = els[els.length - 1]
      if (e.shiftKey && (document.activeElement === first || document.activeElement === drawerRef.current)) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; prev?.focus?.() }
  }, [open])

  const submit = async (e) => {
    e.preventDefault()
    if(pending.current)return
    if(!catalogReady)return setErr(lang==='ar'?'المرجو إعادة تحميل الصفحة':'Catalogue indisponible. Actualisez la page.')
    const ph=f.phone.replace(/[\s.\-]/g,'')
    if(!f.name.trim()||!f.city.trim()||!f.address.trim()||!/^((\+212|00212|0))[5-7]\d{8}$/.test(ph)||!lines.length)return setErr(t.err)
    const items=lines.map(l=>({id:l.x.id,name:l.x.n[0],qty:l.q,price:l.x.price}))
    const fingerprint=JSON.stringify({customer:f,items:items.map(x=>({id:x.id,qty:x.qty})),lang})
    if(orderRequest.current?.fingerprint!==fingerprint)orderRequest.current={fingerprint,id:crypto.randomUUID()}
    pending.current=true;setSending(true);setErr('')
    const popup=window.open('about:blank','_blank')
    if(popup)popup.opener=null
    try{
      const res=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({request_id:orderRequest.current.id,customer:f,items,language:lang})})
      const data=await res.json()
      if(!res.ok||!data.ok)throw Error(data.error||'Commande non enregistrée.')

      trackMeta('Lead', {
        content_ids: items.map(x => String(x.id)),
        num_items: items.reduce((sum, x) => sum + x.qty, 0)
      }, data.reference || orderRequest.current.id)

      trackMeta('Purchase', {
        currency: 'MAD',
        value: Number(data.total),
        content_type: 'product',
        content_ids: items.map(x => String(x.id)),
        num_items: items.reduce((sum, x) => sum + x.qty, 0)
      }, data.reference || orderRequest.current.id)
      const msg=['Nouvelle commande AURENA — '+data.reference,'','Nom : '+f.name,'Téléphone : '+f.phone,'Ville : '+f.city,'Adresse : '+f.address,'','Produits :',...items.map(x=>x.qty+' x '+x.name),'','Total : '+data.total+' DH','Paiement à la livraison'].join('\n')
      const url='https://wa.me/'+CONFIG.whatsapp+'?text='+encodeURIComponent(msg)
      setCart({});setErr('');setStep('done');orderRequest.current=null
      if(popup&&!popup.closed)popup.location.href=url;else window.location.href=url
    }catch(error){if(popup&&!popup.closed)popup.close();setErr(lang==='ar'?'تعذر إرسال الطلب، حاول مرة أخرى.':'Commande non enregistrée. Réessayez dans un instant.')}
    finally{pending.current=false;setSending(false)}
  }

  const totals = (
    <div className="mt-4 space-y-1 border-t border-gold/20 pt-4 text-sm">
      <div className="flex justify-between"><span>{t.subt}</span><span>{dh(subtotal)}</span></div>
      <div className="flex justify-between"><span>{t.ship}</span><span>{shipping ? dh(shipping) : t.gratis}</span></div>
      <div className="flex justify-between text-lg font-semibold text-gold"><span>{t.total}</span><span>{dh(total)}</span></div>
    </div>
  )

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[70] focus:rounded focus:bg-gold focus:px-4 focus:py-2 focus:text-wine-dark">{lang === 'ar' ? 'انتقل إلى المحتوى' : 'Aller au contenu'}</a><TopBar lang={lang} /><header className="sticky top-0 z-40 border-b border-gold/20 bg-wine-dark/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <a href="#top" className="flex items-center gap-3">
            <span className="h-10 w-10 overflow-hidden rounded-full border border-gold/50"><Img src="/images/logo.jpg" label="A" /></span>
            <span className="font-display text-2xl tracking-[.25em] gold-text">AURENA</span>
          </a>
          <nav aria-label="Navigation" className="hidden gap-8 text-sm md:flex"><a href="#packs">{t.packs}</a><a href="#products">{t.products}</a><a href="#quality">{lang === "ar" ? "الجودة" : "Qualité"}</a></nav>
          <div className="flex items-center gap-3">
            <button onClick={() => setLang(lang === 'fr' ? 'ar' : 'fr')} className="rounded-full border border-gold/40 px-3 py-1 text-sm">{lang === 'fr' ? 'عربي' : 'FR'}</button>
            <button onClick={() => { setStep('cart'); setOpen(true) }} className="rounded-full bg-gold px-4 py-1.5 text-sm font-semibold text-wine-dark">
              {t.cart}{count > 0 && <span className="ms-2 rounded-full bg-wine px-2 text-xs text-gold">{count}</span>}
            </button>
          </div>
        </div>
      </header>

      <main id="main">
        <MotionEffects />
        <Hero lang={lang} Img={Img} />

        <section
          id="ingredients"
          className="relative isolate overflow-hidden py-12 md:py-20"
        >

          {/* Ambient golden glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(155,27,48,.22),transparent_70%)]"
          />

          <div className="mx-auto max-w-5xl px-4">

            {/* Attention-grabbing headline */}
            <div className="mb-7 text-center">

              <div className="mb-5 flex items-center justify-center gap-3">
                <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#e3b48a]" />
                <span className="text-xl text-gold">✦</span>
                <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#e3b48a]" />
              </div>

              <p className="text-[10px] font-semibold uppercase tracking-[.3em] text-gold">
                {lang === 'ar'
                  ? 'سر جمالك الطبيعي'
                  : 'LE SECRET AURENA'}
              </p>

              <h2 className="mx-auto mt-4 max-w-xl font-display text-4xl leading-[1.15] text-cream md:text-6xl">
                {lang === 'ar'
                  ? 'الطبيعة تعرف سر جمالك'
                  : 'La nature connaît'}
                <span className="mt-1 block italic gold-text">
                  {lang === 'ar'
                    ? ''
                    : 'le secret de votre beauté.'}
                </span>
              </h2>

              <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-cream/70">
                {lang === 'ar'
                  ? 'عشرة مكونات طبيعية مختارة بعناية لروتين جمالك.'
                  : '10 ingrédients naturels, soigneusement sélectionnés pour votre rituel de beauté.'}
              </p>

            </div>

            {/* Main visual */}
            <div className="relative mx-auto max-w-lg">

              <div
                aria-hidden="true"
                className="absolute -inset-3 rounded-[28px] bg-ruby/20 blur-2xl"
              />

              <div className="relative overflow-hidden rounded-[22px] border border-gold/50 bg-wine-dark p-1 shadow-[0_15px_60px_rgba(0,0,0,.4)]">

                <img
                  src="/images/ingredients.webp"
                  alt={lang === 'ar'
                    ? 'الورد والبابونج وإكليل الجبل والخزامى والقرنفل والقهوة والغار واللوز والكتان وبذور القرع'
                    : 'Rose, camomille, romarin, lavande, girofle, café, laurier, amande, lin et courge'}
                  width={1122}
                  height={1402}
                  loading="lazy"
                  decoding="async"
                  className="block h-auto w-full rounded-[18px] object-contain"
                />

              </div>

            </div>

            {/* Emotional hook and conversion button */}
            <div className="mx-auto mt-8 max-w-lg text-center">

              <p className="font-display text-2xl italic leading-snug text-gold md:text-3xl">
                {lang === 'ar'
                  ? 'جمالك يستحق كنوز الطبيعة.'
                  : 'Votre beauté mérite le meilleur de la nature.'}
              </p>

              <a
                href="#vedette"
                className="mx-auto mt-6 flex min-h-[54px] w-full max-w-sm items-center justify-center gap-4 rounded-full bg-gradient-to-r from-[#c28b60] via-[#f2cfaa] to-[#c28b60] px-6 py-4 text-sm font-bold text-wine-dark shadow-[0_6px_30px_rgba(227,180,138,.15)] transition hover:brightness-110 active:scale-[.98]"
              >
                {lang === 'ar'
                  ? 'اكتشفي أسرار العناية بجمالك'
                  : 'Découvrir mon rituel beauté'}

                <span className="text-xl rtl:rotate-180">→</span>
              </a>

              <p className="mt-4 text-[11px] tracking-wide text-cream/50">
                {lang === 'ar'
                  ? 'الدفع عند الاستلام · التوصيل في جميع أنحاء المغرب'
                  : 'Paiement à la livraison · Partout au Maroc'}
              </p>

            </div>

            <div className="mx-auto mt-10 flex max-w-xs items-center justify-center gap-4">
              <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#e3b48a]/40" />
              <span className="text-gold/60">✦</span>
              <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#e3b48a]/40" />
            </div>

          </div>

        </section>


        <Rule />
        <Spotlight lang={lang} onAdd={add} />

        <Rule />
        <Packs lang={lang} onAdd={add} Img={Img} />
        <Rule />

        

                <section id="products" className="aurena-collection">

          <div className="text-center">

            <p className="eyebrow">
              AURENA COSMETICS
            </p>

            <h2 className="sec-title">
              {t.prodT}
            </h2>

            <div className="rule mx-auto mt-3 w-12" />

          </div>

          <Needs value={need} onChange={setNeed} lang={lang} />

          <div className="aurena-collection-track">
  {[0, 1].map((rowIndex) => (
    <div
      key={rowIndex}
      className="aurena-collection-row"
      tabIndex={0}
      role="region"
      aria-label={
        lang === 'ar'
          ? `مجموعة ${rowIndex + 1}`
          : `Collection ${rowIndex + 1}`
      }
    >
      {(PRODUCTS.filter((p) => !need || p.cat?.includes(need)))
        .filter((_, index) => index % 2 === rowIndex)
        .map((p) => (
          

              <article key={p.id} className="aurena-collection-card">

                <div className="aurena-collection-photo">

                  <Img
                    src={p.image}
                    label={p.n[i]}
                    alt={p.n[i]}
                  />

                </div>

                <div className="aurena-collection-info">

                  <h3 className="font-display">
                    {p.n[i]}
                  </h3>

                  <div className="aurena-collection-purchase">

                    <span className="aurena-collection-price">
                      {dh(p.price)}
                    </span>

                    <button
                      type="button"
                      onClick={() => add(p.id)}
                      aria-label={`${t.add} ${p.n[i]}`}
                      className="aurena-collection-add"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M5 7h14l2 14H3L5 7zM9 9V5a3 3 0 0 1 6 0v4" />
                      </svg>

                      <span>+</span>
                    </button>

                  </div>

                </div>

              
          </article>
        ))}
    </div>
  ))}
</div>

          <div className="aurena-collection-hint">
            <span>←</span>
            {lang === 'ar'
              ? 'اسحبي لاكتشاف المجموعة'
              : 'Glissez pour découvrir la collection'}
            <span>→</span>
          </div>

        </section>

        <Reviews lang={lang} />

        
        <OurStory lang={lang} />
      </main>

                  <footer className="relative mt-6 border-t border-gold/20 bg-[#190609] px-4 pb-28 pt-6 text-center md:pb-6">

        <div className="mx-auto max-w-5xl">

          <a href="#top" className="inline-flex items-center gap-3">

            <img
              src="/images/logo.webp"
              alt="Aurena Cosmetics"
              className="h-12 w-12 rounded-full border border-gold/30 object-cover"
              loading="lazy"
            />

            <div className="text-start">
              <p className="font-display text-xl tracking-[.2em] text-gold">
                AURENA
              </p>
              <p className="text-[8px] uppercase tracking-[.3em] text-gold/60">
                Cosmetics
              </p>
            </div>

          </a>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-cream/70">

            <a href="#top">
              {lang === 'ar' ? 'الرئيسية' : 'Accueil'}
            </a>

            <a href="#products">
              {lang === 'ar' ? 'المنتجات' : 'Produits'}
            </a>

            <a href="#packs">Packs</a>

<a href="#notre-histoire">
  {lang === 'ar' ? 'قصتنا' : 'Notre histoire'}
</a>

            <a href="#quality">
              {lang === 'ar' ? 'الجودة' : 'Qualité'}
            </a>

          </div>

          <div className="mx-auto mt-4 h-px w-full max-w-xs bg-gold/10" />

          <p className="mt-3 text-[10px] text-cream/40">
            © {new Date().getFullYear()} AURENA COSMETICS
          </p>

        </div>

      </footer>
      {!open && (
        <div
          id="sticky-order"
          className="fixed inset-x-0 bottom-0 z-[38] border-t border-gold/20 bg-[#190609]/95 px-4 pt-3 shadow-[0_-8px_40px_rgba(0,0,0,.35)] backdrop-blur-xl md:hidden"
          style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}
        >

          <button
            type="button"
            onClick={() => {
              setErr('')
              setStep('catalog')
              setOpen(true)
            }}
            className="relative flex min-h-[58px] w-full items-center justify-between gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-[#b98558] via-[#f5d2ab] to-[#d9a77b] px-5 py-3 text-[#260910] shadow-lg transition active:scale-[.98]"
          >

            <span className="flex items-center gap-3">

              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#260910]/10">

                <svg
                  viewBox="0 0 24 24"
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 7h14l2 14H3L5 7zM9 9V5a3 3 0 0 1 6 0v4" />
                </svg>

              </span>

              <span className="text-start">

                <span className="block text-base font-bold">
                  {lang === 'ar' ? 'اطلب الآن' : 'Commander maintenant'}
                </span>

                <span className="block text-[10px] font-medium opacity-75">
                  {count > 0
                    ? `${count} · ${dh(total)}`
                    : (lang === 'ar' ? 'الدفع عند الاستلام' : 'Paiement à la livraison')}
                </span>

              </span>

            </span>

            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#260910] text-xl text-gold">
              <span className="rtl:rotate-180">→</span>
            </span>

          </button>

        </div>
      )}

      <div
        id="floating-socials"
        className="fixed bottom-28 right-4 z-[35] flex flex-col items-center gap-3 md:bottom-8 md:right-6"
      >

        {/* Instagram */}
        <a
          href={CONFIG.instagram}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Instagram"
          className="fixed bottom-28 left-4 z-[35] md:bottom-8 md:left-6 flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-gradient-to-tr from-[#feda75] via-[#d62976] to-[#4f5bd5] text-white shadow-xl transition duration-300 hover:scale-110 active:scale-95 md:h-14 md:w-14"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none" />
          </svg>
        </a>

        {/* WhatsApp */}
        <a
          href={`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(lang === 'ar' ? 'السلام عليكم، أريد الاستفسار عن منتجات أورينا' : 'Bonjour Aurena, je souhaite avoir plus d’informations sur vos produits.')}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp"
          className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-[#25D366] text-white shadow-[0_4px_25px_rgba(37,211,102,.3)] transition duration-300 hover:scale-110 active:scale-95 md:h-14 md:w-14"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-7 w-7"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.52-.074-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479s1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.262.489 1.693.625.712.226 1.36.194 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347zM12.04 21.785h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.981.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.889-9.884a9.82 9.82 0 016.988 2.898 9.825 9.825 0 012.893 6.994c-.002 5.45-4.437 9.885-9.886 9.885zm8.413-18.297A11.815 11.815 0 0012.04 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.88 11.88 0 005.676 1.448h.005c6.554 0 11.889-5.335 11.892-11.893a11.82 11.82 0 00-3.482-8.413z" />
          </svg>
        </a>

      </div>

      {toast && <div role="status" className="fixed bottom-28 left-1/2 z-[60] md:bottom-6 -translate-x-1/2 rounded-full bg-gold px-5 py-2 text-sm font-semibold text-wine-dark">{t.added}</div>}

      {open && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/60" onClick={close} />
          <aside ref={drawerRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label={t.cart} className="flex h-full w-full max-w-md flex-col overflow-y-auto bg-[#240812] p-5 outline-none">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-3xl gold-text">{step === "catalog" ? t.checkout : t.cart}</h2>
              <button onClick={close} className="text-2xl text-gold" aria-label={t.close}>×</button>
            </div>

                        {step === 'catalog' && (
              <div>

                <div className="mb-6 text-center">

                  <p className="text-[10px] uppercase tracking-[.3em] text-gold">
                    AURENA COSMETICS
                  </p>

                  <h3 className="mt-3 font-display text-3xl text-cream">
                    {lang === 'ar' ? 'اختاري منتجاتك' : 'Composez votre commande'}
                  </h3>

                  <p className="mt-2 text-sm text-cream/60">
                    {lang === 'ar'
                      ? 'اختاري المنتجات والكمية'
                      : 'Sélectionnez vos produits et les quantités.'}
                  </p>

                </div>

                {[{ title: t.packs, items: PACKS }, { title: t.products, items: PRODUCTS }].map((group) => (

                  <div key={group.title} className="mb-7">

                    <div className="mb-4 flex items-center gap-3">

                      <h4 className="font-display text-xl text-gold">
                        {group.title}
                      </h4>

                      <div className="h-px flex-1 bg-gold/20" />

                    </div>

                    <div className="space-y-3">

                      {group.items.map((p) => {

                        const q = cart[p.id] || 0

                        return (

                          <article
                            key={p.id}
                            className={`flex items-center gap-3 rounded-2xl border p-2.5 transition ${
                              q > 0
                                ? 'border-gold/70 bg-gold/[.08]'
                                : 'border-gold/15 bg-white/[.025]'
                            }`}
                          >

                            <div className="h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-wine-dark">

                              <Img
                                src={p.image}
                                tf={p.tf}
                                label={p.n[i]}
                                alt={p.n[i]}
                              />

                            </div>

                            <div className="min-w-0 flex-1">

                              <h5 className="text-sm font-medium leading-snug text-cream">
                                {p.n[i]}
                              </h5>

                              {p.size && (
                                <p className="mt-1 text-[10px] text-cream/50">
                                  {p.size}
                                </p>
                              )}

                              <p className="mt-2 font-semibold text-gold">
                                {dh(p.price)}
                              </p>

                            </div>

                            {q === 0 ? (

                              <button
                                type="button"
                                onClick={() => inc(p.id)}
                                aria-label={`${t.add} ${p.n[i]}`}
                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold text-xl font-bold text-wine-dark"
                              >
                                +
                              </button>

                            ) : (

                              <div className="flex shrink-0 flex-col items-center gap-1.5">

                                <button
                                  type="button"
                                  aria-label={`+ ${p.n[i]}`}
                                  onClick={() => inc(p.id)}
                                  className="flex h-9 w-9 items-center justify-center rounded-full bg-gold text-lg font-bold text-wine-dark"
                                >
                                  +
                                </button>

                                <span className="text-sm font-bold text-gold">
                                  {q}
                                </span>

                                <button
                                  type="button"
                                  aria-label={`- ${p.n[i]}`}
                                  onClick={() => dec(p.id)}
                                  className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/30 text-lg text-gold"
                                >
                                  −
                                </button>

                              </div>

                            )}

                          </article>

                        )
                      })}

                    </div>

                  </div>

                ))}

                <div className="sticky bottom-0 z-10 -mx-5 border-t border-gold/25 bg-[#240812] px-5 pb-4 pt-2 shadow-[0_-8px_30px_rgba(0,0,0,.3)]">

                  {totals}

                  <button
                    type="button"
                    disabled={count === 0}
                    onClick={() => {
                      setErr('')
                      setStep('form')
                      if (drawerRef.current) drawerRef.current.scrollTop = 0
                    }}
                    className="mt-4 flex min-h-[52px] w-full items-center justify-center gap-3 rounded-xl bg-gold px-4 py-3 text-sm font-bold text-wine-dark disabled:cursor-not-allowed disabled:opacity-40"
                  >

                    {lang === 'ar' ? 'متابعة الطلب' : 'Continuer ma commande'}

                    <span className="rtl:rotate-180">→</span>

                  </button>

                </div>

              </div>
            )}

            {step === 'cart' && (!lines.length ? <p className="py-16 text-center text-cream/75">{t.empty}</p> : (
              <>
                <ul className="divide-y divide-gold/15">
                  {lines.map(({ x, q }) => (
                    <li key={x.id} className="flex items-center gap-3 py-3">
                      <div className="h-16 w-14 shrink-0 overflow-hidden rounded"><Img src={x.image} tf={x.tf} label="A" alt={x.n[i]} /></div>
                      <div className="flex-1 text-sm"><p>{x.n[i]}</p><p className="text-gold">{dh(x.price * q)}</p></div>
                      <div className="flex items-center gap-2"><button className="qty" aria-label={`- ${x.n[i]}`} onClick={() => dec(x.id)}>−</button><span>{q}</span><button className="qty" aria-label={`+ ${x.n[i]}`} onClick={() => inc(x.id)}>+</button></div>
                    </li>
                  ))}
                </ul>
                {totals}
                <button className="btn mt-4 w-full" onClick={() => {
    trackMeta('InitiateCheckout', {
      currency: 'MAD',
      value: lines.reduce((sum, l) => sum + Number(l.x.price) * l.q, 0),
      content_ids: lines.map(l => String(l.x.id)),
      num_items: lines.reduce((sum, l) => sum + l.q, 0)
    })
    setStep('form')
  }}>{t.checkout}</button>
              </>
            ))}

            {step === 'form' && (
                            <form onSubmit={submit} aria-busy={sending} className="space-y-4">

                <div className="mb-6 text-center">

                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 bg-gold/10 text-2xl text-gold">
                    ✓
                  </div>

                  <h3 className="mt-4 font-display text-3xl text-gold">
                    {lang === 'ar' ? 'معلومات التوصيل' : 'Vos coordonnées'}
                  </h3>

                  <p className="mt-2 text-sm text-cream/60">
                    {lang === 'ar'
                      ? 'املئي المعلومات لتأكيد طلبك عبر واتساب.'
                      : 'Renseignez vos informations pour commander via WhatsApp.'}
                  </p>

                </div>

                {[['name', t.fName, 'text'], ['phone', t.fPhone, 'tel'], ['city', t.fCity, 'text'], ['address', t.fAddr, 'text']].map(([k, label, type]) => (
                  <label key={k} className="block text-sm">{label}
                    <input type={type} required maxLength={200} autoComplete={{ name: 'name', phone: 'tel', city: 'address-level2', address: 'street-address' }[k]} value={f[k]} dir={k === 'phone' ? 'ltr' : undefined} onChange={(e) => setF({ ...f, [k]: e.target.value })} className="mt-1 w-full rounded-lg border border-gold/30 bg-black/30 px-3 py-2.5 outline-none focus:border-gold" />
                  </label>
                ))}
                {totals}
                <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={f.website || ''} onChange={(e) => setF({ ...f, website: e.target.value })} />{err && <p role="alert" className="text-sm text-red-300">{err}</p>}
                                <button
                  type="submit"
                  disabled={count === 0}
                  className="flex min-h-[54px] w-full items-center justify-center gap-3 rounded-xl bg-[#25D366] px-4 py-4 text-sm font-bold text-[#063b20] transition hover:brightness-110 disabled:opacity-40"
                >

                  <svg
                    viewBox="0 0 24 24"
                    className="h-6 w-6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M20 11.5a8 8 0 0 1-11.7 7.1L4 20l1.4-4.3A8 8 0 1 1 20 11.5z" />
                    <path d="M9 8c0 4 3 7 7 7l1-2-3-1-1 1-2-2 1-1-1-3z" />
                  </svg>

                  {lang === 'ar'
                    ? 'إرسال الطلب عبر واتساب'
                    : 'Commander sur WhatsApp'}

                </button>

                <p className="text-center text-xs leading-relaxed text-cream/50">
                  {lang === 'ar'
                    ? 'أرسل الرسالة على واتساب لتأكيد طلبك. الدفع عند الاستلام.'
                    : 'Envoyez le message sur WhatsApp pour confirmer votre commande. Paiement à la livraison.'}
                </p>
                                <button
                  type="button"
                  onClick={() => {
                    setStep('catalog')
                    if (drawerRef.current) drawerRef.current.scrollTop = 0
                  }}
                  className="w-full py-3 text-sm text-gold"
                >
                  {lang === 'ar' ? 'تعديل المنتجات' : 'Modifier ma sélection'}
                </button>
              </form>
            )}

            {step === 'done' && (
              <div className="py-16 text-center">
                <p className="mb-6 text-lg">{t.done}</p>
                <button className="btn" onClick={close}>{t.close}</button>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  )
}