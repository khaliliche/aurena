import { adminToken, login, logout, sameOrigin, rest, eq, remote, json, errorResponse, Problem, idOk, imageOk } from '../../../lib/aurena-server'
export const runtime='nodejs'
const statuses=['pending','confirmed','shipped','delivered','cancelled']
const text=(x,n)=>typeof x==='string'?x.trim().slice(0,n):''
const cats=['cheveux','visage','corps','bain','pieds']
async function snapshot(token){
 const [orders,products,packs,packItems]=await Promise.all([
 rest('orders','select=*,order_items(*)&order=created_at.desc&limit=500',{token}),
 rest('products','select=*&order=sort_order.asc,id.asc',{token}),
 rest('packs','select=*&order=sort_order.asc,id.asc',{token}),
 rest('pack_items','select=*&order=sort_order.asc,product_id.asc',{token})]);return {orders,products,packs,packItems}}
export async function GET(){try{const token=await adminToken();return json(await snapshot(token))}catch(e){return errorResponse(e)}}
export async function POST(req){try{
 sameOrigin(req);
 if(req.headers.get('content-type')?.startsWith('multipart/form-data')){
  const token=await adminToken();if(Number(req.headers.get('content-length')||0)>5*1024*1024)throw new Problem('Image trop grande.',413);
  const f=(await req.formData()).get('image');const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[f?.type];if(!ext||!f.size||f.size>4*1024*1024)throw new Problem('Image JPG, PNG ou WebP (4 Mo maximum).');
  const bytes=await f.arrayBuffer();const b=new Uint8Array(bytes);const valid=ext==='jpg'?b[0]===255&&b[1]===216&&b[2]===255:ext==='png'?b[0]===137&&b[1]===80&&b[2]===78&&b[3]===71:b[0]===82&&b[1]===73&&b[2]===70&&b[3]===70&&b[8]===87&&b[9]===69&&b[10]===66&&b[11]===80;if(!valid)throw new Problem('Format image invalide.');
  const key=crypto.randomUUID()+'.'+ext;await remote('/storage/v1/object/product-images/'+key,{token,method:'POST',headers:{'Content-Type':f.type},body:bytes});return json({ok:true,image:'/api/catalog/image?key='+key+'&v=1'})
 }
 if(Number(req.headers.get('content-length')||0)>65536)throw new Problem('Requête trop grande.',413);
 const d=await req.json();if(d.action==='login'){await login(text(d.email,254),String(d.password||'').slice(0,512));return json({ok:true})}if(d.action==='logout'){await logout();return json({ok:true})}
 const token=await adminToken();
 if(d.action==='status'){if(!statuses.includes(d.status)||!/^[a-f0-9-]{36}$/i.test(d.id||''))throw new Problem('Statut invalide.');await rest('orders','id='+eq(d.id),{token,method:'PATCH',body:{status:d.status}});return json({ok:true})}
 const type=d.type;if(!['products','packs'].includes(type)||!idOk(d.id))throw new Problem('Identifiant invalide.');
 if(d.action==='active'){if(typeof d.active!=='boolean')throw new Problem('Statut invalide.');if(type==='packs'&&d.active){const items=await rest('pack_items','pack_id='+eq(d.id)+'&select=product_id,products(active)',{token});if(!items.length||items.some(x=>!x.products?.active))throw new Problem('Le pack doit contenir uniquement des produits actifs.')}await rest(type,'id='+eq(d.id),{token,method:'PATCH',body:{active:d.active}});return json({ok:true})}
 if(d.action==='delete'){await rest(type,'id='+eq(d.id),{token,method:'DELETE'});return json({ok:true})}
 if(d.action!=='save')throw new Problem('Action inconnue.');
 const r=d.row||{};const price=Number(r.price);const sort=Number(r.sort_order||0);if(!text(r.name_fr,150)||!text(r.name_ar,150)||!Number.isSafeInteger(price)||price<1||price>100000||!Number.isInteger(sort)||Math.abs(sort)>100000||!imageOk(r.image))throw new Problem('Vérifiez les noms, le prix et la photo.');
 const row={id:d.id,name_fr:text(r.name_fr,150),name_ar:text(r.name_ar,150),price,image:r.image,sort_order:sort,active:!!r.active};
 const existing=await rest(type,'id='+eq(d.id)+'&select=id',{token});if(d.isNew&&existing.length)throw new Problem('Cet identifiant existe déjà.');if(!d.isNew&&!existing.length)throw new Problem('Article introuvable.',404);
 const write=async(data)=>{if(d.isNew)return rest(type,'',{token,method:'POST',body:data});const {id,...fields}=data;return rest(type,'id='+eq(id),{token,method:'PATCH',body:fields})};
 if(type==='products'){await write({...row,size:text(r.size,50)||null,categories:Array.isArray(r.categories)?r.categories.filter(x=>cats.includes(x)):[],tags:Array.isArray(r.tags)?r.tags.filter(x=>Array.isArray(x)&&x.length===2&&x.every(y=>typeof y==='string')):[]});return json({ok:true})}
 const items=Array.isArray(d.items)?d.items:[];if(!items.length||items.length>30||items.some(x=>!idOk(x.product_id)||!Number.isInteger(x.quantity)||x.quantity<1||x.quantity>20)||new Set(items.map(x=>x.product_id)).size!==items.length)throw new Problem('Choisissez les produits du pack.');
 const all=await rest('products','select=id,active',{token});if(items.some(x=>!all.some(p=>p.id===x.product_id&&(!row.active||p.active))))throw new Problem('Produit indisponible dans le pack.');
 // Keep the pack hidden during multi-request edits; on failure it remains hidden.
 await write({...row,best:!!r.best,active:false});
 try{await rest('pack_items','on_conflict=pack_id,product_id',{token,method:'POST',headers:{Prefer:'resolution=merge-duplicates'},body:items.map((x,i)=>({pack_id:d.id,product_id:x.product_id,quantity:x.quantity,sort_order:i}))});const old=await rest('pack_items','pack_id='+eq(d.id)+'&select=product_id',{token});for(const x of old)if(!items.some(y=>y.product_id===x.product_id))await rest('pack_items','pack_id='+eq(d.id)+'&product_id='+eq(x.product_id),{token,method:'DELETE'});if(row.active)await rest('packs','id='+eq(d.id),{token,method:'PATCH',body:{active:true}})}catch{throw new Problem('Pack enregistré mais masqué : vérifiez son contenu puis réessayez.',502)}return json({ok:true})
 }catch(e){return errorResponse(e)}}
