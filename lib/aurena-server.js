import 'server-only'
import { cookies } from 'next/headers'
const cookie = 'aurena_admin_session'
export class Problem extends Error { constructor(message,status=400){super(message);this.status=status} }
export function settings(){const url=process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/,'');const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY; if(!url||!key) throw new Problem('Configuration Supabase manquante.',503);return {url,key}}
export async function remote(path,{token,secret=false,body,headers={},...opts}={}){
 const {url,key}=settings();const api=secret?process.env.SUPABASE_SECRET_KEY:key;if(!api)throw new Problem('Clé serveur manquante.',503)
 const h=new Headers(headers);h.set('apikey',api);if(token)h.set('Authorization',`Bearer ${token}`);else if(secret&&api.startsWith('eyJ'))h.set('Authorization',`Bearer ${api}`)
 if(body!==undefined&&!h.has('Content-Type'))h.set('Content-Type','application/json')
 const res=await fetch(url+path,{...opts,headers:h,body:body===undefined?undefined:typeof body==='string'||body instanceof ArrayBuffer?body:JSON.stringify(body),cache:'no-store'});
 const data=await res.json().catch(()=>null);if(!res.ok){console.error('Aurena Supabase:',res.status,data?.code||data?.error_code||'request_failed');throw new Problem(res.status===401?'Session expirée ou identifiants incorrects.':res.status===403?'Accès refusé.':'Opération Supabase refusée.',res.status===401?401:res.status===403?403:502)}return data
}
export function sameOrigin(req){const origin=req.headers.get('origin');const host=req.headers.get('host');let ok=false;try{ok=!!origin&&!!host&&new URL(origin).host===host&&['https:','http:'].includes(new URL(origin).protocol)}catch{}if(!ok)throw new Problem('Origine non autorisée.',403)}
export async function adminToken(){const token=(await cookies()).get(cookie)?.value;if(!token)throw new Problem('Connexion requise.',401);const allowed=await remote('/rest/v1/rpc/is_admin',{token,method:'POST',body:{}});if(allowed!==true)throw new Problem('Accès refusé.',403);return token}
export async function login(email,password){const data=await remote('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password}});if(!data?.access_token||await remote('/rest/v1/rpc/is_admin',{token:data.access_token,method:'POST',body:{}})!==true)throw new Problem('Accès refusé.',403);(await cookies()).set(cookie,data.access_token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/',maxAge:Math.min(data.expires_in||3600,3600)});}
export async function logout(){(await cookies()).delete(cookie)}
export function errorResponse(e){if(!(e instanceof Problem))console.error('Aurena:',e?.name||'error');return Response.json({ok:false,error:e instanceof Problem?e.message:'Une erreur est survenue.'},{status:e instanceof Problem?e.status:500,headers:{'Cache-Control':'no-store'}})}
export function json(data,status=200){return Response.json(data,{status,headers:{'Cache-Control':'no-store'}})}
export const rest=(table,query='',opts={})=>remote('/rest/v1/'+table+(query?'?'+query:''),opts)
export const eq=(value)=>'eq.'+encodeURIComponent(value)
export const idOk=(s)=>typeof s==='string'&&/^[a-z0-9][a-z0-9-]{0,79}$/.test(s)
export function imageOk(s){return typeof s==='string'&&(/^\/images\/[a-zA-Z0-9_./-]+$/.test(s)&&!s.includes('..')||/^\/api\/catalog\/image\?key=[a-f0-9-]+\.(png|jpg|webp)&v=1$/.test(s))}
