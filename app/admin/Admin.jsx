'use client'
import {useEffect,useState} from 'react'
import './admin.css'
const status={pending:'En attente',confirmed:'Confirmée',shipped:'Expédiée',delivered:'Livrée',cancelled:'Annulée'}
const cats=['cheveux','visage','corps','bain','pieds']
const money=n=>new Intl.NumberFormat('fr-MA',{maximumFractionDigits:0}).format(n||0)+' DH'
const date=s=>new Date(s).toLocaleString('fr-MA',{timeZone:'Africa/Casablanca',dateStyle:'medium',timeStyle:'short'})
const day=s=>new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Casablanca',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(s))
const empty={orders:[],products:[],packs:[],packItems:[]}
async function api(body){const form=body instanceof FormData;const res=await fetch('/api/admin',{method:body?'POST':'GET',headers:body&&!form?{'Content-Type':'application/json'}:undefined,body:body?(form?body:JSON.stringify(body)):undefined,cache:'no-store'});const d=await res.json();if(!res.ok){const e=new Error(d.error||'Erreur réseau');e.status=res.status;throw e}return d}
function Field({label,children}){return <label className="au-field"><span>{label}</span>{children}</label>}
function Photo({src}){return src?<img className="au-photo" src={src} alt="" loading="lazy"/>:<span className="au-photo au-placeholder">✧</span>}
function Editor({edit,products,packItems,onClose,onSave,busy,saveError}){const {type,row,isNew}=edit;const [r,setR]=useState(row);const [items,setItems]=useState(()=>packItems.filter(x=>x.pack_id===row.id).map(x=>({product_id:x.product_id,quantity:x.quantity})));const [upload,setUpload]=useState(false);const [error,setError]=useState('');const change=(k,v)=>setR(x=>({...x,[k]:v}));async function image(e){const f=e.target.files?.[0];if(!f)return;setUpload(true);setError('');try{const fd=new FormData();fd.set('image',f);const d=await api(fd);change('image',d.image)}catch(e){setError(e.message)}finally{setUpload(false)}}return <div className="au-overlay" onClick={e=>{if(e.target===e.currentTarget&&!busy&&!upload)onClose()}}><section role="dialog" aria-modal="true" aria-label="Modifier le catalogue" className="au-modal"><div className="au-row"><h2>{isNew?'Nouvel article':'Modifier '+row.name_fr}</h2><button className="au-quiet" onClick={onClose} disabled={busy||upload}>Fermer ×</button></div><form onSubmit={e=>{e.preventDefault();onSave({action:'save',type,id:r.id,row:r,items,isNew})}}><div className="au-edit-photo"><Photo src={r.image}/><Field label="Photographie"><input type="file" accept="image/jpeg,image/png,image/webp" onChange={image} disabled={upload||busy}/><small>{upload?'Envoi en cours…':'JPG, PNG ou WebP · 4 Mo max.'}</small></Field></div>{(error||saveError)&&<p role="alert" className="au-error">{error||saveError}</p>}<div className="au-fields"><Field label="Identifiant"><input required pattern="[a-z0-9][a-z0-9-]{0,79}" value={r.id} disabled={!isNew} onChange={e=>change('id',e.target.value)} placeholder="nouveau-soin"/></Field><Field label="Nom français"><input required value={r.name_fr} onChange={e=>change('name_fr',e.target.value)}/></Field><Field label="Nom arabe"><input required dir="rtl" value={r.name_ar} onChange={e=>change('name_ar',e.target.value)}/></Field><Field label="Prix (DH)"><input required type="number" min="1" max="100000" value={r.price} onChange={e=>change('price',e.target.value)}/></Field><Field label="Ordre d’affichage"><input type="number" value={r.sort_order||0} onChange={e=>change('sort_order',e.target.value)}/></Field>{type==='products'&&<Field label="Contenance"><input value={r.size||''} onChange={e=>change('size',e.target.value)}/></Field>}</div>{type==='products'?<fieldset><legend>Catégories</legend><div className="au-checks">{cats.map(c=><label key={c}><input type="checkbox" checked={(r.categories||[]).includes(c)} onChange={e=>change('categories',e.target.checked?[...(r.categories||[]),c]:(r.categories||[]).filter(x=>x!==c))}/>{c}</label>)}</div></fieldset>:<fieldset><legend>Produits inclus</legend>{products.map(p=>{const item=items.find(x=>x.product_id===p.id);return <div className="au-pack-line" key={p.id}><label><input type="checkbox" checked={!!item} onChange={e=>setItems(old=>e.target.checked?[...old,{product_id:p.id,quantity:1}]:old.filter(x=>x.product_id!==p.id))}/>{p.name_fr}{!p.active?' (masqué)':''}</label>{item&&<input aria-label={'Quantité '+p.name_fr} type="number" min="1" max="20" value={item.quantity} onChange={e=>setItems(old=>old.map(x=>x.product_id===p.id?{...x,quantity:Number(e.target.value)}:x))}/>}</div>})}<label className="au-check"><input type="checkbox" checked={!!r.best} onChange={e=>change('best',e.target.checked)}/>Pack vedette</label></fieldset>}<label className="au-check"><input type="checkbox" checked={!!r.active} onChange={e=>change('active',e.target.checked)}/>Visible sur la boutique</label><button className="au-primary" disabled={busy||upload||!r.image}>{busy?'Enregistrement…':'Enregistrer'}</button></form></section></div>}
export default function Admin(){const [session,setSession]=useState('loading');const [data,setData]=useState(empty);const [tab,setTab]=useState('dashboard');const [email,setEmail]=useState('');const [password,setPassword]=useState(''); const [showPassword,setShowPassword]=useState(false);const [error,setError]=useState('');const [notice,setNotice]=useState('');const [busy,setBusy]=useState(false);const [search,setSearch]=useState('');const [filter,setFilter]=useState('all');const [selected,setSelected]=useState(null);const [edit,setEdit]=useState(null);const [kind,setKind]=useState('products');
 async function load(){try{const d=await api();setData(d);setSession('yes')}catch(e){if(e.status===401||e.status===403){setSession('no');setData(empty)}else{setSession(s=>s==='loading'?'error':s);setError(e.message)}throw e}}
 useEffect(()=>{load().catch(()=>{});},[]);
 async function signin(e){e.preventDefault();setBusy(true);setError('');try{await api({action:'login',email,password});setPassword('');setShowPassword(false);await load()}catch(e){setError(e.message)}finally{setBusy(false)}}
 async function action(body,close=false){if(busy)return;setBusy(true);setError('');setNotice('');try{await api(body);if(close)setEdit(null);await load();setNotice('Modification enregistrée.')}catch(e){setError(e.message);if(e.status===401||e.status===403){setSession('no');setData(empty);setEdit(null);setSelected(null)}}finally{setBusy(false)}}
 async function signout(){setBusy(true);try{await api({action:'logout'});setSession('no');setData(empty);setEdit(null);setSelected(null);setError('');setNotice('')}catch(e){setError(e.message)}finally{setBusy(false)}}
 if(session!=='yes')return <main className="au-admin au-login"><div className="au-login-card"><img src="/images/logo.webp" alt="AURENA"/><span className="au-kicker">AURENA COSMETICS · ESPACE PRIVÉ</span><h1>{session==='loading'?'Bienvenue…':'Votre espace beauté'}</h1>{session==='loading'?<p>Chargement sécurisé…</p>:<form onSubmit={signin}><p>Connectez-vous pour gérer votre boutique.</p><Field label="Adresse e-mail"><input type="email" required autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)}/></Field><div className="au-field">
  <label htmlFor="aurena-password">Mot de passe</label>

  <div className="au-password-wrap">

    <input
      id="aurena-password"
      type={showPassword ? 'text' : 'password'}
      required
      autoComplete="current-password"
      value={password}
      onChange={e=>setPassword(e.target.value)}
    />

    <button
      type="button"
      className="au-password-toggle"
      onClick={()=>setShowPassword(v=>!v)}
      aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
      aria-controls="aurena-password"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {showPassword ? (
          <>
            <path d="M3 3l18 18"/>
            <path d="M10.6 10.7a2 2 0 002.7 2.7"/>
            <path d="M9.9 5.2A10.8 10.8 0 0112 5c7 0 11 7 11 7a16 16 0 01-3.1 3.8"/>
            <path d="M6.2 6.2C2.9 8.4 1 12 1 12s4 7 11 7a10.7 10.7 0 005.8-1.8"/>
          </>
        ) : (
          <>
            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z"/>
            <circle cx="12" cy="12" r="3"/>
          </>
        )}
      </svg>
    </button>

  </div>
</div>{error&&<p className="au-error" role="alert">{error}</p>}<button className="au-primary" disabled={busy}>{busy?'Connexion…':'Se connecter'}</button><a href="/">← Retour à la boutique</a></form>}</div></main>
 const orders=data.orders;const order=orders.find(x=>x.id===selected);const today=day(Date.now());const nav=[['dashboard','✧','Tableau de bord'],['orders','▤','Commandes'],['catalog','◇','Produits & packs']];const list=orders.filter(o=>(filter==='all'||o.status===filter)&&[o.customer_name,o.phone,o.city,'AUR-'+o.order_number].join(' ').toLowerCase().includes(search.toLowerCase()));const records=data[kind].filter(x=>[x.name_fr,x.id].join(' ').toLowerCase().includes(search.toLowerCase()));function go(t){setTab(t);setSearch('');setSelected(null);setNotice('');setError('')}
 const orderTable=rows=><div className="au-table-wrap"><table><thead><tr><th>Commande</th><th>Cliente / client</th><th>Montant</th><th>Statut</th><th></th></tr></thead><tbody>{rows.map(o=><tr key={o.id}><td><strong>AUR-{o.order_number}</strong><small>{date(o.created_at)}</small></td><td>{o.customer_name}<small>{o.city}</small></td><td>{money(o.total)}</td><td><span className={'au-status '+o.status}>{status[o.status]}</span></td><td><button className="au-quiet" onClick={()=>{setSelected(o.id);setTab('orders')}}>Voir →</button></td></tr>)}</tbody></table>{!rows.length&&<p className="au-empty">Aucune commande pour le moment.</p>}</div>
 return <main className="au-admin"><aside className="au-sidebar"><div className="au-brand"><img src="/images/logo.webp" alt=""/><div><strong>AURENA</strong><small>ESPACE ADMINISTRATION</small></div></div><nav>{nav.map(([id,ic,label])=><button key={id} className={tab===id?'active':''} onClick={()=>go(id)}><span aria-hidden="true">{ic}</span>{label}</button>)}</nav><div className="au-side-bottom"><a href="/" target="_blank" rel="noreferrer">Voir la boutique ↗</a><button onClick={signout} disabled={busy}>Déconnexion</button></div></aside><div className="au-main"><header className="au-top"><div><span className="au-kicker">AURENA / ADMINISTRATION</span><h1>{nav.find(x=>x[0]===tab)[2]}</h1><p>{tab==='dashboard'?'Une belle journée pour faire grandir votre boutique.':tab==='orders'?'Suivez vos ventes et vos livraisons.':'Prenez soin de votre collection.'}</p></div><button className="au-quiet" disabled={busy} onClick={()=>load().catch(()=>{})}>↻ Actualiser</button></header>{error&&<p role="alert" className="au-error">{error}</p>}{notice&&<p role="status" className="au-notice">{notice}</p>}
 {tab==='dashboard'&&<><div className="au-stats">{[['Aujourd’hui',orders.filter(x=>day(x.created_at)===today).length],['Commandes',orders.length],['En attente',orders.filter(x=>x.status==='pending').length],['CA livré',money(orders.filter(x=>x.status==='delivered').reduce((s,x)=>s+x.total,0))]].map(([a,b])=><div className="au-panel au-stat" key={a}><span>{a}</span><strong>{b}</strong></div>)}</div><section className="au-panel"><div className="au-row"><h2>Dernières commandes</h2><button className="au-quiet" onClick={()=>go('orders')}>Tout voir →</button></div>{orderTable(orders.slice(0,8))}{orders.length===500&&<small>Statistiques limitées aux 500 dernières commandes.</small>}</section></>}
 {tab==='orders'&&<section className="au-panel"><div className="au-tools"><input placeholder="Rechercher un nom, téléphone, ville…" value={search} onChange={e=>setSearch(e.target.value)}/><select aria-label="Filtrer par statut" value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">Tous les statuts</option>{Object.entries(status).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></div>{orderTable(list)}</section>}
 {tab==='catalog'&&<section className="au-panel"><div className="au-tools"><div className="au-tabs">{[['products','Produits'],['packs','Packs']].map(([k,v])=><button key={k} className={kind===k?'active':''} onClick={()=>{setKind(k);setSearch('')}}>{v}</button>)}</div><input placeholder="Rechercher…" value={search} onChange={e=>setSearch(e.target.value)}/><button className="au-primary" onClick={()=>setEdit({type:kind,isNew:true,row:{id:'',name_fr:'',name_ar:'',price:'',image:'',active:true,sort_order:0,categories:[],tags:[]}})}>+ Ajouter</button></div><div className="au-products">{records.map(p=><article className="au-product" key={p.id}><Photo src={p.image}/><div><h3>{p.name_fr}</h3><small>{p.name_ar}</small><strong>{money(p.price)}</strong><span className={'au-status '+(p.active?'delivered':'cancelled')}>{p.active?'Visible':'Masqué'}</span></div><div className="au-product-actions"><button className="au-primary" onClick={()=>setEdit({type:kind,row:p,isNew:false})}>Modifier</button><button className="au-quiet" disabled={busy} onClick={()=>action({action:'active',type:kind,id:p.id,active:!p.active})}>{p.active?'Masquer':'Activer'}</button><button className="au-quiet" disabled={busy} onClick={()=>{if(window.confirm('Supprimer définitivement cet article ? Préférez Masquer s’il est dans un pack.'))action({action:'delete',type:kind,id:p.id})}}>Supprimer</button></div></article>)}</div>{!records.length&&<p className="au-empty">Aucun article.</p>}</section>}
 </div>{order&&<div className="au-overlay" onClick={e=>{if(e.target===e.currentTarget)setSelected(null)}}><section className="au-modal" role="dialog" aria-modal="true" aria-label="Détail commande"><div className="au-row"><h2>AUR-{order.order_number}</h2><button className="au-quiet" onClick={()=>setSelected(null)}>Fermer ×</button></div><p>{date(order.created_at)}</p><div className="au-detail"><strong>{order.customer_name}</strong><p>{order.phone}</p><p>{order.city} · {order.address}</p>{order.note&&<p>{order.note}</p>}</div><h3>Articles</h3>{order.order_items.map(x=><div key={x.id} className="au-order-line"><Photo src={x.image}/><span>{x.name_fr}<small>{x.quantity} × {money(x.unit_price)}</small></span><strong>{money(x.line_total)}</strong></div>)}<div className="au-row"><span>Livraison</span><span>{money(order.shipping_fee)}</span></div><div className="au-row au-total"><strong>Total</strong><strong>{money(order.total)}</strong></div><Field label="Statut"><select disabled={busy} value={order.status} onChange={e=>action({action:'status',id:order.id,status:e.target.value})}>{Object.entries(status).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></Field><a className="au-primary" target="_blank" rel="noreferrer" href={'https://wa.me/'+order.phone.replace(/\D/g,'').replace(/^00212/,'212').replace(/^0/,'212')}>Contacter sur WhatsApp ↗</a></section></div>}{edit&&<Editor key={edit.type+edit.row.id} edit={edit} products={data.products} packItems={data.packItems} onClose={()=>setEdit(null)} onSave={d=>action(d,true)} busy={busy} saveError={error}/>}</main>
}
