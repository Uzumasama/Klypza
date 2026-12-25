import { downloaderPages } from './downloader-pages.mjs';
// Klypza production Worker entrypoint. Deploy through Wrangler to retain static assets and bindings.
const PLATFORM_HOSTS = {
  TikTok: ['tiktok.com'],
  Instagram: ['instagram.com', 'instagr.am'],
  Facebook: ['facebook.com', 'fb.watch', 'fb.com'],
  YouTube: ['youtube.com', 'youtu.be'],
  Pinterest: ['pinterest.com', 'pin.it'],
};

const IMG_EXT = /\.(jpe?g|png|webp|gif|heic|avif)(\?|#|$)/i;
const VID_EXT = /\.(mp4|mov|webm|m4v|mkv)(\?|#|$)/i;
const AUD_EXT = /\.(mp3|m4a|aac|wav|ogg)(\?|#|$)/i;

const enc = new TextEncoder();
// Short-lived, per-isolate metadata reuse. No media bytes are cached.
const publicPreviews = new Map();
const PUBLIC_PREVIEW_TTL = 60_000;
const publicSchemaReady = new WeakMap();
const SESSION_COOKIE = 'klypza_session';
const SESSION_DAYS = 30;
const FREE_START_CREDITS = 10;
const PLAN_LIMITS = {
  free: { daily: 10, batch: 5, price: 0, quality: 'basic', queue: 'standard' },
  trial: { daily: 10, batch: 5, price: 0, quality: 'basic', queue: 'standard' },
  standard: { daily: 60, batch: 15, price: 5.99, quality: 'expanded', queue: 'faster' },
  weekly: { daily: 25, batch: 5, price: 1, quality: 'basic', queue: 'standard' },
  premium: { daily: 100, batch: 25, price: 9.99, quality: 'expanded', queue: 'priority' },
};
export function resolvePaddleSubscriptionPlan(subscription,env,fallback=''){
 const items=Array.isArray(subscription?.items)?subscription.items:[];
 const priceIds=items.map(item=>String(item?.price?.id||item?.price_id||'')).filter(Boolean);
 for(const plan of ['weekly','standard','premium']){
  const configured=String(env?.['PADDLE_'+plan.toUpperCase()+'_PRICE_ID']||'');
  if(configured&&priceIds.includes(configured))return plan;
 }
 const safeFallback=String(fallback||'').toLowerCase();
 return ['weekly','standard','premium'].includes(safeFallback)?safeFallback:null;
}
export function isPaddleEventNewer(incoming,stored){
 if(!stored)return true;
 const next=Date.parse(incoming||''),previous=Date.parse(stored||'');
 return Number.isFinite(next)&&Number.isFinite(previous)&&next>=previous;
}
export function paddleSubscriptionRowId(existingId,paddleId){ return String(existingId||paddleId||'')||null; }
export function planLimits(plan){ return PLAN_LIMITS[String(plan||'free').toLowerCase()] || PLAN_LIMITS.free; }
export function selectEligiblePaidSubscription(rows,now=Date.now()){
  const priority={premium:3,standard:2,weekly:1};
  return (Array.isArray(rows)?rows:[]).filter(row=>{
    const status=String(row?.status||'').toLowerCase();
    if(['active','trialing'].includes(status))return true;
    if(status!=='past_due')return false;
    const end=row?.current_period_end?Date.parse(row.current_period_end):0;
    return Number.isFinite(end)&&end>now;
  }).sort((a,b)=>{
    const tier=(priority[String(b?.plan||'').toLowerCase()]||0)-(priority[String(a?.plan||'').toLowerCase()]||0);
    if(tier)return tier;
    const aEnd=Date.parse(a?.current_period_end||'')||0,bEnd=Date.parse(b?.current_period_end||'')||0;
    return bEnd-aEnd;
  })[0]||null;
}
export function dashboardPaidSubscription(access){ return access?.subscription?.provider==='paddle'?access.subscription:null; }
export function resolveAccountAccess(paid,trial,now=Date.now()){
  const paidStatus=String(paid?.status||'').toLowerCase(),paidEnd=paid?.current_period_end?Date.parse(paid.current_period_end):0;
  if(['active','trialing'].includes(paidStatus)||(paidStatus==='past_due'&&paidEnd>now))return {plan:String(paid.plan||'free').toLowerCase(),subscription:paid,trial:null,trialExpired:false,canDownload:true};
  if(trial){
    const end=trial.current_period_end?Date.parse(trial.current_period_end):0,active=String(trial.status||'').toLowerCase()==='trialing'&&end>now;
    return {plan:active?'trial':'free',subscription:trial,trial:{status:active?'active':'expired',startsAt:trial.current_period_start||null,endsAt:trial.current_period_end||null,daysRemaining:active?Math.max(0,Math.ceil((end-now)/86400000)):0},trialExpired:!active,canDownload:active};
  }
  // Klypza has no permanent free-download tier: every account needs an active trial or paid subscription.
  return {plan:'free',subscription:null,trial:{status:'expired',startsAt:null,endsAt:null,daysRemaining:0},trialExpired:true,canDownload:false};
}
async function getAccountAccess(user,env){
  const now=Date.now();
  const paidRows=await env.KLYPZA_DB.prepare("SELECT plan,status,current_period_end,provider,provider_subscription_id,scheduled_change_action,scheduled_change_effective_at,paddle_checked_at,updated_at,created_at,id FROM subscriptions WHERE user_id=? AND provider='paddle' AND status IN ('active','trialing','past_due')").bind(user.id).all();
  const paid=selectEligiblePaidSubscription(paidRows.results||[],now);
  const trial=await env.KLYPZA_DB.prepare("SELECT plan,status,current_period_start,current_period_end,provider FROM subscriptions WHERE user_id=? AND provider='klypza_trial' ORDER BY created_at ASC LIMIT 1").bind(user.id).first();
  return resolveAccountAccess(paid,trial,now);
}
export function retainDailyHistory(todayRows,previousRow){return [...(Array.isArray(todayRows)?todayRows:[]),...(previousRow?[{...previousRow,isPreviousDay:true}]:[])];}
function utcDate(){ return new Date().toISOString().slice(0,10); }
function paddleEnvironment(env){ return String(env.PADDLE_ENV||'production').toLowerCase()==='sandbox'?'sandbox':'production'; }
function paddleApiBase(env){ return paddleEnvironment(env)==='production'?'https://api.paddle.com':'https://sandbox-api.paddle.com'; }
function paddleApiKey(env){ return String(paddleEnvironment(env)==='production'?(env.PADDLE_LIVE_API_KEY||''):(env.PADDLE_API_KEY||'')); }
function paddleClientToken(env){ return String(paddleEnvironment(env)==='production'?(env.PADDLE_LIVE_CLIENT_TOKEN||''):(env.PADDLE_CLIENT_TOKEN||'')); }
function paddleWebhookSecret(env){ return String(paddleEnvironment(env)==='production'?(env.PADDLE_LIVE_WEBHOOK_SECRET||''):(env.PADDLE_WEBHOOK_SECRET||'')); }
function paddleBillingReady(env){ return Boolean(paddleApiKey(env)&&paddleClientToken(env)&&paddleWebhookSecret(env)); }

const INFO_PAGES = {
  about:{title:'About Klypza',description:'About the public Klypza social video downloader.',heading:'About Klypza',intro:'Klypza helps you process one supported public video link at a time, without an account.',sections:[{heading:'Supported content',text:'TikTok videos, Instagram and Facebook Reels, YouTube Shorts, and Pinterest video Pins may work when the source and processing provider make them available.'},{heading:'Independent service',text:'Klypza is not affiliated with the supported platforms. Their terms and the rights of original creators still apply.'}]},
  contact:{title:'Contact Klypza',description:'Contact Klypza about support, privacy or copyright.',heading:'Contact Klypza',intro:'Email klypza.contact@gmail.com for help with public links or service questions.',sections:[{heading:'Helpful details',text:'Include the platform, link type and error message. Do not send passwords, session cookies or payment details.'},{heading:'Copyright and privacy',text:'Use the subject Copyright concern or Privacy request so your message can be routed appropriately.'}]},
  'privacy-policy':{title:'Privacy Policy',description:'How Klypza handles public downloader requests and aggregate statistics.',heading:'Privacy Policy',intro:'The public downloader does not require an account. This page describes data used to run and protect it.',sections:[{heading:'Video requests',text:'A submitted public video URL is sent to SaveAPI to process the request. Klypza does not permanently store video files.'},{heading:'Security and statistics',text:'A short-lived keyed hash of the request IP is used to limit abuse and estimate unique visitors. Daily aggregate counts include processing attempts, successes, failures and platforms. Raw IP addresses are not stored in these tables.'},{heading:'Cloudflare and cookies',text:'Cloudflare handles website delivery and Web Analytics for page views, referrers and performance. Cloudflare may process technical request data under its own policies. The public downloader does not need a sign-in cookie. Historical account records remain retained while the former account system is retired.'},{heading:'Advertising',text:'Klypza loads Monetag advertising scripts on downloader pages. The networks and their partners may process device information, IP address, browsing activity, cookies or similar identifiers for advertising and measurement under their own privacy policies. See https://monetag.com/privacy-policy/ for details. Browser privacy settings can affect advertising and stored provider data.'},{heading:'Privacy requests',text:'Email klypza.contact@gmail.com with Privacy request in the subject. Do not include sensitive credentials.'}]},
  terms:{title:'Terms of Use',description:'Terms for using the public Klypza video downloader responsibly.',heading:'Terms of Use',intro:'Use Klypza only for supported public content that you own or have permission to save.',sections:[{heading:'Your responsibility',text:'Respect copyright, privacy, platform terms and applicable laws. Do not use this service to bypass private content or access controls.'},{heading:'Service limitations',text:'One public video link can be processed per request. Availability and quality depend on the platform and provider. A link may be unavailable, restricted or unsupported.'},{heading:'Abuse protection',text:'Automated or excessive requests may be limited to protect the service. This is an internal security measure, not a user download plan.'},{heading:'Contact',text:'Email klypza.contact@gmail.com with service questions.'}]},
  'how-it-works':{title:'How It Works',description:'How to process a public video link with Klypza.',heading:'How It Works',intro:'Choose a platform, paste one direct public video URL and select Process video.',sections:[{heading:'Processing',text:'Klypza checks the URL and asks its provider for available video information. Unsupported, private and profile links cannot be processed.'},{heading:'Download',text:'Choose a quality for YouTube Shorts when available, then press Download. The download starts after ten seconds. Links expire after a short time.'}]},
  faq:{title:'Frequently Asked Questions',description:'Answers about Klypza public video links, downloads and limitations.',heading:'Frequently Asked Questions',intro:'Quick answers for using the public downloader.',sections:[{heading:'Do I need an account?',text:'No. The public downloader works without registration or a subscription.'},{heading:'Why did my link fail?',text:'The link may point to a profile, private or removed content, an unsupported post type, or a video temporarily unavailable from the provider.'},{heading:'Why are some qualities missing?',text:'Only qualities returned by the provider for that video appear. Processing the same link again will not create unavailable qualities.'},{heading:'Can I save any video?',text:'Only save videos you own or have permission to download. Copyright remains with the creator and platform terms apply.'}]},
  'supported-platforms':{title:'Supported Platforms',description:'Public video URL types supported by Klypza.',heading:'Supported Platforms',intro:'Klypza supports direct public video links from five platforms.',sections:[{heading:'TikTok',text:'Direct video post links and supported short links.'},{heading:'Instagram',text:'Public Reel links.'},{heading:'Facebook',text:'Public Reel links and supported short links.'},{heading:'YouTube',text:'Only direct YouTube Shorts links, such as youtube.com/shorts/VIDEO_ID. Available qualities depend on the provider.'},{heading:'Pinterest',text:'Public video Pin links and supported short links.'}]},
  copyright: {
    title:'Copyright Policy',
    description:'Learn how rights holders can report copyright concerns involving Klypza and what information to include.',
    heading:'Copyright Policy',
    intro:'Klypza respects creators and intellectual-property rights. The service is intended for users to process content they own or are authorized to save.',
    sections:[
      {heading:'Your responsibility',text:'Before processing a video, make sure you own it or have permission to save it. Do not use Klypza to infringe copyright, violate license terms or distribute material unlawfully.'},
      {heading:'Submit a copyright concern',text:'If you believe a URL, feature or material associated with Klypza infringes your rights, email klypza.contact@gmail.com. Include the location of the material, identify the copyrighted work, explain your ownership or authority to act, describe why you believe there is infringement and state the action you are requesting.'},
      {heading:'Good-faith and accurate notices',text:'Please provide accurate information and contact details so the concern can be reviewed. Do not submit passwords, payment card details or unrelated sensitive information. We may request clarification when a report does not contain enough information to assess it.'},
      {heading:'Review',text:'Klypza will review properly submitted concerns and take appropriate action where warranted. Submitting a report does not guarantee a particular outcome or response time.'},
      {heading:'Contact',text:'Copyright concerns should be sent to klypza.contact@gmail.com with “Copyright concern” in the subject line.'}
    ]
  },
  takedown:{title:'Report Content or Takedown',description:'Report copyright or content concerns to Klypza.',heading:'Report Content or Takedown',intro:'Send content or copyright concerns to klypza.contact@gmail.com with Takedown request in the subject.',sections:[{heading:'What to include',text:'Provide the URL involved, the work or right at issue, your relationship to it, a description of the concern and the action requested.'},{heading:'Review',text:'Klypza reviews sufficiently detailed reports and may request more information. Do not send passwords or unrelated personal data.'}]}
};
function infoPageResponse(slug,env){
  const page=INFO_PAGES[slug]; if(!page)return null;
  const base='https://klypza.web.id/'+slug;
  const esc=(v)=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const paragraphs=(page.sections||[]).map(section=>'<section class="content-section"><h2>'+esc(section.heading)+'</h2><p>'+esc(section.text)+'</p></section>').join('');
  const nav=[['Home','/'],['About','/about'],['How it works','/how-it-works'],['FAQ','/faq'],['Platforms','/supported-platforms'],['Contact','/contact'],['Privacy','/privacy-policy'],['Terms','/terms'],['Copyright','/copyright'],['Report content','/takedown']];
  const navHtml=nav.map(([label,path])=>'<a href="'+path+'"'+(path==='/'+slug?' aria-current="page"':'')+'>'+label+'</a>').join('');
  const schema=JSON.stringify({'@context':'https://schema.org','@type':'WebPage','name':page.title+' | Klypza','url':base,'description':page.description,'isPartOf':{'@type':'WebSite','name':'Klypza','url':'https://klypza.web.id/'}});
  const body='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(page.title)+' | Klypza</title><meta name="description" content="'+esc(page.description)+'"><meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="'+base+'"><meta property="og:type" content="website"><meta property="og:site_name" content="Klypza"><meta property="og:url" content="'+base+'"><meta property="og:title" content="'+esc(page.title)+' | Klypza"><meta property="og:description" content="'+esc(page.description)+'"><meta name="twitter:card" content="summary"><meta name="twitter:title" content="'+esc(page.title)+' | Klypza"><meta name="twitter:description" content="'+esc(page.description)+'"><meta name="theme-color" content="#111936"><link rel="icon" href="/klypza-mark.svg" type="image/svg+xml"><script type="application/ld+json">'+schema+'</script><style>*{box-sizing:border-box}body{margin:0;background:#f7f8fd;color:#111936;font:16px/1.7 system-ui,-apple-system,"Segoe UI",sans-serif}.wrap{max-width:900px;margin:0 auto;padding:28px 22px 56px}.brand{display:inline-flex;align-items:center;text-decoration:none}.brand img{display:block;width:36px;height:36px}.brand{gap:10px;color:#111936;font-size:1.35rem;font-weight:850}.nav{display:flex;flex-wrap:wrap;gap:10px 18px;margin:22px 0 34px;padding:14px 0;border-top:1px solid #e5e8f2;border-bottom:1px solid #e5e8f2}.nav a,.back{color:#245fc5;font-weight:650;text-decoration:none}.nav a[aria-current=page]{color:#111936;text-decoration:underline;text-underline-offset:5px}.card,.content-section{background:#fff;border:1px solid #e5e8f2;border-radius:18px;padding:clamp(22px,4vw,38px);box-shadow:0 12px 36px #1d284e0b}.card h1{font-size:clamp(2rem,5vw,2.8rem);line-height:1.15;letter-spacing:-.04em;margin:8px 0 14px}.intro{font-size:1.08rem;color:#46536d}.content-section{margin-top:16px;box-shadow:none}.content-section h2{font-size:1.2rem;line-height:1.3;margin:0 0 8px}.content-section p{margin:0;color:#536078}.back{display:inline-block;margin-top:26px}@media(max-width:520px){.wrap{padding:20px 14px 40px}.nav{gap:9px 13px}.card,.content-section{border-radius:14px}}</style></head><body><main class="wrap"><a class="brand" href="/" aria-label="Klypza home"><img src="/klypza-mark.svg" alt="" width="36" height="36">Klypza</a><nav class="nav" aria-label="Main navigation">'+navHtml+'</nav><article class="card"><h1>'+esc(page.heading)+'</h1><p class="intro">'+esc(page.intro)+'</p></article>'+paragraphs+'<a class="back" href="/">← Back to Klypza home</a></main></body></html>';
  return new Response(body.replace('</head>',webAnalyticsTag(env)+'</head>'),{headers:securityHeaders({'content-type':'text/html; charset=utf-8','cache-control':'public,max-age=3600'})});
}
async function publicStats(env){if(!env.KLYPZA_DB)return json({users:0,downloads:0});const [u,d]=await Promise.all([env.KLYPZA_DB.prepare('SELECT COUNT(*) AS total FROM users').first(),env.KLYPZA_DB.prepare('SELECT COUNT(*) AS total FROM usage_events').first()]);return json({users:Number(u?.total||0),downloads:Number(d?.total||0)});}
export function isValidPaddleTimestamp(value){ return /^\d{1,12}$/.test(String(value)); }
export function isValidPaddleOrderTransaction(order,transaction,env){
  if(!order||!transaction||String(transaction.status||'').toLowerCase()!=='completed')return false;
  if(order.provider_reference&&String(transaction.id||'')!==String(order.provider_reference))return false;
  const custom=transaction.custom_data||{};
  if(String(custom.klypza_order_id||'')!==String(order.id||''))return false;
  if(String(custom.klypza_user_id||'')!==String(order.user_id||''))return false;
  if(String(custom.klypza_plan||'').toLowerCase()!==String(order.plan||'').toLowerCase())return false;
  const priceIds={weekly:env.PADDLE_WEEKLY_PRICE_ID,standard:env.PADDLE_STANDARD_PRICE_ID,premium:env.PADDLE_PREMIUM_PRICE_ID};
  const expectedPrice=String(priceIds[String(order.plan||'').toLowerCase()]||'');
  const items=Array.isArray(transaction.items)?transaction.items:[];
  if(!expectedPrice||items.length!==1)return false;
  const item=items[0]||{},priceId=String(item.price?.id||item.price_id||'');
  if(priceId!==expectedPrice||Number(item.quantity)!==1)return false;
  const totals=transaction.details?.totals||{};
  return String(transaction.currency_code||'').toUpperCase()==='USD'
    &&/^\d+$/.test(String(totals.subtotal||''))
    &&Number(totals.subtotal)===Number(order.amount_minor);
}

export function canActivatePaddleOrder(order,transaction,env){
  return Boolean(order&&order.status==='pending'&&String(order.currency||'').toUpperCase()==='USD'&&isValidPaddleOrderTransaction(order,transaction,env));
}

export async function readLimitedRequestText(request,maxBytes=1048576){
 const declared=Number(request.headers.get('content-length')||0);
 if(Number.isFinite(declared)&&declared>maxBytes)return null;
 if(!request.body)return '';
 const reader=request.body.getReader();
 const chunks=[];let total=0;
 try{
  while(true){
   const {done,value}=await reader.read();
   if(done)break;
   total+=value.byteLength;
   if(total>maxBytes){try{await reader.cancel()}catch{};return null;}
   chunks.push(value);
  }
 }finally{try{reader.releaseLock()}catch{}}
 const bytes=new Uint8Array(total);let offset=0;
 for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
 return new TextDecoder().decode(bytes);
}

async function handlePaddleWebhook(request,env){
 if(request.method!=='POST')return json({error:'method_not_allowed'},405,{'allow':'POST'});
 if(!paddleWebhookSecret(env))return json({error:'webhook_not_configured'},503);
 const sig=request.headers.get('Paddle-Signature')||'';const p=Object.fromEntries(sig.split(';').map(v=>{const i=v.indexOf('=');return i>0?[v.slice(0,i).trim(),v.slice(i+1).trim()]:['',''];}).filter(v=>v[0]));const ts=p.ts||'',h=p.h1||'';
 if(!isValidPaddleTimestamp(ts)||! /^[a-f0-9]{64}$/i.test(h)||Math.abs(Math.floor(Date.now()/1000)-Number(ts))>300)return json({error:'invalid_signature'},401);
 const raw=await readLimitedRequestText(request,1048576);if(raw===null)return json({error:'payload_too_large'},413);const key=await crypto.subtle.importKey('raw',enc.encode(paddleWebhookSecret(env)),{name:'HMAC',hash:'SHA-256'},false,['sign']);const mac=await crypto.subtle.sign('HMAC',key,enc.encode(ts+':'+raw));const expected=Array.from(new Uint8Array(mac),b=>b.toString(16).padStart(2,'0')).join('');let diff=0;for(let i=0;i<64;i++)diff|=expected.charCodeAt(i)^h.toLowerCase().charCodeAt(i);if(diff)return json({error:'invalid_signature'},401);
 let e;try{e=JSON.parse(raw)}catch{return json({error:'invalid_json'},400)}const id=String(e.event_id||''),type=String(e.event_type||''),d=e.data||{};if(!id||!type)return json({error:'invalid_event'},400);if(!env.KLYPZA_DB)return json({error:'database_unavailable'},503);const c=d.custom_data||{},oid=String(c.klypza_order_id||''),occurredAt=String(e.occurred_at||'');
 try{await env.KLYPZA_DB.prepare('INSERT INTO payment_events(provider,event_id,order_id,event_type,occurred_at) VALUES(?,?,?,?,?)').bind('paddle',id,oid||null,type,occurredAt||null).run()}catch(err){const dup=await env.KLYPZA_DB.prepare('SELECT event_id FROM payment_events WHERE provider=? AND event_id=?').bind('paddle',id).first();if(dup)return json({ok:true,duplicate:true});throw err}
 try{
  if(type==='transaction.completed'){
   if(oid){
    const o=await env.KLYPZA_DB.prepare("SELECT id,user_id,plan,amount_minor,currency,status,provider_reference FROM payment_orders WHERE id=? AND provider='paddle'").bind(oid).first();
    if(o){
     if(!canActivatePaddleOrder(o,d,env)){
      console.error('PADDLE_TRANSACTION_VALIDATION_FAILED',id,oid);
     }else{
     const sid=String(d.subscription_id||''),bp=d.billing_period||{},start=bp.starts_at||d.billed_at||occurredAt||new Date().toISOString(),end=bp.ends_at||null;
     const existingSub=sid?await env.KLYPZA_DB.prepare("SELECT id,paddle_event_occurred_at FROM subscriptions WHERE user_id=? AND provider='paddle' AND provider_subscription_id=? ORDER BY updated_at DESC,id DESC LIMIT 1").bind(o.user_id,sid).first():null;
     const subscriptionRowId=paddleSubscriptionRowId(existingSub?.id,sid);
     const applyEvent=isPaddleEventNewer(occurredAt,existingSub?.paddle_event_occurred_at);
     const statements=[env.KLYPZA_DB.prepare("UPDATE payment_orders SET status='completed',provider_reference=?,period_start=?,period_end=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND provider='paddle'").bind(String(d.id||''),start,end,oid)];
     if(applyEvent&&subscriptionRowId){
      statements.push(env.KLYPZA_DB.prepare("UPDATE users SET plan=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(o.plan,o.user_id));
      statements.push(env.KLYPZA_DB.prepare("DELETE FROM downloads WHERE user_id=? AND datetime(created_at)<datetime(?)").bind(o.user_id,start));
      statements.push(env.KLYPZA_DB.prepare("DELETE FROM credit_transactions WHERE user_id=? AND datetime(created_at)<datetime(?)").bind(o.user_id,start));
      statements.push(env.KLYPZA_DB.prepare("DELETE FROM usage_events WHERE user_id=? AND usage_date<date(?)").bind(o.user_id,start));
     }
     if(subscriptionRowId)statements.push(env.KLYPZA_DB.prepare("INSERT INTO subscriptions(id,user_id,plan,status,provider,provider_subscription_id,current_period_start,current_period_end,paddle_event_occurred_at) VALUES(?,?,?,'active','paddle',?,?,?,?) ON CONFLICT(id) DO UPDATE SET plan=CASE WHEN subscriptions.paddle_event_occurred_at IS NULL OR (excluded.paddle_event_occurred_at IS NOT NULL AND excluded.paddle_event_occurred_at>=subscriptions.paddle_event_occurred_at) THEN excluded.plan ELSE subscriptions.plan END,status=CASE WHEN subscriptions.paddle_event_occurred_at IS NULL OR (excluded.paddle_event_occurred_at IS NOT NULL AND excluded.paddle_event_occurred_at>=subscriptions.paddle_event_occurred_at) THEN 'active' ELSE subscriptions.status END,provider_subscription_id=COALESCE(excluded.provider_subscription_id,subscriptions.provider_subscription_id),current_period_start=CASE WHEN subscriptions.paddle_event_occurred_at IS NULL OR (excluded.paddle_event_occurred_at IS NOT NULL AND excluded.paddle_event_occurred_at>=subscriptions.paddle_event_occurred_at) THEN COALESCE(excluded.current_period_start,subscriptions.current_period_start) ELSE subscriptions.current_period_start END,current_period_end=CASE WHEN subscriptions.paddle_event_occurred_at IS NULL OR (excluded.paddle_event_occurred_at IS NOT NULL AND excluded.paddle_event_occurred_at>=subscriptions.paddle_event_occurred_at) THEN COALESCE(excluded.current_period_end,subscriptions.current_period_end) ELSE subscriptions.current_period_end END,paddle_event_occurred_at=CASE WHEN subscriptions.paddle_event_occurred_at IS NULL OR (excluded.paddle_event_occurred_at IS NOT NULL AND excluded.paddle_event_occurred_at>=subscriptions.paddle_event_occurred_at) THEN COALESCE(excluded.paddle_event_occurred_at,subscriptions.paddle_event_occurred_at) ELSE subscriptions.paddle_event_occurred_at END,updated_at=CURRENT_TIMESTAMP").bind(subscriptionRowId,o.user_id,o.plan,sid||null,start,end,occurredAt||null));
     await env.KLYPZA_DB.batch(statements);
     }
    }
   }
  }else if(type.startsWith('subscription.')){
   const sid=String(d.id||''),uid=String(c.klypza_user_id||''),plan=String(c.klypza_plan||''),bp=d.current_billing_period||{},sc=d.scheduled_change||{},scheduledAction=String(sc.action||''),scheduledAt=sc.effective_at||null,status=String(d.status||'active').toLowerCase();
   if(sid){
    const old=await env.KLYPZA_DB.prepare("SELECT id,user_id,plan,paddle_event_occurred_at FROM subscriptions WHERE provider='paddle' AND provider_subscription_id=? ORDER BY updated_at DESC,id DESC LIMIT 1").bind(sid).first();
    const userId=old?.user_id||uid,pl=resolvePaddleSubscriptionPlan(d,env,old?.plan||plan);
    const applyEvent=isPaddleEventNewer(occurredAt,old?.paddle_event_occurred_at);
    if(userId&&pl&&applyEvent){
     await env.KLYPZA_DB.batch([
      env.KLYPZA_DB.prepare("INSERT INTO subscriptions(id,user_id,plan,status,provider,provider_subscription_id,current_period_start,current_period_end,scheduled_change_action,scheduled_change_effective_at,paddle_event_occurred_at) VALUES(?,?,?,?,'paddle',?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET plan=excluded.plan,status=excluded.status,current_period_start=COALESCE(excluded.current_period_start,subscriptions.current_period_start),current_period_end=COALESCE(excluded.current_period_end,subscriptions.current_period_end),scheduled_change_action=excluded.scheduled_change_action,scheduled_change_effective_at=excluded.scheduled_change_effective_at,paddle_event_occurred_at=COALESCE(excluded.paddle_event_occurred_at,subscriptions.paddle_event_occurred_at),updated_at=CURRENT_TIMESTAMP").bind(paddleSubscriptionRowId(old?.id,sid),userId,pl,status,sid,bp.starts_at||null,bp.ends_at||null,scheduledAction||null,scheduledAt,occurredAt||null),
      env.KLYPZA_DB.prepare("UPDATE users SET plan=? WHERE id=?").bind((['active','trialing'].includes(status)||(status==='past_due'&&bp.ends_at&&Date.parse(bp.ends_at)>Date.now()))?pl:'free',userId)
     ]);
    }
   }
  }
 }catch(err){await env.KLYPZA_DB.prepare('DELETE FROM payment_events WHERE provider=? AND event_id=?').bind('paddle',id).run();throw err}
 return json({ok:true,received:true});
}
async function createPaddleCheckout(request,env){
 if(request.method!=='POST')return json({error:'method_not_allowed'},405,{'allow':'POST'});
 if(!paddleBillingReady(env))return json({error:'billing_not_configured',message:'Paddle billing is not fully configured for this environment.'},503);
 const user=await getSessionUser(request,env);if(!user)return json({error:'login_required',message:'Please log in before choosing a paid plan.'},401);
 if(Number(user.email_verified)!==1)return json({error:'email_not_verified',message:'Verify your email address before purchasing a subscription.'},403);
 const existing=await env.KLYPZA_DB.prepare("SELECT id,plan,status FROM subscriptions WHERE user_id=? AND provider='paddle' AND (status IN ('active','trialing','paused') OR (status='past_due' AND current_period_end>?)) ORDER BY CASE WHEN status IN ('active','trialing') THEN 3 WHEN status='past_due' THEN 2 ELSE 1 END DESC,CASE plan WHEN 'premium' THEN 3 WHEN 'standard' THEN 2 WHEN 'weekly' THEN 1 ELSE 0 END DESC,updated_at DESC LIMIT 1").bind(user.id,new Date().toISOString()).first();
 if(existing)return json({error:'subscription_exists',message:'You already have a paid subscription. Manage or change it from your billing portal to avoid duplicate charges.'},409);
 const body=await readJson(request);const plan=String(body?.plan||'').toLowerCase();
 const mode=paddleEnvironment(env);
 const catalog={weekly:{priceId:String(env.PADDLE_WEEKLY_PRICE_ID||''),amount:100},standard:{priceId:String(env.PADDLE_STANDARD_PRICE_ID||''),amount:599},premium:{priceId:String(env.PADDLE_PREMIUM_PRICE_ID||''),amount:999}};
 const selected=catalog[plan];if(!selected)return json({error:'invalid_plan',message:'Choose Weekly, Standard or Premium.'},400);
 if(!selected.priceId)return json({error:'billing_not_configured',message:'The Paddle price ID for this plan is not configured yet.'},503);
 {
   let priceResponse,pricePayload;try{priceResponse=await fetch(paddleApiBase(env)+'/prices/'+encodeURIComponent(selected.priceId),{headers:{'Authorization':'Bearer '+paddleApiKey(env),'Paddle-Version':'1','Accept':'application/json'}});pricePayload=await priceResponse.json();}catch(err){console.error('PADDLE_PRICE_CHECK',plan,String(err));return json({error:'price_validation_unavailable',message:'Klypza could not verify this plan price. Please try again.'},502);}
   const price=pricePayload?.data||{},cycle=price.billing_cycle||{},unit=price.unit_price||{};
   const expectedInterval=plan==='weekly'?'week':'month';
   const expectedAmount=String(selected.amount);
   if(!priceResponse.ok||cycle.interval!==expectedInterval||Number(cycle.frequency)!==1||String(unit.amount)!==expectedAmount||String(unit.currency_code||'').toUpperCase()!=='USD'){
     console.error('PADDLE_PRICE_MISMATCH',plan,{interval:cycle.interval,frequency:cycle.frequency,amount:String(unit.amount||''),currency:String(unit.currency_code||'')});
     return json({error:'price_mismatch',message:'The configured Paddle price does not match the selected Klypza plan. Checkout is paused to prevent an incorrect charge.'},503);
   }
 }
 const orderId=crypto.randomUUID();
 await env.KLYPZA_DB.prepare("INSERT INTO payment_orders(id,user_id,plan,amount_minor,currency,status,provider) VALUES(?,?,?,?,'USD','pending','paddle')").bind(orderId,user.id,plan,selected.amount).run();
 let response,data;try{response=await fetch(paddleApiBase(env)+'/transactions',{method:'POST',headers:{'Authorization':'Bearer '+paddleApiKey(env),'Paddle-Version':'1','Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({items:[{price_id:selected.priceId,quantity:1}],collection_mode:'automatic',enable_checkout:true,custom_data:{klypza_order_id:orderId,klypza_user_id:user.id,klypza_plan:plan}})});data=await response.json();}catch(err){await env.KLYPZA_DB.prepare("UPDATE payment_orders SET status='failed',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(orderId).run();console.error('PADDLE_CREATE_TRANSACTION',String(err));return json({error:'checkout_unavailable',message:'Unable to contact the payment provider. Please try again.'},502);}
 const txn=data?.data;if(!response.ok||!txn?.id){await env.KLYPZA_DB.prepare("UPDATE payment_orders SET status='failed',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(orderId).run();console.error('PADDLE_CREATE_TRANSACTION_FAILED',response.status,JSON.stringify(data).slice(0,1200));return json({error:'checkout_unavailable',message:'Paddle could not create the checkout. Please try again.'},502);}
 await env.KLYPZA_DB.prepare("UPDATE payment_orders SET provider_reference=?,checkout_url=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(txn.id,txn.checkout?.url||null,orderId).run();
 return json({ok:true,transactionId:txn.id,orderId,plan,email:user.email,environment:mode});
}
async function createPaddlePortalLink(request,env){
 if(request.method!=='POST')return json({error:'method_not_allowed'},405,{'allow':'POST'});
 if(!paddleApiKey(env))return json({error:'billing_not_configured',message:'Billing management is not configured.'},503);
 const user=await getSessionUser(request,env);if(!user)return json({error:'login_required',message:'Please log in again.'},401);
 const body=await readJson(request);const action=String(body?.action||'overview');if(!['overview','cancel','payment_method'].includes(action))return json({error:'invalid_action'},400);
 const subscriptionRows=await env.KLYPZA_DB.prepare("SELECT provider_subscription_id,plan,status FROM subscriptions WHERE user_id=? AND provider='paddle' AND provider_subscription_id IS NOT NULL ORDER BY CASE WHEN status='active' THEN 3 WHEN status='past_due' THEN 2 WHEN status='paused' THEN 1 ELSE 0 END DESC,CASE plan WHEN 'premium' THEN 3 WHEN 'standard' THEN 2 WHEN 'weekly' THEN 1 ELSE 0 END DESC,updated_at DESC,current_period_end DESC,id DESC").bind(user.id).all();
 const manageable=(subscriptionRows.results||[]).filter(row=>['active','past_due','paused'].includes(String(row.status||'').toLowerCase()));
 const subscriptionIds=[...new Set(manageable.map(row=>String(row.provider_subscription_id||'')).filter(Boolean))];
 const sub=manageable[0];
 if(!sub?.provider_subscription_id||!subscriptionIds.length)return json({error:'subscription_not_manageable',message:'No manageable Paddle subscription was found for this account.'},404);
 const base=paddleApiBase(env);const headers={'Authorization':'Bearer '+paddleApiKey(env),'Paddle-Version':'1','Content-Type':'application/json','Accept':'application/json'};
 let sr,sd;try{sr=await fetch(base+'/subscriptions/'+encodeURIComponent(sub.provider_subscription_id),{headers});sd=await sr.json();}catch(err){console.error('PADDLE_SUBSCRIPTION_LOOKUP',String(err));return json({error:'paddle_unavailable',message:'Unable to contact Paddle. Please try again.'},502);}
 if(!sr.ok||!sd?.data?.customer_id){console.error('PADDLE_SUBSCRIPTION_LOOKUP_FAILED',sr.status,JSON.stringify(sd).slice(0,800));return json({error:'paddle_subscription_lookup_failed',message:'Paddle could not verify this subscription. Check API key permissions.'},502);}
 let pr,pd;try{pr=await fetch(base+'/customers/'+encodeURIComponent(sd.data.customer_id)+'/portal-sessions',{method:'POST',headers,body:JSON.stringify({subscription_ids:subscriptionIds})});pd=await pr.json();}catch(err){console.error('PADDLE_PORTAL_SESSION',String(err));return json({error:'paddle_unavailable',message:'Unable to create a secure billing portal session.'},502);}
 if(!pr.ok){console.error('PADDLE_PORTAL_SESSION_FAILED',pr.status,JSON.stringify(pd).slice(0,1000));return json({error:'portal_unavailable',message:pr.status===403?'Paddle API key needs Customer portal session (Write) permission.':'Paddle could not create the billing portal session.'},502);}
 const urls=pd?.data?.urls||{};const subscriptionLinks=(urls.subscriptions||[]).find(x=>x.id===sub.provider_subscription_id);const target=action==='cancel'?subscriptionLinks?.cancel_subscription:action==='payment_method'?subscriptionLinks?.update_subscription_payment_method:urls.general?.overview;
 if(!target)return json({error:'portal_link_missing',message:'Paddle did not return the requested portal link.'},502);
 return json({ok:true,url:target,action,environment:paddleEnvironment(env)});
}
async function accountRouter(request, env, url) {
  const path = url.pathname;
  if (!env.KLYPZA_DB) return json({error:'database_unavailable',message:'Account storage is not configured.'},503);
  if (path === '/api/auth/register' && request.method === 'POST') return registerAccount(request,env);
  if (path === '/api/auth/resend-verification' && request.method === 'POST') return resendVerificationEmail(request,env);
  if (path === '/api/auth/login' && request.method === 'POST') return loginAccount(request,env);
  if (path === '/api/auth/forgot-password' && request.method === 'POST') return requestPasswordReset(request,env);
  if (path === '/api/auth/reset-password' && request.method === 'POST') return completePasswordReset(request,env);
  if (path === '/api/auth/logout' && request.method === 'POST') return logoutAccount(request,env);
  if (path === '/api/auth/me' && request.method === 'GET') {
    const user=await getSessionUser(request,env);
    return user?json({authenticated:true,user:publicUser(user)}):json({authenticated:false});
  }
  if (path === '/api/account' && request.method === 'GET') return accountOverview(request,env);
  if (path === '/api/account/profile' && request.method === 'POST') return updateAccountProfile(request,env);
  if (path === '/api/account/password' && request.method === 'POST') return changeAccountPassword(request,env);
  if (path === '/api/batch/start' && request.method === 'POST') return startDownloadBatch(request,env);
  if (path === '/api/billing/config' && request.method === 'GET') return paddleBillingReady(env) ? json({clientToken:paddleClientToken(env),environment:paddleEnvironment(env)}) : json({error:'billing_not_configured'},503);
  if (path === '/api/billing/checkout' && request.method === 'POST') return createPaddleCheckout(request,env);
  if (path === '/api/billing/portal' && request.method === 'POST') return createPaddlePortalLink(request,env);
  if (path === '/api/plans' && request.method === 'GET') { const billingReady=paddleBillingReady(env); return json({currency:'USD',billingPeriod:'mixed',testPricing:paddleEnvironment(env)==='sandbox',plans:[
    {id:'weekly',name:'Weekly',price:1,billingPeriod:'week',dailyLimit:25,batchLimit:5,zip:true,quality:'Basic',queue:'Standard',available:billingReady&&Boolean(env.PADDLE_WEEKLY_PRICE_ID)},
    {id:'standard',name:'Standard',price:5.99,billingPeriod:'month',dailyLimit:60,batchLimit:15,zip:true,quality:'Expanded',queue:'Faster',available:billingReady&&Boolean(env.PADDLE_STANDARD_PRICE_ID)},
    {id:'premium',name:'Premium',price:9.99,billingPeriod:'month',dailyLimit:100,batchLimit:25,zip:true,quality:'Expanded',queue:'Priority',available:billingReady&&Boolean(env.PADDLE_PREMIUM_PRICE_ID)}
  ]}); }
  return null;
}
async function startDownloadBatch(request,env){
  let user=await getSessionUser(request,env);
  if(!user)return json({error:'login_required',message:'Please log in to start downloading.'},401);
  if(Number(user.email_verified)!==1)return json({error:'email_not_verified',message:'Verify your email address before downloading. Check your inbox or request a new verification link from your dashboard.'},403);
  const access=await getAccountAccess(user,env);if(!access.canDownload)return json({error:'trial_expired',message:'Your 7-day free trial has ended. Choose a paid Klypza plan to continue downloading.'},402);
  user={...user,plan:access.plan};const limits=planLimits(user.plan);
  const body=await readJson(request);
  const requested=Number(body?.batchSize || 5);
  const tier=String(user.plan||'free').toLowerCase();
  const allowed=tier==='premium'?[5,10,15,20,25]:tier==='standard'?[5,10,15]:[5];
  if(!allowed.includes(requested))return json({error:'batch_option_locked',message:'This batch size is not included in your current plan. Please upgrade to unlock it.'},403);
  const day=utcDate();
  const usedRow=await env.KLYPZA_DB.prepare('SELECT COUNT(*) AS used FROM usage_events WHERE user_id=? AND usage_date=?').bind(user.id,day).first();
  const used=Number(usedRow?.used||0);
  if(used>=limits.daily)return json({error:'daily_limit_reached',message:'Your daily download quota is used up. It resets at 00:00 UTC.'},429);
  const batchId=crypto.randomUUID();
  await env.KLYPZA_DB.prepare('INSERT INTO download_batches(id,user_id,max_videos) VALUES(?,?,?)').bind(batchId,user.id,requested).run();
  return json({ok:true,batchId,maxBatch:requested,planMaxBatch:limits.batch,dailyLimit:limits.daily,usedToday:used,remaining:limits.daily-used});
}
export async function checkDownloadAllowance(user,env,batchId){
  if(!batchId)return {ok:false,error:'batch_required',message:'Start a new download batch and try again.'};
  const batch=await env.KLYPZA_DB.prepare('SELECT id,max_videos FROM download_batches WHERE id=? AND user_id=?').bind(batchId,user.id).first();
  if(!batch)return {ok:false,error:'invalid_batch',message:'This download batch is invalid. Start a new batch.'};
  const day=utcDate(),now=Date.now();
  const [daily,batchCount,dailyPending,batchPending]=await Promise.all([
    env.KLYPZA_DB.prepare('SELECT COUNT(*) AS used FROM usage_events WHERE user_id=? AND usage_date=?').bind(user.id,day).first(),
    env.KLYPZA_DB.prepare('SELECT COUNT(*) AS used FROM usage_events WHERE user_id=? AND batch_id=?').bind(user.id,batchId).first(),
    env.KLYPZA_DB.prepare("SELECT (COUNT(DISTINCT CASE WHEN status='ready' THEN source_url END) + SUM(CASE WHEN status IN ('pending','streaming') THEN 1 ELSE 0 END)) AS used FROM pending_downloads WHERE user_id=? AND status IN ('ready','pending','streaming') AND expires_at>?").bind(user.id,now).first(),
    env.KLYPZA_DB.prepare("SELECT (COUNT(DISTINCT CASE WHEN status='ready' THEN source_url END) + SUM(CASE WHEN status IN ('pending','streaming') THEN 1 ELSE 0 END)) AS used FROM pending_downloads WHERE user_id=? AND batch_id=? AND status IN ('ready','pending','streaming') AND expires_at>?").bind(user.id,batchId,now).first()
  ]);
  const dailyUsed=Number(daily?.used||0)+Number(dailyPending?.used||0);
  const batchUsed=Number(batchCount?.used||0)+Number(batchPending?.used||0);
  const limits=planLimits(user.plan);
  if(dailyUsed>=limits.daily)return {ok:false,error:'daily_limit_reached',message:'Your daily download quota is used up. It resets at 00:00 UTC.'};
  if(batchUsed>=Number(batch.max_videos))return {ok:false,error:'batch_limit_reached',message:'Your plan allows up to '+batch.max_videos+' videos per batch. Start another batch to continue.'};
  return {ok:true};
}
function publicUser(u){return {id:u.id,email:u.email,name:u.display_name,credits:Number(u.credits),plan:u.plan,emailVerified:Number(u.email_verified)===1,createdAt:u.created_at||null};}
async function readJson(request){
  try {
    const declared=Number(request.headers.get('Content-Length')||0);
    if(declared>16384)return null;
    const raw=await request.text();
    if(new TextEncoder().encode(raw).length>16384)return null;
    const data=JSON.parse(raw);
    return data&&typeof data==='object'&&!Array.isArray(data)?data:null;
  } catch { return null; }
}
function cookieToken(request){
  const raw=request.headers.get('Cookie')||'';
  const found=raw.split(';').map(x=>x.trim()).find(x=>x.startsWith(SESSION_COOKIE+'='));
  if(!found)return '';
  try { return decodeURIComponent(found.slice(SESSION_COOKIE.length+1)); }
  catch { return ''; }
}
const DEVICE_COOKIE='klypza_device';
function cookieValue(request,name){
  const raw=request.headers.get('Cookie')||'';
  const found=raw.split(';').map(x=>x.trim()).find(x=>x.startsWith(name+'='));
  if(!found)return '';
  try{return decodeURIComponent(found.slice(name.length+1));}catch{return '';}
}
function deviceCookie(token){
  return DEVICE_COOKIE+'='+encodeURIComponent(token)+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=31536000';
}
function randomToken(){
  const bytes=crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
async function sha256(value){
  const digest=await crypto.subtle.digest('SHA-256',enc.encode(value));
  return [...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,'0')).join('');
}
async function passwordHash(password,salt){
  const key=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);
  const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:100000,hash:'SHA-256'},key,256);
  return [...new Uint8Array(bits)].map(x=>x.toString(16).padStart(2,'0')).join('');
}
async function createSession(userId,env){
  const token=randomToken(), tokenHash=await sha256(token);
  const expires=new Date(Date.now()+SESSION_DAYS*86400000).toISOString();
  await env.KLYPZA_DB.prepare('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)').bind(tokenHash,userId,expires).run();
  return 'klypza_session='+encodeURIComponent(token)+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+(SESSION_DAYS*86400);
}
async function getSessionUser(request,env){
  const token=cookieToken(request); if(!token||!env.KLYPZA_DB)return null;
  const tokenHash=await sha256(token);
  return await env.KLYPZA_DB.prepare('SELECT u.id,u.email,u.display_name,u.credits,u.plan,u.email_verified,u.created_at FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?').bind(tokenHash,new Date().toISOString()).first();
}
async function registerAccount(request,env){
  const origin=request.headers.get('Origin'); if(origin&&origin!==new URL(request.url).origin)return json({message:'Request origin rejected.'},403);
  const data=await readJson(request); const email=String(data?.email||'').trim().toLowerCase();
  const password=String(data?.password||''); const name=String(data?.name||'').trim();
  if(name.length<2||name.length>60)return json({message:'Please enter your name (2–60 characters).'},400);
  if(!email || email.length>190 || email.includes(' ') || !email.includes('@') || email.lastIndexOf('.')<email.indexOf('@')+2)return json({message:'Enter a valid email address.'},400);
  if(password.length<10||password.length>128)return json({message:'Password must contain 10–128 characters.'},400);
  if(!env.RESEND_API_KEY)return json({message:'Email verification is temporarily unavailable. Please try again later.'},503);
  const existing=await env.KLYPZA_DB.prepare('SELECT id FROM users WHERE email=?').bind(email).first();
  if(existing)return json({message:'An account with this email already exists. Log in instead.'},409);
  const deviceToken=cookieValue(request,DEVICE_COOKIE)||randomToken();
  const deviceHash=await sha256(deviceToken);
  const claimed=await env.KLYPZA_DB.prepare("SELECT c.user_id FROM free_device_claims c JOIN users u ON u.id=c.user_id WHERE c.device_hash=? AND u.plan='free'").bind(deviceHash).first();
  if(claimed)return json({message:'This device already has a Free account. Please log in to your existing account. Standard and Premium accounts are not subject to this device limit.'},409,{'set-cookie':deviceCookie(deviceToken)});
  const id=crypto.randomUUID(),salt=randomToken(),hash=await passwordHash(password,salt);
  try {
    await env.KLYPZA_DB.batch([
      env.KLYPZA_DB.prepare('INSERT INTO users(id,email,display_name,password_hash,password_salt,credits,plan,email_verified) VALUES(?,?,?,?,?,?,?,0)').bind(id,email,name,hash,salt,0,'free'),
      env.KLYPZA_DB.prepare('INSERT INTO free_device_claims(device_hash,user_id,created_at) VALUES(?,?,?)').bind(deviceHash,id,new Date().toISOString())
    ]);
  } catch(err) {
    const duplicate=await env.KLYPZA_DB.prepare("SELECT c.user_id FROM free_device_claims c JOIN users u ON u.id=c.user_id WHERE c.device_hash=? AND u.plan='free'").bind(deviceHash).first();
    if(duplicate)return json({message:'This device already has a Free account. Please log in to your existing account.'},409,{'set-cookie':deviceCookie(deviceToken)});
    throw err;
  }
  const sent=await issueVerificationEmail(id,email,env,new URL(request.url).origin);
  const sessionCookie=await createSession(id,env);
  const response=json({ok:true,pendingVerification:true,verificationEmailSent:sent,message:sent?'Account created. Check your inbox for the verification link.':'Your account was created, but the verification email could not be sent. Log in and request a new link from your dashboard.'},201,{'set-cookie':sessionCookie});
  response.headers.append('set-cookie',deviceCookie(deviceToken));
  return response;
}
async function issueVerificationEmail(userId,email,env,siteOrigin='https://klypza.web.id'){
  const token=randomToken(), tokenHash=await sha256(token);
  const expires=new Date(Date.now()+30*60*1000).toISOString();
  await env.KLYPZA_DB.prepare('DELETE FROM email_verification_tokens WHERE user_id=?').bind(userId).run();
  await env.KLYPZA_DB.prepare('INSERT INTO email_verification_tokens(token_hash,user_id,expires_at) VALUES(?,?,?)').bind(tokenHash,userId,expires).run();
  const safeOrigin=/^https:\/\/(?:klypza\.web\.id|klypza-staging\.cokso344\.workers\.dev)$/.test(siteOrigin)?siteOrigin:'https://klypza.web.id';
  const verifyUrl=safeOrigin+'/api/auth/verify-email?token='+encodeURIComponent(token);
  try{
    const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{'authorization':'Bearer '+env.RESEND_API_KEY,'content-type':'application/json'},body:JSON.stringify({
      from:'Klypza <verify@klypza.web.id>',
      to:[email],
      subject:'Verify your Klypza email address',
      html:'<div style="font-family:Arial,sans-serif;max-width:560px;margin:32px auto;padding:28px;color:#111936;border:1px solid #e5e8f2;border-radius:18px"><h1 style="margin-top:0">Verify your email</h1><p>Thanks for creating a Klypza account. Confirm your email address to activate your account and start your 7-day Klypza trial: 10 video downloads per day, up to 5 videos per batch.</p><p style="margin:28px 0"><a href="'+verifyUrl+'" style="display:inline-block;padding:13px 20px;background:#2878f0;color:#fff;text-decoration:none;border-radius:10px;font-weight:bold">Verify email address</a></p><p>This link expires in 30 minutes and can only be used once. If you did not create this account, you can ignore this email.</p><p style="color:#64708a;font-size:13px">Klypza · klypza.web.id</p></div>',
      text:'Verify your Klypza email address: '+verifyUrl+'\nThis link expires in 30 minutes and can only be used once.'
    })});
    if(!response.ok){console.error('RESEND_EMAIL_ERROR',response.status,await response.text());return false;}
    return true;
  }catch(err){console.error('RESEND_EMAIL_ERROR',String(err));return false;}
}
async function resendVerificationEmail(request,env){
  const origin=request.headers.get('Origin'); if(origin&&origin!==new URL(request.url).origin)return json({message:'Request origin rejected.'},403);
  const data=await readJson(request); const email=String(data?.email||'').trim().toLowerCase();
  if(!email||email.length>190)return json({ok:true,message:'If the account needs verification, a new email will be sent.'});
  const user=await env.KLYPZA_DB.prepare('SELECT id,email,email_verified FROM users WHERE email=?').bind(email).first();
  if(user&&Number(user.email_verified)!==1){
    const recent=await env.KLYPZA_DB.prepare("SELECT created_at FROM email_verification_tokens WHERE user_id=? AND created_at>datetime('now','-60 seconds') LIMIT 1").bind(user.id).first();
    if (recent) {
      const sessionUser = await getSessionUser(request, env);
      if (sessionUser?.id === user.id) {
        return json({ error: 'verification_cooldown', message: 'Please wait up to one minute before requesting another verification email.' }, 429, { 'Retry-After': '60' });
      }
    } else {
      const sent=await issueVerificationEmail(user.id,user.email,env,new URL(request.url).origin);
      if(!sent)return json({message:'The verification email could not be sent. Please try again later.'},502);
    }
  }
  return json({ok:true,message:'If the account needs verification, a new email will be sent.'});
}
async function verifyEmailToken(url,env){
  const token=String(url.searchParams.get('token')||'');
  if(!/^[A-Za-z0-9_-]{40,60}$/.test(token))return verificationResultPage(false,'This verification link is invalid or incomplete.',url.origin);
  const tokenHash=await sha256(token);
  const row=await env.KLYPZA_DB.prepare('SELECT user_id FROM email_verification_tokens WHERE token_hash=? AND expires_at>?').bind(tokenHash,new Date().toISOString()).first();
  if(!row)return verificationResultPage(false,'This verification link has expired or has already been used. Log in and request a new link.',url.origin);
  await env.KLYPZA_DB.batch([
    env.KLYPZA_DB.prepare('UPDATE users SET email_verified=1,credits=? WHERE id=? AND email_verified=0').bind(FREE_START_CREDITS,row.user_id),
    env.KLYPZA_DB.prepare("INSERT INTO credit_transactions(id,user_id,amount,balance_after,reason) SELECT ?,?,?,?,'welcome_credits' WHERE EXISTS(SELECT 1 FROM users WHERE id=? AND email_verified=1 AND credits=?) AND NOT EXISTS(SELECT 1 FROM credit_transactions WHERE user_id=? AND reason='welcome_credits')").bind(crypto.randomUUID(),row.user_id,FREE_START_CREDITS,FREE_START_CREDITS,row.user_id,FREE_START_CREDITS,row.user_id),
    env.KLYPZA_DB.prepare("INSERT INTO subscriptions(id,user_id,plan,status,provider,current_period_start,current_period_end) SELECT ?,?,'weekly','trialing','klypza_trial',?,? WHERE EXISTS(SELECT 1 FROM users WHERE id=? AND email_verified=1) AND NOT EXISTS(SELECT 1 FROM subscriptions WHERE user_id=? AND provider='klypza_trial')").bind(crypto.randomUUID(),row.user_id,new Date().toISOString(),new Date(Date.now()+7*86400000).toISOString(),row.user_id,row.user_id),
    env.KLYPZA_DB.prepare('DELETE FROM email_verification_tokens WHERE token_hash=?').bind(tokenHash)
  ]);
  const user=await env.KLYPZA_DB.prepare('SELECT email_verified FROM users WHERE id=?').bind(row.user_id).first();
  return verificationResultPage(Number(user?.email_verified)===1,'Your email address is verified. Your 7-day Klypza trial is now active: 10 video downloads per day and up to 5 videos per batch.',url.origin);
}
function verificationResultPage(ok,message,siteOrigin='https://klypza.web.id'){
  const safeOrigin=/^https:\/\/(?:klypza\.web\.id|klypza-staging\.cokso344\.workers\.dev)$/.test(siteOrigin)?siteOrigin:'https://klypza.web.id';
  const safe=String(message).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const body='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Email verification | Klypza</title><body style="margin:0;background:#f5f7fc;color:#111936;font:16px/1.6 Arial,sans-serif"><main style="max-width:540px;margin:12vh auto;padding:32px;background:#fff;border:1px solid #e4e8f2;border-radius:20px"><h1>'+(ok?'Email verified':'Verification link unavailable')+'</h1><p>'+safe+'</p><a href="https://klypza.web.id/login" style="display:inline-block;margin-top:16px;padding:12px 18px;border-radius:10px;background:#2878f0;color:white;text-decoration:none;font-weight:bold">Continue to Klypza</a></main></body></html>';
  return new Response(body,{status:200,headers:securityHeaders({'content-type':'text/html; charset=utf-8','cache-control':'no-store'})});
}
async function requestPasswordReset(request,env){
 const origin=request.headers.get('Origin');if(origin&&origin!==new URL(request.url).origin)return json({message:'Request origin rejected.'},403);
 const data=await readJson(request),email=String(data?.email||'').trim().toLowerCase(),generic='If an account with that email exists, a reset link will be sent shortly.';
 if(!email||email.length>190||!email.includes('@'))return json({ok:true,message:generic});
 await env.KLYPZA_DB.prepare("CREATE TABLE IF NOT EXISTS password_reset_tokens (token_hash TEXT PRIMARY KEY,user_id TEXT NOT NULL,expires_at TEXT NOT NULL,created_at TEXT NOT NULL DEFAULT (datetime('now')))").run();
 const user=await env.KLYPZA_DB.prepare('SELECT id,email FROM users WHERE email=?').bind(email).first();
 if(user&&env.RESEND_API_KEY){
  const recent=await env.KLYPZA_DB.prepare("SELECT token_hash FROM password_reset_tokens WHERE user_id=? AND created_at>datetime('now','-60 seconds') LIMIT 1").bind(user.id).first();
  if(!recent){
   const token=randomToken(),hash=await sha256(token),expires=new Date(Date.now()+30*60*1000).toISOString();
   await env.KLYPZA_DB.prepare('DELETE FROM password_reset_tokens WHERE user_id=?').bind(user.id).run();
   await env.KLYPZA_DB.prepare('INSERT INTO password_reset_tokens(token_hash,user_id,expires_at) VALUES(?,?,?)').bind(hash,user.id,expires).run();
   const link='https://klypza.web.id/reset-password?token='+encodeURIComponent(token);
   try{const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{authorization:'Bearer '+env.RESEND_API_KEY,'content-type':'application/json'},body:JSON.stringify({from:'Klypza <verify@klypza.web.id>',to:[user.email],subject:'Reset your Klypza password',html:'<div style="font-family:Arial,sans-serif;max-width:560px;margin:32px auto;padding:28px;color:#111936;border:1px solid #e5e8f2;border-radius:18px"><h1>Reset your password</h1><p>Use the link below to choose a new password for your Klypza account.</p><p><a href="'+link+'" style="display:inline-block;padding:13px 20px;background:#2878f0;color:#fff;text-decoration:none;border-radius:10px;font-weight:bold">Choose a new password</a></p><p>This link expires in 30 minutes and can only be used once. Ignore this email if you did not request it.</p></div>',text:'Reset your Klypza password: '+link+'\nExpires in 30 minutes.'})});if(!r.ok)console.error('PASSWORD_RESET_EMAIL_ERROR',r.status,await r.text());}catch(e){console.error('PASSWORD_RESET_EMAIL_ERROR',String(e));}
  }
 }
 return json({ok:true,message:generic});
}
async function completePasswordReset(request,env){
 const origin=request.headers.get('Origin');if(origin&&origin!==new URL(request.url).origin)return json({message:'Request origin rejected.'},403);
 const data=await readJson(request),token=String(data?.token||''),password=String(data?.password||'');
 if(!/^[A-Za-z0-9_-]{40,60}$/.test(token))return json({message:'Reset link invalid or expired. Request a new link.'},400);
 if(password.length<10||password.length>128)return json({message:'Password must contain 10–128 characters.'},400);
 await env.KLYPZA_DB.prepare("CREATE TABLE IF NOT EXISTS password_reset_tokens (token_hash TEXT PRIMARY KEY,user_id TEXT NOT NULL,expires_at TEXT NOT NULL,created_at TEXT NOT NULL DEFAULT (datetime('now')))").run();
 const hash=await sha256(token),row=await env.KLYPZA_DB.prepare('SELECT user_id FROM password_reset_tokens WHERE token_hash=? AND expires_at>?').bind(hash,new Date().toISOString()).first();
 if(!row)return json({message:'Reset link expired or already used. Request a new link.'},400);
 const salt=randomToken(),passwordHashValue=await passwordHash(password,salt);
 const results=await env.KLYPZA_DB.batch([
  env.KLYPZA_DB.prepare('UPDATE users SET password_hash=?,password_salt=? WHERE id=(SELECT user_id FROM password_reset_tokens WHERE token_hash=? AND expires_at>?)').bind(passwordHashValue,salt,hash,new Date().toISOString()),
  env.KLYPZA_DB.prepare('DELETE FROM sessions WHERE user_id=(SELECT user_id FROM password_reset_tokens WHERE token_hash=? AND expires_at>?)').bind(hash,new Date().toISOString()),
  env.KLYPZA_DB.prepare('DELETE FROM password_reset_tokens WHERE token_hash=?').bind(hash)
 ]);
 if(!results[0] || Number(results[0].meta?.changes||0)!==1)return json({message:'Reset link expired or already used. Request a new link.'},400);
 return json({ok:true,message:'Password updated. Please log in with your new password.'});
}
function resetPasswordPage(url){
 const token=String(url.searchParams.get('token')||'').replace(/[^A-Za-z0-9_-]/g,'');
 const body='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Reset password | Klypza</title><style>*{box-sizing:border-box}body{margin:0;padding:24px;background:#f5f7fc;color:#111936;font:16px/1.5 system-ui,sans-serif}.card{max-width:460px;margin:8vh auto;padding:28px;background:white;border:1px solid #e4e8f2;border-radius:18px}label{display:block;margin:16px 0 6px;font-weight:650}input{width:100%;padding:13px;border:1px solid #d8deea;border-radius:10px;font:inherit}.password-row{display:flex;align-items:center;gap:10px}.password-row input{flex:1;min-width:0}.toggle{flex:0 0 auto;padding:12px 16px;border:1px solid #d8deea;border-radius:10px;background:#fff;color:#245fc5;font:inherit;font-weight:650;cursor:pointer;min-width:76px}button{padding:13px;border:0;border-radius:10px;background:#2878f0;color:white;font-weight:700;cursor:pointer}.message{font-size:.9rem}\n\n</style></head><body><main class="card"><h1>Choose a new password</h1><p>Use at least 10 characters.</p><form id="form"><label for="p">New password</label><div class="password-row"><input id="p" type="password" minlength="10" maxlength="128" autocomplete="new-password" required><button class="toggle" type="button" id="showp" aria-label="Show new password" aria-pressed="false">Show</button></div><label for="c">Confirm new password</label><div class="password-row"><input id="c" type="password" minlength="10" maxlength="128" autocomplete="new-password" required><button class="toggle" type="button" id="showc" aria-label="Show password confirmation" aria-pressed="false">Show</button></div><button type="submit" id="submit">Save new password</button><p id="msg" class="message" role="status"></p></form><a href="/login">Back to login</a></main><script>const token='+JSON.stringify(token)+';function toggle(id,b){const x=document.getElementById(id);const visible=x.type==="password";x.type=visible?"text":"password";b.textContent=visible?"Hide":"Show";b.setAttribute("aria-pressed",String(visible));b.setAttribute("aria-label",(visible?"Hide ":"Show ")+(id==="p"?"new password":"password confirmation"))}document.getElementById("showp").onclick=e=>toggle("p",e.currentTarget);document.getElementById("showc").onclick=e=>toggle("c",e.currentTarget);document.getElementById("form").onsubmit=async e=>{e.preventDefault();const p=document.getElementById("p").value,c=document.getElementById("c").value,m=document.getElementById("msg"),b=document.getElementById("submit");if(p!==c){m.textContent="Passwords do not match.";return}b.disabled=true;m.textContent="Saving…";try{const r=await fetch("/api/auth/reset-password",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({token,password:p})}),d=await r.json();if(!r.ok)throw Error(d.message);m.textContent=d.message;document.getElementById("form").reset();b.textContent="Password updated";setTimeout(function(){window.location.assign("/login?reset=success")},1000)}catch(x){m.textContent=x.message}finally{b.disabled=false}};</script></body></html>';
 return new Response(body,{headers:securityHeaders({'content-type':'text/html; charset=utf-8','cache-control':'no-store'})});
}
async function loginAccount(request,env){
  const origin=request.headers.get('Origin'); if(origin&&origin!==new URL(request.url).origin)return json({message:'Request origin rejected.'},403);
  const data=await readJson(request); const email=String(data?.email||'').trim().toLowerCase(); const password=String(data?.password||'');
  if(!email||!password)return json({message:'Enter your email and password.'},400);
  await env.KLYPZA_DB.prepare("CREATE TABLE IF NOT EXISTS auth_login_attempts (ip_hash TEXT PRIMARY KEY, window_started_at TEXT NOT NULL, attempts INTEGER NOT NULL DEFAULT 0)").run();
  const ip= request.headers.get('CF-Connecting-IP') || 'unknown';
  const ipHash=await sha256('klypza-login:'+ip);
  const now=Date.now(), windowStart=new Date(now-15*60*1000).toISOString();
  const attempt=await env.KLYPZA_DB.prepare('SELECT window_started_at,attempts FROM auth_login_attempts WHERE ip_hash=?').bind(ipHash).first();
  if(attempt && new Date(attempt.window_started_at).getTime()>now-15*60*1000 && Number(attempt.attempts)>=10){
    return json({message:'Too many unsuccessful login attempts. Please wait 15 minutes before trying again.'},429);
  }
  const user=await env.KLYPZA_DB.prepare('SELECT id,email,display_name,password_hash,password_salt,credits,plan,email_verified FROM users WHERE email=?').bind(email).first();
  const actual=user?await passwordHash(password,user.password_salt):'';
  if(!user||actual!==user.password_hash){
    const timestamp=new Date(now).toISOString();
    await env.KLYPZA_DB.prepare("INSERT INTO auth_login_attempts(ip_hash,window_started_at,attempts) VALUES(?,?,1) ON CONFLICT(ip_hash) DO UPDATE SET attempts=CASE WHEN auth_login_attempts.window_started_at<=? THEN 1 ELSE auth_login_attempts.attempts+1 END,window_started_at=CASE WHEN auth_login_attempts.window_started_at<=? THEN excluded.window_started_at ELSE auth_login_attempts.window_started_at END").bind(ipHash,timestamp,windowStart,windowStart).run();
    return json({message:'Email or password is incorrect.'},401);
  }
  await env.KLYPZA_DB.prepare('DELETE FROM auth_login_attempts WHERE ip_hash=?').bind(ipHash).run();
  await env.KLYPZA_DB.prepare('DELETE FROM sessions WHERE user_id=? AND expires_at<=?').bind(user.id,new Date().toISOString()).run();
  const cookie=await createSession(user.id,env);
  return json({ok:true,user:publicUser(user)},200,{'set-cookie':cookie});
}
async function logoutAccount(request,env){
  const origin=request.headers.get('Origin');
  if(origin && origin!==new URL(request.url).origin)return json({message:'Request origin rejected.'},403);
  const token=cookieToken(request);
  if(token){await env.KLYPZA_DB.prepare('DELETE FROM sessions WHERE token_hash=?').bind(await sha256(token)).run();}
  return json({ok:true},200,{'set-cookie':SESSION_COOKIE+'=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0'});
}
async function changeAccountPassword(request,env){
  const origin=request.headers.get('Origin');
  if(origin&&origin!==new URL(request.url).origin)return json({message:'Request origin rejected.'},403);
  const user=await getSessionUser(request,env); if(!user)return json({message:'Please log in again.'},401);
  const data=await readJson(request),current=String(data?.currentPassword||''),next=String(data?.newPassword||'');
  if(!current||!next)return json({message:'Enter your current and new password.'},400);
  if(next.length<10||next.length>128)return json({message:'New password must be between 10 and 128 characters.'},400);
  if(current===next)return json({message:'Choose a different password.'},400);
  const row=await env.KLYPZA_DB.prepare('SELECT password_hash,password_salt FROM users WHERE id=?').bind(user.id).first();
  if(!row||await passwordHash(current,row.password_salt)!==row.password_hash)return json({message:'Your current password is incorrect.'},401);
  const salt=randomToken(),hash=await passwordHash(next,salt);
  await env.KLYPZA_DB.prepare('UPDATE users SET password_hash=?,password_salt=? WHERE id=?').bind(hash,salt,user.id).run();
  const saved=await env.KLYPZA_DB.prepare('SELECT password_hash,password_salt FROM users WHERE id=?').bind(user.id).first();
  if(!saved || saved.password_hash!==hash || saved.password_salt!==salt) {
    console.error('Password update verification failed for account', user.id);
    return json({message:'The password change was not confirmed by the database. No sessions were ended. Please try again.'},500);
  }
  await env.KLYPZA_DB.prepare('DELETE FROM sessions WHERE user_id=?').bind(user.id).run();
  return json({ok:true,message:'Your password has been changed successfully. Please log in again using your new password.'},200,{'set-cookie':SESSION_COOKIE+'=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0'});
}
async function updateAccountProfile(request,env){
  const origin=request.headers.get('Origin');
  if(origin&&origin!==new URL(request.url).origin)return json({ok:false,message:'Request origin rejected.'},403);
  const user=await getSessionUser(request,env);
  if(!user)return json({ok:false,message:'Please log in to update your profile.'},401);
  const body=await readJson(request);
  const name=String(body&&body.name||'').trim().replace(/\s+/g,' ');
  if(name.length<2||name.length>60)return json({ok:false,message:'Please enter a name containing 2–60 characters.'},400);
  try {
    await env.KLYPZA_DB.prepare('UPDATE users SET display_name=? WHERE id=?').bind(name,user.id).run();
    const updated=await env.KLYPZA_DB.prepare('SELECT id,email,display_name,credits,plan,email_verified,created_at FROM users WHERE id=? LIMIT 1').bind(user.id).first();
    if(!updated)return json({ok:false,message:'The profile record could not be found after saving.'},404);
    return json({ok:true,user:publicUser(updated)});
  } catch(error) {
    console.error('KLYPZA_PROFILE_UPDATE_FAILED',error&&error.stack||error);
    return json({ok:false,message:'The server could not save your profile. Please try again.'},500);
  }
}
async function accountOverview(request,env){
  const user=await getSessionUser(request,env); if(!user)return json({message:'Please log in to view your dashboard.'},401);
  const day=utcDate();
  const [todayDownloads,lastDownload,todayTransactions,lastTransaction,latestSubscription,usedRow]=await Promise.all([
    env.KLYPZA_DB.prepare('SELECT platform,title,credits_used,status,created_at FROM downloads WHERE user_id=? AND date(created_at)=? ORDER BY created_at DESC').bind(user.id,day).all(),
    env.KLYPZA_DB.prepare('SELECT platform,title,credits_used,status,created_at FROM downloads WHERE user_id=? AND date(created_at)<? ORDER BY created_at DESC LIMIT 1').bind(user.id,day).first(),
    env.KLYPZA_DB.prepare('SELECT amount,balance_after,reason,created_at FROM credit_transactions WHERE user_id=? AND date(created_at)=? ORDER BY created_at DESC').bind(user.id,day).all(),
    env.KLYPZA_DB.prepare('SELECT amount,balance_after,reason,created_at FROM credit_transactions WHERE user_id=? AND date(created_at)<? ORDER BY created_at DESC LIMIT 1').bind(user.id,day).first(),
    env.KLYPZA_DB.prepare("SELECT plan,status,current_period_end,provider,provider_subscription_id,scheduled_change_action,scheduled_change_effective_at,paddle_checked_at FROM subscriptions WHERE user_id=? ORDER BY CASE WHEN provider='paddle' THEN 1 ELSE 0 END DESC,CASE plan WHEN 'premium' THEN 3 WHEN 'standard' THEN 2 WHEN 'weekly' THEN 1 ELSE 0 END DESC,updated_at DESC, created_at DESC,CASE WHEN provider_subscription_id IS NOT NULL THEN 1 ELSE 0 END DESC,current_period_end DESC,id DESC LIMIT 1").bind(user.id).first(),
    env.KLYPZA_DB.prepare('SELECT COUNT(*) AS used FROM usage_events WHERE user_id=? AND usage_date=?').bind(user.id,day).first()
  ]);
  const downloads=retainDailyHistory(todayDownloads.results,lastDownload);
  const transactions=retainDailyHistory(todayTransactions.results,lastTransaction);
  if(paddleApiKey(env)){
    const paddleRows=await env.KLYPZA_DB.prepare("SELECT provider_subscription_id,MAX(paddle_checked_at) AS paddle_checked_at FROM subscriptions WHERE user_id=? AND provider='paddle' AND provider_subscription_id IS NOT NULL GROUP BY provider_subscription_id").bind(user.id).all();
    for(const row of paddleRows.results||[]){
      if(row.paddle_checked_at&&Date.now()-Date.parse(row.paddle_checked_at)<=600000)continue;
      try{
        const rr=await fetch(paddleApiBase(env)+'/subscriptions/'+encodeURIComponent(row.provider_subscription_id),{headers:{'Authorization':'Bearer '+paddleApiKey(env),'Paddle-Version':'1','Accept':'application/json'}});
        const jj=await rr.json();
        if(!rr.ok||!jj?.data)continue;
        const sc=jj.data.scheduled_change||{};
        const periodEnd=jj.data.current_billing_period?.ends_at||null;
        await env.KLYPZA_DB.prepare("UPDATE subscriptions SET status=?,current_period_end=COALESCE(?,current_period_end),scheduled_change_action=?,scheduled_change_effective_at=?,paddle_checked_at=CURRENT_TIMESTAMP WHERE provider='paddle' AND provider_subscription_id=?").bind(String(jj.data.status||'unknown'),periodEnd,sc.action||null,sc.effective_at||null,row.provider_subscription_id).run();
      }catch(syncErr){console.error('PADDLE_SUBSCRIPTION_SYNC',String(syncErr));}
    }
  }
  let access=await getAccountAccess(user,env);
  const subscription=dashboardPaidSubscription(access);
  const effectivePlan=access.plan;
  if(subscription?.provider==='paddle'&&String(user.plan||'free').toLowerCase()!==effectivePlan)await env.KLYPZA_DB.prepare('UPDATE users SET plan=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(effectivePlan,user.id).run();
  const limits=access.trialExpired?{daily:0,batch:0}:planLimits(effectivePlan);
  const used=Number(usedRow?.used||0),safeUser=publicUser(user);
  safeUser.plan=effectivePlan;safeUser.credits=Math.max(0,limits.daily-used);
  return json({user:safeUser,plan:effectivePlan,trial:access.trial,access:{canDownload:access.canDownload,trialExpired:access.trialExpired},quota:{dailyLimit:limits.daily,maxBatch:limits.batch,usedToday:used,remaining:Math.max(0,limits.daily-used),resetsAt:'00:00 UTC'},downloads,transactions,subscription:subscription||null});
}
async function quotaLimitResponse(user,env,batchId){
 const limits=planLimits(user.plan),day=utcDate(),now=Date.now();
 const batch=await env.KLYPZA_DB.prepare('SELECT max_videos FROM download_batches WHERE id=? AND user_id=?').bind(batchId,user.id).first();
 if(!batch)return json({error:'invalid_batch',message:'This download batch is invalid. Start a new batch.'},400);
 const [du,dp,bu,bp]=await Promise.all([
  env.KLYPZA_DB.prepare('SELECT COUNT(*) AS n FROM usage_events WHERE user_id=? AND usage_date=?').bind(user.id,day).first(),
  env.KLYPZA_DB.prepare("SELECT COUNT(*) AS n FROM pending_downloads WHERE user_id=? AND status IN ('ready','pending','streaming') AND expires_at>?").bind(user.id,now).first(),
  env.KLYPZA_DB.prepare('SELECT COUNT(*) AS n FROM usage_events WHERE user_id=? AND batch_id=?').bind(user.id,batchId).first(),
  env.KLYPZA_DB.prepare("SELECT COUNT(*) AS n FROM pending_downloads WHERE user_id=? AND batch_id=? AND status IN ('ready','pending','streaming') AND expires_at>?").bind(user.id,batchId,now).first()
 ]);
 const daily=Number(du?.n||0)+Number(dp?.n||0),batchUsed=Number(bu?.n||0)+Number(bp?.n||0);
 if(daily>=limits.daily)return json({error:'daily_limit_reached',message:'Your daily download quota has been used up. It resets at 00:00 UTC.',limit:limits.daily,used:daily},429);
 if(batchUsed>=Number(batch.max_videos))return json({error:'batch_limit_reached',message:'This batch has reached its '+batch.max_videos+'-video limit. Start a new batch to continue.',limit:Number(batch.max_videos),used:batchUsed},429);
 return json({error:'quota_unavailable',message:'Klypza could not reserve this download. Please start a new batch and try again.'},429);
}
export async function createPendingDownload(user,env,platform,sourceUrl,title,batchId){
 const id=crypto.randomUUID(),limits=planLimits(user.plan),now=Date.now(),expires=now+3600000,day=utcDate();
 const sql="INSERT INTO pending_downloads(id,user_id,batch_id,platform,source_url,title,status,expires_at) SELECT ?,?,?,?,?,?,'ready',? WHERE ((SELECT COUNT(*) FROM usage_events WHERE user_id=? AND usage_date=?) + (SELECT COUNT(DISTINCT source_url) FROM pending_downloads WHERE user_id=? AND status IN ('ready','pending','streaming') AND expires_at>?) < ? AND (SELECT COUNT(*) FROM usage_events WHERE user_id=? AND batch_id=?) + (SELECT COUNT(DISTINCT source_url) FROM pending_downloads WHERE user_id=? AND batch_id=? AND status IN ('ready','pending','streaming') AND expires_at>?) < (SELECT max_videos FROM download_batches WHERE id=? AND user_id=?) OR EXISTS(SELECT 1 FROM pending_downloads WHERE user_id=? AND batch_id=? AND source_url=? AND status IN ('ready','pending','streaming') AND expires_at>?))";
 const r=await env.KLYPZA_DB.prepare(sql).bind(id,user.id,batchId,platform,sourceUrl,String(title||'').slice(0,200),expires,user.id,day,user.id,now,limits.daily,user.id,batchId,user.id,batchId,now,batchId,user.id,user.id,batchId,sourceUrl,now).run();return r.meta?.changes===1?id:null;
}
export async function updatePendingDownloadTitle(user,env,id,title){
 const safeTitle=String(title||'').slice(0,200),now=Date.now();
 const result=await env.KLYPZA_DB.prepare("UPDATE pending_downloads SET title=? WHERE id=? AND user_id=? AND status='ready' AND expires_at>?").bind(safeTitle,id,user.id,now).run();
 return result.meta?.changes===1;
}
export async function activatePendingDownload(user,env,id){
 const limits=planLimits(user.plan),day=utcDate(),now=Date.now();
 const sql="UPDATE pending_downloads SET status='pending' WHERE id=? AND user_id=? AND status='ready' AND expires_at>? AND (SELECT COUNT(*) FROM usage_events WHERE user_id=? AND usage_date=?) + (SELECT COUNT(*) FROM pending_downloads WHERE user_id=? AND id<>? AND status IN ('pending','streaming') AND expires_at>?) < ? AND (SELECT COUNT(*) FROM usage_events WHERE user_id=? AND batch_id=(SELECT batch_id FROM pending_downloads WHERE id=? AND user_id=?)) + (SELECT COUNT(*) FROM pending_downloads WHERE user_id=? AND batch_id=(SELECT batch_id FROM pending_downloads WHERE id=? AND user_id=?) AND id<>? AND status IN ('pending','streaming') AND expires_at>?) < (SELECT max_videos FROM download_batches WHERE id=(SELECT batch_id FROM pending_downloads WHERE id=? AND user_id=?) AND user_id=?)";
 const r=await env.KLYPZA_DB.prepare(sql).bind(id,user.id,now,user.id,day,user.id,id,now,limits.daily,user.id,id,user.id,user.id,id,user.id,id,now,id,user.id,user.id).run();
 return Number(r.meta?.changes||0)===1;
}

export async function cancelPendingDownload(user,env,id){
 await env.KLYPZA_DB.prepare("UPDATE pending_downloads SET status='cancelled' WHERE id=? AND user_id=? AND status IN ('ready','pending','streaming')").bind(id,user.id).run();
}

export async function claimPendingDownload(env,userId,id,now=Date.now()){
 // Start a fresh one-hour lease when the stream is claimed. This prevents
 // scheduled expiry cleanup from deleting an active transfer near its end.
 const leaseExpires=now+3600000;
 const result=await env.KLYPZA_DB.prepare("UPDATE pending_downloads SET status='streaming',expires_at=? WHERE id=? AND user_id=? AND status='pending' AND expires_at>?").bind(leaseExpires,id,userId,now).run();
 return Number(result.meta?.changes||0)===1;
}

export function finalizeOnStreamCompletion(body,onComplete,onCancel=async()=>{}) {
 const reader=body.getReader();
 let settled=false;
 return new ReadableStream({
  async pull(controller){
   try{
    const part=await reader.read();
    if(part.done){
     const completed=await onComplete();
     if(completed===false)throw new Error('Download could not be finalized');
     settled=true;
     controller.close();
     return;
    }
    controller.enqueue(part.value);
   }catch(error){
    if(!settled){settled=true;try{await onCancel(error);}catch{}}
    controller.error(error);
   }
  },
  async cancel(reason){
   if(settled)return;
   settled=true;
   try{await reader.cancel(reason);}finally{await onCancel(reason);}
  },
 });
}

export async function consumePendingDownload(user,env,id){
 const p=await env.KLYPZA_DB.prepare('SELECT * FROM pending_downloads WHERE id=? AND user_id=?').bind(id,user.id).first();if(!p||p.status!=='streaming'||Number(p.expires_at)<=Date.now())return false;
 const limits=planLimits(user.plan),day=utcDate(),now=Date.now();
 const batch=await env.KLYPZA_DB.batch([
 env.KLYPZA_DB.prepare("INSERT OR IGNORE INTO usage_events(id,user_id,batch_id,usage_date,platform,source_url,title) SELECT id,user_id,batch_id,?,platform,source_url,title FROM pending_downloads WHERE id=? AND user_id=? AND status='streaming' AND expires_at>? AND (SELECT COUNT(*) FROM usage_events WHERE user_id=? AND usage_date=?) + (SELECT COUNT(*) FROM pending_downloads WHERE user_id=? AND status IN ('pending','streaming') AND id<>? AND expires_at>?) < ? AND (SELECT COUNT(*) FROM usage_events WHERE user_id=? AND batch_id=?) + (SELECT COUNT(*) FROM pending_downloads WHERE user_id=? AND batch_id=? AND status IN ('pending','streaming') AND id<>? AND expires_at>?) < (SELECT max_videos FROM download_batches WHERE id=? AND user_id=?)").bind(day,id,user.id,now,user.id,day,user.id,id,now,limits.daily,user.id,p.batch_id,user.id,p.batch_id,id,now,p.batch_id,user.id),
 env.KLYPZA_DB.prepare("UPDATE pending_downloads SET status='completed',completed_at=CURRENT_TIMESTAMP WHERE id=? AND user_id=? AND status='streaming' AND EXISTS(SELECT 1 FROM usage_events WHERE id=? AND user_id=?)").bind(id,user.id,id,user.id),
 env.KLYPZA_DB.prepare("INSERT INTO credit_transactions(id,user_id,amount,balance_after,reason,reference_id) SELECT ?,?,-1,MAX(0,?-(SELECT COUNT(*) FROM usage_events WHERE user_id=? AND usage_date=?)),'video_download',? WHERE EXISTS(SELECT 1 FROM usage_events WHERE id=? AND user_id=?) AND NOT EXISTS(SELECT 1 FROM credit_transactions WHERE reference_id=?)").bind(crypto.randomUUID(),user.id,limits.daily,user.id,day,id,id,user.id,id),
 env.KLYPZA_DB.prepare("INSERT OR IGNORE INTO downloads(id,user_id,platform,source_url,title,credits_used,status) SELECT id,user_id,platform,source_url,title,1,'completed' FROM pending_downloads WHERE id=? AND user_id=? AND EXISTS(SELECT 1 FROM usage_events WHERE id=? AND user_id=?)").bind(id,user.id,id,user.id)
 ]);return Number(batch[0]?.meta?.changes||0)===1;
}

async function handleDownloadComplete(request,env){
 let user=await getSessionUser(request,env);
 if(!user)return json({error:'login_required'},401);
 if(Number(user.email_verified)!==1)return json({error:'email_not_verified',message:'Verify your email address before completing downloads.'},403);
 const access=await getAccountAccess(user,env);
 if(!access.canDownload)return json({error:'trial_expired',message:'Your free trial has ended. Choose a paid Klypza plan to continue downloading.'},402);
 let body;
 try{body=await request.json()}catch{return json({error:'bad_request'},400)}
 const id=String(body?.id||'');
 if(!/^[0-9a-f-]{36}$/i.test(id))return json({error:'invalid_download'},400);
 user={...user,plan:access.plan};
 const completed=await consumePendingDownload(user,env,id);
 if(!completed){
  const current=await env.KLYPZA_DB.prepare('SELECT status FROM pending_downloads WHERE id=? AND user_id=?').bind(id,user.id).first();
  if(current?.status==='completed')return json({ok:true,alreadyCompleted:true});
  return json({error:'quota_unavailable',message:'Daily quota or batch limit has been reached.'},429);
 }
 const day=utcDate(),limits=planLimits(user.plan);
 const after=await env.KLYPZA_DB.prepare('SELECT COUNT(*) AS used FROM usage_events WHERE user_id=? AND usage_date=?').bind(user.id,day).first();
 return json({ok:true,usedToday:Number(after?.used||0),remaining:Math.max(0,limits.daily-Number(after?.used||0))});
}

export function escapeHtml(value){return String(value??'').replace(/[&<>\"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c]));}
export function expiredPaidHistoryCutoff(subscription,now=Date.now()){
  if(!subscription||String(subscription.provider||'').toLowerCase()!=='paddle')return null;
  const status=String(subscription.status||'').toLowerCase();
  if(!['active','canceled','cancelled','paused','past_due','expired','ended','inactive'].includes(status))return null;
  const end=Date.parse(subscription.current_period_end||'');
  if(!Number.isFinite(end)||end>now)return null;
  return new Date(end).toISOString();
}

export async function purgeExpiredPaidHistory(env){
  if(!env.KLYPZA_DB)return;
  const now=new Date().toISOString();
  const rows = await env.KLYPZA_DB.prepare(`
    WITH expired_accounts AS (
      SELECT s.user_id, MAX(s.current_period_end) AS current_period_end, MAX(s.status) AS status
      FROM subscriptions s
      WHERE s.provider='paddle'
        AND s.current_period_end IS NOT NULL
        AND lower(s.status) IN ('active','canceled','cancelled','paused','past_due','expired','ended','inactive')
        AND date(s.current_period_end,'+1 day')<=date(?)
        AND NOT EXISTS (
          SELECT 1 FROM subscriptions a
          WHERE a.user_id=s.user_id AND a.provider='paddle' AND a.id<>s.id
            AND lower(a.status) IN ('active','trialing','past_due')
            AND (a.current_period_end IS NULL OR datetime(a.current_period_end)>datetime(?))
        )
      GROUP BY s.user_id
    )
    SELECT e.user_id, e.current_period_end, e.status
    FROM expired_accounts e
    WHERE EXISTS (SELECT 1 FROM downloads d WHERE d.user_id=e.user_id AND datetime(d.created_at)<=datetime(e.current_period_end))
       OR EXISTS (SELECT 1 FROM credit_transactions c WHERE c.user_id=e.user_id AND datetime(c.created_at)<=datetime(e.current_period_end))
       OR EXISTS (SELECT 1 FROM usage_events u WHERE u.user_id=e.user_id AND u.usage_date<=date(e.current_period_end))
       OR EXISTS (
         SELECT 1 FROM download_batches b
         WHERE b.user_id=e.user_id AND datetime(b.created_at)<=datetime(e.current_period_end)
           AND NOT EXISTS (SELECT 1 FROM pending_downloads p WHERE p.batch_id=b.id)
           AND NOT EXISTS (SELECT 1 FROM usage_events u WHERE u.batch_id=b.id)
       )
    ORDER BY e.current_period_end ASC, e.user_id ASC
    LIMIT 100
  `).bind(now, now).all();
  for(const row of rows.results||[]){
    const cutoff=expiredPaidHistoryCutoff({provider:'paddle',status:row.status,current_period_end:row.current_period_end});
    if(!cutoff)continue;
    await env.KLYPZA_DB.batch([
      env.KLYPZA_DB.prepare('DELETE FROM downloads WHERE user_id=? AND datetime(created_at)<=datetime(?)').bind(row.user_id,cutoff),
      env.KLYPZA_DB.prepare('DELETE FROM credit_transactions WHERE user_id=? AND datetime(created_at)<=datetime(?)').bind(row.user_id,cutoff),
      env.KLYPZA_DB.prepare('DELETE FROM usage_events WHERE user_id=? AND usage_date<=date(?)').bind(row.user_id,cutoff),
      env.KLYPZA_DB.prepare('DELETE FROM download_batches WHERE user_id=? AND datetime(created_at)<=datetime(?) AND NOT EXISTS(SELECT 1 FROM pending_downloads p WHERE p.batch_id=download_batches.id) AND NOT EXISTS(SELECT 1 FROM usage_events u WHERE u.batch_id=download_batches.id)').bind(row.user_id,cutoff)
    ]);
  }
}

async function purgeExpiredOperationalRows(env){
  if(!env.KLYPZA_DB)return;
  const now=new Date().toISOString(),nowMs=Date.now();
  await env.KLYPZA_DB.batch([
    env.KLYPZA_DB.prepare('CREATE INDEX IF NOT EXISTS idx_email_verification_expiry ON email_verification_tokens(expires_at)'),
    env.KLYPZA_DB.prepare('CREATE INDEX IF NOT EXISTS idx_password_reset_expiry ON password_reset_tokens(expires_at)'),
    env.KLYPZA_DB.prepare('CREATE INDEX IF NOT EXISTS idx_pending_downloads_expiry ON pending_downloads(CAST(expires_at AS INTEGER))'),
    env.KLYPZA_DB.prepare('CREATE INDEX IF NOT EXISTS idx_pending_downloads_batch_status ON pending_downloads(user_id,batch_id,status,expires_at)'),
    env.KLYPZA_DB.prepare('CREATE UNIQUE INDEX IF NOT EXISTS idx_credit_transactions_reference ON credit_transactions(reference_id) WHERE reference_id IS NOT NULL'),
    env.KLYPZA_DB.prepare('CREATE INDEX IF NOT EXISTS idx_auth_login_attempts_expiry ON auth_login_attempts(datetime(window_started_at))'),
    env.KLYPZA_DB.prepare('DELETE FROM sessions WHERE expires_at<=?').bind(now),
    env.KLYPZA_DB.prepare('DELETE FROM email_verification_tokens WHERE expires_at<=?').bind(now),
    env.KLYPZA_DB.prepare('DELETE FROM password_reset_tokens WHERE expires_at<=?').bind(now),
    env.KLYPZA_DB.prepare('DELETE FROM pending_downloads WHERE CAST(expires_at AS INTEGER)<=?').bind(nowMs),
    env.KLYPZA_DB.prepare("DELETE FROM auth_login_attempts WHERE datetime(window_started_at)<=datetime(?,'-1 day')").bind(now)
  ]);
}

async function notifyExpiredTrials(env){
  if(!env.KLYPZA_DB||!env.RESEND_API_KEY)return;
  await env.KLYPZA_DB.prepare("CREATE TABLE IF NOT EXISTS trial_notifications (user_id TEXT NOT NULL, notification_type TEXT NOT NULL, sent_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(user_id,notification_type))").run();
  const now=new Date().toISOString();
  const rows=await env.KLYPZA_DB.prepare("SELECT s.id AS trial_id,s.user_id,u.email,u.display_name FROM subscriptions s JOIN users u ON u.id=s.user_id LEFT JOIN subscriptions p ON p.user_id=s.user_id AND p.provider='paddle' AND p.status IN ('active','trialing','past_due') AND (p.status!='past_due' OR p.current_period_end>?) LEFT JOIN trial_notifications n ON n.user_id=s.user_id AND n.notification_type='trial_expired' WHERE s.provider='klypza_trial' AND s.status='trialing' AND s.current_period_end<=? AND p.id IS NULL AND n.user_id IS NULL ORDER BY s.current_period_end ASC LIMIT 100").bind(now,now).all();
  for(const user of rows.results||[]){
    const name=String(user.display_name||'there').trim().slice(0,80)||'there';
    const safeName=escapeHtml(name);
    const link='https://klypza.web.id/plans';
    try{
      const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{authorization:'Bearer '+env.RESEND_API_KEY,'content-type':'application/json'},body:JSON.stringify({
        from:'Klypza <verify@klypza.web.id>',to:[user.email],subject:'Your Klypza free trial has ended',
        html:'<div style="font-family:Arial,sans-serif;max-width:560px;margin:32px auto;padding:28px;color:#111936;border:1px solid #e5e8f2;border-radius:18px"><h1>Your free trial has ended</h1><p>Hello '+safeName+',</p><p>Your 7-day Klypza trial has ended. Downloads are now paused, but your account and download history remain available.</p><p>Continue with the Weekly plan for <strong>$1 per week</strong> (25 downloads per day, up to 5 videos per batch), or choose Standard or Premium.</p><p style="margin:26px 0"><a href="'+link+'" style="display:inline-block;padding:13px 20px;background:#2878f0;color:#fff;text-decoration:none;border-radius:10px;font-weight:bold">View subscription plans</a></p><p style="color:#64708a;font-size:13px">Klypza · klypza.web.id</p></div>',
        text:'Hello '+name+',\nYour 7-day Klypza trial has ended and downloads are paused. Continue with Weekly for $1/week (25 videos/day, 5 per batch), or choose Standard or Premium: '+link
      })});
      if(!response.ok){console.error('KLYPZA_TRIAL_EXPIRY_EMAIL',response.status,await response.text());continue;}
      await env.KLYPZA_DB.batch([
        env.KLYPZA_DB.prepare("INSERT OR IGNORE INTO trial_notifications(user_id,notification_type) VALUES(?,'trial_expired')").bind(user.user_id),
        env.KLYPZA_DB.prepare("UPDATE subscriptions SET status='expired',updated_at=CURRENT_TIMESTAMP WHERE id=? AND provider='klypza_trial' AND status='trialing'").bind(user.trial_id)
      ]);
    }catch(err){console.error('KLYPZA_TRIAL_EXPIRY_EMAIL',String(err));}
  }
}


function webAnalyticsTag(env){
  const token=String(env.CF_WEB_ANALYTICS_TOKEN||'');
  return /^[a-f0-9]{32}$/i.test(token)?'<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon=\'{"token":"'+token+'"}\'></script>':'';
}

function publicDownloaderPage(env,path='/'){
  const page=downloaderPages[path];
  const title=page?.title||'Free Social Video Downloader';
  const description=page?.description||'Save supported public videos from TikTok, Instagram Reels, Facebook Reels, YouTube Shorts and Pinterest without an account.';
  const canonical='https://klypza.web.id'+path;
  const platform=page?.platform||'TikTok';
  const platformLinks=Object.values(downloaderPages).filter(tool=>tool.path!==path).map(
    tool=>'<a href="'+tool.path+'">'+tool.title+'</a>'
  ).join('');
  const guide=page?[
    '<h2>How to use the '+page.title+'</h2><p>'+page.copy+'</p>',
    '<h2>Supported links and limitations</h2><p>'+page.limits+'</p>',
    '<h2>When a link does not work</h2><p>'+page.help+'</p>',
    '<p>For other errors, check that the original post still opens publicly in your browser. See <a href="/faq">common questions</a> or <a href="/contact">contact Klypza</a>.</p>'
  ].join(''):'';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | Klypza</title><meta name="description" content="${description}"><meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="${canonical}"><meta property="og:type" content="website"><meta property="og:site_name" content="Klypza"><meta property="og:url" content="${canonical}"><meta property="og:title" content="${title} | Klypza"><meta property="og:description" content="${description}"><link rel="icon" href="/klypza-mark.svg" type="image/svg+xml"><link rel="stylesheet" href="/downloader.css?v=7"></head><body>
  <header><div class="nav"><a class="brand" href="/"><img src="/klypza-mark.svg" width="36" height="36" alt="">Klypza</a><nav aria-label="Main navigation"><a href="/how-it-works">Help</a><a href="/faq">FAQ</a><a href="/supported-platforms">Platforms</a><a href="/about">About</a></nav></div></header>
  <section class="hero"><span class="hero-mark"><img src="/klypza-mark.svg" width="48" height="48" alt=""></span><h1>${page?title:'Download supported public videos, one link at a time.'}</h1><p>${page?description:'No account or subscription. Choose a platform and paste one public video link.'}</p></section>
  <main class="wrap"><section class="tool" id="downloader"><h2>Video downloader</h2><noscript><p>Enable JavaScript in your browser to process and download a video.</p></noscript><div class="platforms" id="platforms"><button class="platform${platform==='TikTok'?' active':''}" aria-pressed="${platform==='TikTok'}" data-platform="TikTok">TikTok</button><button class="platform${platform==='Instagram'?' active':''}" aria-pressed="${platform==='Instagram'}" data-platform="Instagram">Instagram</button><button class="platform${platform==='Facebook'?' active':''}" aria-pressed="${platform==='Facebook'}" data-platform="Facebook">Facebook</button><button class="platform${platform==='YouTube'?' active':''}" aria-pressed="${platform==='YouTube'}" data-platform="YouTube">YouTube Shorts</button><button class="platform${platform==='Pinterest'?' active':''}" aria-pressed="${platform==='Pinterest'}" data-platform="Pinterest">Pinterest</button></div>
  <label for="videoUrl">Public video link</label><input id="videoUrl" type="url" inputmode="url" maxlength="2000" placeholder="https://..." autocomplete="off"><button id="process" type="button">Process video</button><div class="status" id="status" role="status"></div><div class="result" id="result"></div><p class="legal">Only save videos you own or have permission to download. Copyright remains with the original creator, and each platform’s terms apply.</p></section>
<script>
(function(){
  [
    {id:'monetag-inpage',zone:'12250392'},
    {id:'monetag-secondary',zone:'12312106'}
  ].forEach(function(placement){
    if(document.getElementById(placement.id))return;
    var script=document.createElement('script');
    script.id=placement.id;
    script.dataset.zone=placement.zone;
    script.src='https://nap5k.com/tag.min.js';
    script.async=true;
    document.body.appendChild(script);
  });
})();
(function(){var selected='${platform}',busy=false,timer=null,retryUntil=0;var input=document.getElementById('videoUrl'),status=document.getElementById('status'),result=document.getElementById('result'),process=document.getElementById('process');
function resetResult(){
  if(timer){clearInterval(timer);timer=null}
  result.replaceChildren();
  status.textContent='';
}
function clearDownloadWait(){
  if(timer){clearInterval(timer);timer=null}
  result.querySelector('.cancel-download')?.remove();
  result.querySelectorAll('button.download').forEach(function(control){control.disabled=false});
}
input.addEventListener('input',resetResult);
document.querySelectorAll('.platform').forEach(function(b){b.onclick=function(){if(busy)return;resetResult();selected=b.dataset.platform;document.querySelectorAll('.platform').forEach(function(x){x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});input.placeholder=selected==='YouTube'?'https://youtube.com/shorts/…':'https://…';input.focus();}});
result.addEventListener('click',function(event){
  if(event.target.closest('.cancel-download')){
    clearDownloadWait();
    status.textContent='Download cancelled. Your video is still ready.';
    result.querySelector('button.download')?.focus();
    return;
  }
  var button=event.target.closest('button.download');
  if(!button||timer)return;
  function linkExpired(){
    var expires=Number(new URL(button.dataset.file,window.location.origin).searchParams.get('e'));
    return expires>0&&Date.now()+1000>=expires;
  }
  function showExpired(){
    clearDownloadWait();
    result.replaceChildren();
    status.textContent='This download link has expired. Select Process video to get a new link.';
    process.focus();
  }
  if(linkExpired()){showExpired();return}
  result.querySelectorAll('button').forEach(function(control){control.disabled=true});
  var cancel=document.createElement('button');
  cancel.type='button';
  cancel.className='cancel-download';
  cancel.textContent='Cancel download';
  result.append(cancel);
  cancel.focus();
  var deadline=Date.now()+10000;
  function tick(){
    if(linkExpired()){showExpired();return}
    var remaining=Math.ceil((deadline-Date.now())/1000);
    if(remaining>0){status.textContent='Download starts in '+remaining+' seconds.';return}
    clearDownloadWait();
    status.textContent='Starting download…';
    window.location.assign(button.dataset.file);
  }
  timer=setInterval(tick,250);
  tick();
});
input.addEventListener('keydown',function(event){
  if(event.key==='Enter'&&!event.isComposing){
    event.preventDefault();
    process.click();
  }
});
process.onclick=async function(){
  if(busy)return;
  if(Date.now()<retryUntil){
    status.textContent='Please wait '+Math.ceil((retryUntil-Date.now())/1000)+' seconds before processing another video.';
    return;
  }
  var url=input.value.trim();
  if(!url){status.textContent='Paste one public video link first.';input.focus();return}
  clearDownloadWait();
  busy=true;
  process.disabled=true;
  input.disabled=true;
  document.querySelectorAll('.platform').forEach(function(button){button.disabled=true});
  result.replaceChildren();
  status.textContent='Processing video…';
  try{
    var response=await fetch('/api/public/download?url='+encodeURIComponent(url)+'&platform='+encodeURIComponent(selected),{headers:{Accept:'application/json'},signal:AbortSignal.timeout(35000)});
    if(response.status===429||response.status===503){
      var retryAfter=response.headers.get('Retry-After');
      if(retryAfter){
        var retryTime=/^[0-9]+$/.test(retryAfter)?Date.now()+Number(retryAfter)*1000:Date.parse(retryAfter);
        if(Number.isFinite(retryTime)&&retryTime>Date.now())retryUntil=retryTime;
      }
    }
    var data;
    try{data=await response.json()}catch{
      throw Error('The service returned an unreadable response. Please try again shortly.');
    }
    if(!response.ok)throw Error(data.message||'The video could not be processed.');
    var items=Array.isArray(data.items)?data.items.filter(function(item){
      return typeof item.file==='string'&&item.file.startsWith('/api/public/file?');
    }):[];
    if(!items.length)throw Error('No downloadable video was found. Check that the link opens a public video, then try again.');
    var title=document.createElement('h3');
    title.textContent=data.title||'Video';
    result.append(title);
    items.forEach(function(item){
      var row=document.createElement('div');
      row.className='item';
      var button=document.createElement('button');
      button.type='button';
      button.className='download';
      button.dataset.file=item.file;
      button.textContent=data.platform==='YouTube'&&item.quality?'Download '+item.quality:'Download';
      row.append(button);
      result.append(row);
    });
    status.textContent='Video ready.';
  }catch(error){
    if(error.name==='TimeoutError'||error.name==='AbortError'){
      status.textContent='Processing took too long. Please try again shortly.';
    }else if(error instanceof TypeError){
      status.textContent='Could not connect to the video service. Check your connection and try again.';
    }else{
      status.textContent=error.message||'Unable to process this link.';
    }
  }finally{
    busy=false;
    process.disabled=false;
    input.disabled=false;
    document.querySelectorAll('.platform').forEach(function(button){button.disabled=false});
  }
};
})();</script>
<aside class="banner-ad" aria-label="Advertisement">
<p>Advertisement</p>
<div class="banner-ad-frame">
<script>
atOptions = {
  'key': '942f25757d811f0dd3040f6a7bb790ba',
  'format': 'iframe',
  'height': 250,
  'width': 300,
  'params': {}
};
</script>
<script data-cfasync="false" src="https://bellnewyork.org/22/942f25757d811f0dd3040f6a7bb790ba"></script>
</div>
</aside>
  <section class="info">${guide||'<h2>How it works</h2><p>Choose TikTok, Instagram, Facebook, YouTube Shorts or Pinterest. Paste one direct public video post URL and process it. Choose a quality for YouTube Shorts when available. Press Download to start the 10-second countdown. Private, restricted, profile and unsupported links cannot be processed.</p><p><a href="/how-it-works">Read the help guide</a> or <a href="/faq">common questions</a>.</p>'}</section><section class="info"><h2>Explore download tools</h2><nav class="tool-links" aria-label="Download tools">${platformLinks}</nav><p><a href="/free-video-download-guide">Free video download guide</a></p></section><footer class="legal"><a href="/privacy-policy">Privacy</a> · <a href="/terms">Terms</a> · <a href="/copyright">Copyright</a> · <a href="/takedown">Report content</a> · <a href="/contact">Contact</a></footer></main>

</body></html>`.replace('</head>',webAnalyticsTag(env)+'</head>');
}

function englishDownloadGuide(env) {
  const canonical='https://klypza.web.id/free-video-download-guide';
  const title='Free Video Download Guide | Klypza';
  const description='Learn how to save supported public videos from TikTok, Instagram Reels, Facebook Reels, YouTube Shorts and Pinterest without an account.';
  const links=Object.values(downloaderPages).map(page=>'<li><a href="'+page.path+'">'+page.title+'</a></li>').join('');
  const html=`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${canonical}">
<link rel="icon" href="/klypza-mark.svg" type="image/svg+xml">
<link rel="stylesheet" href="/downloader.css?v=5">
${webAnalyticsTag(env)}
</head>
<body>
<header><div class="nav"><a class="brand" href="/"><img src="/klypza-mark.svg" width="36" height="36" alt="">Klypza</a></div></header>
<main class="guide">
<section class="info">
<h1>How to download videos for free</h1>
<p>${description}</p>
<p><a class="download" href="/#downloader">Open the video downloader</a></p>
<h2>Download a video from a link</h2>
<ol>
<li>Open the public video and copy its link from the Share menu or the address bar.</li>
<li>Open the downloader, choose your platform, paste one link, then select <strong>Process video</strong>.</li>
<li>Select <strong>Download</strong> to start the 10-second countdown. For YouTube Shorts, choose an available quality.</li>
</ol>
<h2>Choose a downloader by platform</h2>
<ul>${links}</ul>
<p>For Facebook Reels, choose Facebook in the main downloader.</p>
<h2>Why did my link fail?</h2>
<p>Check that the link opens a public video directly. Profile pages, private posts and deleted videos may fail. For YouTube, use a direct link with the <code>/shorts/</code> path.</p>
<h2>Will the video have a watermark?</h2>
<p>Klypza saves the file available from the source, including any watermark it contains.</p>
<p>Only download videos you own or have permission to save. <a href="/copyright">Read the Klypza copyright policy</a>.</p>
</section></main>
</body></html>`;
  return new Response(html,{headers:securityHeaders({'content-type':'text/html; charset=utf-8','cache-control':'no-cache'})});
}

function ensurePublicSchema(env) {
  if (publicSchemaReady.has(env.KLYPZA_DB)) return publicSchemaReady.get(env.KLYPZA_DB);
  const ready = env.KLYPZA_DB.batch([
    env.KLYPZA_DB.prepare("CREATE TABLE IF NOT EXISTS public_request_limits (visitor_hash TEXT NOT NULL, window_start INTEGER NOT NULL, requests INTEGER NOT NULL DEFAULT 1, PRIMARY KEY(visitor_hash,window_start))"),
    env.KLYPZA_DB.prepare("CREATE TABLE IF NOT EXISTS public_daily_stats (day TEXT NOT NULL, platform TEXT NOT NULL, visitors INTEGER NOT NULL DEFAULT 0, processing_attempts INTEGER NOT NULL DEFAULT 0, successful_downloads INTEGER NOT NULL DEFAULT 0, failed_downloads INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(day,platform))"),
    env.KLYPZA_DB.prepare("CREATE TABLE IF NOT EXISTS public_daily_visitors (day TEXT NOT NULL, visitor_hash TEXT NOT NULL, PRIMARY KEY(day,visitor_hash))")
  ]).then(()=>env.KLYPZA_DB.prepare("CREATE INDEX IF NOT EXISTS idx_public_request_limits_window ON public_request_limits(window_start)").run()).catch(error => { publicSchemaReady.delete(env.KLYPZA_DB); throw error; });
  publicSchemaReady.set(env.KLYPZA_DB,ready);
  return ready;
}

async function recordPublicVisit(request,env) {
  if (!env.KLYPZA_DB || !env.SAVEAPI_KEY) return;
  try {
    await ensurePublicSchema(env);
    const ip=request.headers.get('CF-Connecting-IP');
    if (!ip) return;
    const day=new Date().toISOString().slice(0,10);
    const hash=await hmac(env.SAVEAPI_KEY,day+':'+ip);
    // D1 batch is transactional. changes() refers to the preceding insert.
    await env.KLYPZA_DB.batch([
      env.KLYPZA_DB.prepare("INSERT OR IGNORE INTO public_daily_visitors(day,visitor_hash) VALUES(?,?)").bind(day,hash),
      env.KLYPZA_DB.prepare("INSERT INTO public_daily_stats(day,platform,visitors) SELECT ?,'all',1 WHERE changes()>0 ON CONFLICT(day,platform) DO UPDATE SET visitors=visitors+1").bind(day)
    ]);
  } catch(error) { console.error('PUBLIC_ANALYTICS_ERROR',String(error)); }
}

async function recordPublicAttempt(env,request,url,status) {
  if (!env.KLYPZA_DB) return;
  try {
    await ensurePublicSchema(env);
    const day=new Date().toISOString().slice(0,10), platform=String(url.searchParams.get('platform')||'unknown');
    const name=['TikTok','Instagram','Facebook','YouTube','Pinterest'].includes(platform)?platform:'unknown';
    await env.KLYPZA_DB.prepare("INSERT INTO public_daily_stats(day,platform,processing_attempts,failed_downloads) VALUES(?,?,1,?) ON CONFLICT(day,platform) DO UPDATE SET processing_attempts=processing_attempts+1,failed_downloads=failed_downloads+excluded.failed_downloads").bind(day,name,status>=400?1:0).run();
  } catch(error) { console.error('PUBLIC_ANALYTICS_ERROR',String(error)); }
}

async function recordPublicDownload(env,platform) {
  if (!env.KLYPZA_DB) return;
  try {
    await ensurePublicSchema(env);
    await env.KLYPZA_DB.prepare("INSERT INTO public_daily_stats(day,platform,successful_downloads) VALUES(?,?,1) ON CONFLICT(day,platform) DO UPDATE SET successful_downloads=successful_downloads+1").bind(new Date().toISOString().slice(0,10),platform).run();
  } catch(error) { console.error('PUBLIC_ANALYTICS_ERROR',String(error)); }
}

async function purgePublicSecurityRows(env) {
  if (!env.KLYPZA_DB) return;
  await ensurePublicSchema(env);
  await env.KLYPZA_DB.batch([
    env.KLYPZA_DB.prepare("DELETE FROM public_request_limits WHERE window_start<?").bind(Date.now()-86400000),
    env.KLYPZA_DB.prepare("DELETE FROM public_daily_visitors WHERE day<?").bind(new Date(Date.now()-2*86400000).toISOString().slice(0,10))
  ]);
}

async function publicRateLimit(request,env){
  if(!env.KLYPZA_DB)return {ok:false,retryAfter:60};
  const ip=String(request.headers.get('CF-Connecting-IP')||'unknown');
  if(ip==='unknown')return {ok:false,retryAfter:60};
  const fingerprint=await hmac(env.SAVEAPI_KEY,ip);
  await ensurePublicSchema(env);
  const windowStart=Math.floor(Date.now()/600000)*600000;
  const row=await env.KLYPZA_DB.prepare("INSERT INTO public_request_limits(visitor_hash,window_start,requests) VALUES(?,?,1) ON CONFLICT(visitor_hash,window_start) DO UPDATE SET requests=requests+1 RETURNING requests").bind(fingerprint,windowStart).first();
  return {ok:Number(row?.requests||0)<=20,retryAfter:Math.max(1,Math.ceil((windowStart+600000-Date.now())/1000))};
}

async function handlePublicDownload(url,env,request){
  if(request.method!=='GET')return json({error:'method_not_allowed'},405,{'allow':'GET'});
  if(!env.SAVEAPI_KEY)return json({error:'not_configured',message:'The video service is temporarily unavailable.'},503);
  const target=String(url.searchParams.get('url')||'').trim();let parsed;
  try{parsed=new URL(target);if(parsed.protocol!=='https:'||parsed.username||parsed.password||parsed.port||/\s/.test(target)||target.length>2000||url.searchParams.getAll('url').length!==1)throw new Error('bad')}catch{return json({error:'bad_url',message:'Paste one complete public video URL beginning with https://'},400)}
  const platform=detectPlatform(parsed.hostname);if(!platform)return json({error:'unsupported',message:'Unsupported platform. Use TikTok, Instagram, Facebook, YouTube or Pinterest.'},400);
  if(platform==='YouTube'&&(!['youtube.com','www.youtube.com','m.youtube.com'].includes(parsed.hostname)||!/^\/shorts\/[A-Za-z0-9_-]{11}\/?$/.test(parsed.pathname))){
    return json({error:'shorts_required',message:'Klypza supports YouTube Shorts only. Paste a direct youtube.com/shorts/ link.'},422);
  }
  const path=parsed.pathname.replace(/\/+$/,'');
  const shortHost=['vt.tiktok.com','vm.tiktok.com','fb.watch','pin.it'].includes(parsed.hostname);
  const missingVideoId=(shortHost&&!path)||/^\/(reel|reels|share\/r)$/i.test(path);
  if(missingVideoId)return json({error:'incomplete_video_url',message:'This video link is incomplete. Copy the full link from the public video and try again.'},422);
  const instagramShare=platform==='Instagram'&&/^\/share\/[A-Za-z0-9_-]+\/?$/.test(parsed.pathname);
  if((!isSupportedVideoUrl(platform,parsed)&&!instagramShare)||isProfileLink(platform,parsed))return json({error:'unsupported_video_url',message:'Paste a direct supported public video post URL, not a profile page.'},422);
  const chosen=String(url.searchParams.get('platform')||'');if(chosen!==platform||url.searchParams.getAll('platform').length!==1)return json({error:'platform_mismatch',message:'The selected platform does not match this link.'},400);
  let limited;try{limited=await publicRateLimit(request,env)}catch{return json({error:'temporary_error',message:'The service is temporarily unavailable. Please try again.'},503)}
  if(!limited.ok)return json({error:'rate_limited',message:'Too many requests. Please wait a few minutes and try again.'},429,{'Retry-After':String(limited.retryAfter)});
  // Fragments are never sent upstream and must not bypass metadata reuse.
  parsed.hash='';
  const key=platform+':'+parsed.href,now=Date.now(),cached=publicPreviews.get(key);
  if(cached&&cached.expires>now)return (await cached.promise).clone();
  const promise=resolvePublicPreview(platform,parsed,env);
  for(const [cachedKey,entry] of publicPreviews){
    if(entry.expires<=now)publicPreviews.delete(cachedKey);
  }
  while(publicPreviews.size>=100){
    publicPreviews.delete(publicPreviews.keys().next().value);
  }
  publicPreviews.set(key,{expires:now+PUBLIC_PREVIEW_TTL,promise});
  promise.then(response=>{
    if(!response.ok&&publicPreviews.get(key)?.promise===promise)publicPreviews.delete(key);
  },()=>{
    if(publicPreviews.get(key)?.promise===promise)publicPreviews.delete(key);
  });
  return (await promise).clone();
}

function publicSaveApiError(data,status,retryAfter) {
  const code=String(data?.error?.code||'');
  if(status===429||['RATE_LIMITED','QUOTA_EXCEEDED'].includes(code))return json({error:'upstream_limit',message:'The video service is busy. Please try again later.'},503,retryAfter?{'Retry-After':retryAfter}:{});
  if(['PRIVATE_CONTENT','MEDIA_NOT_FOUND'].includes(code))return json({error:'unavailable',message:'This video is private, restricted or unavailable.'},422);
  if(['INVALID_URL','UNSUPPORTED_PLATFORM','INVALID_FORMAT'].includes(code))return json({error:'unsupported_video',message:'This video link or quality is not supported.'},422);
  return json({error:'upstream_error',message:'The video provider could not process this link. Please try again later.'},502);
}

async function resolvePublicPreview(platform,parsed,env){
  if(platform==='YouTube')return handlePublicYouTube(parsed,env);
  const api=new URL('https://api.saveapi.org/v1/download');api.searchParams.set('url',parsed.href);let res;
  try{res=await fetchSaveApiPreview(api,env.SAVEAPI_KEY)}catch{return json({error:'upstream_timeout',message:'The video provider did not respond. Please try again shortly.'},504)}
  let data;try{data=await res.json()}catch{return unreadableSaveApiPreview(res)}
  if(!res.ok||!data||data.success===false)return publicSaveApiError(data,res.status,res.headers.get('Retry-After'));
  const out=normalize(data);out.items=out.items.filter(x=>x.type==='video');
  // Prefer the standard TikTok variant when offered alongside the HD variant.
  if(platform==='TikTok')out.items.sort((a,b)=>Number(/\bHD\b/i.test(a.quality))-Number(/\bHD\b/i.test(b.quality)));
  out.items=out.items.slice(0,1);if(!out.items.length)return json({error:'no_video',message:'No supported public video was found.'},422);
  const expires=Date.now()+20*60*1000,items=[];
  for(let i=0;i<out.items.length;i++){const it=out.items[i],ext=guessExt(it),name=`${platform}_${slug(out.title)||'video'}_${i+1}.${ext}`;const sig=await hmac(env.SAVEAPI_KEY,`${it.url}\n${name}\n${expires}\n`);items.push({quality:it.quality||'',name,file:`/api/public/file?u=${encodeURIComponent(it.url)}&n=${encodeURIComponent(name)}&e=${expires}&s=${sig}`})}
  return json({platform,title:out.title,author:out.author,items});
}

async function handlePublicYouTube(parsed,env){
  const api=new URL('https://api.saveapi.org/v1/youtube/info');api.searchParams.set('url',parsed.href);let res;
  try{res=await fetchSaveApiPreview(api,env.SAVEAPI_KEY)}catch{return json({error:'upstream_timeout',message:'The video provider did not respond. Please try again shortly.'},504)}
  let data;try{data=await res.json()}catch{return unreadableSaveApiPreview(res)}
  if(!res.ok||!data||data.success===false)return publicSaveApiError(data,res.status,res.headers.get('Retry-After'));
  const root=data.data&&typeof data.data==='object'?data.data:data,formats=Array.isArray(root.formats)?root.formats:[],title=String(root.title||data.title||'YouTube video').slice(0,200),seen=new Set(),items=[],expires=Date.now()+20*60*1000;
  for(const f of formats){const q=String(f?.quality||f?.label||f?.format||'').trim();if(!/^(144|240|360|480|720|1080)p$/i.test(q)||seen.has(q))continue;seen.add(q);const name=`YouTube_${slug(title)||'video'}_${q}.mp4`;const sig=await hmac(env.SAVEAPI_KEY,`${parsed.href}\n${name}\n${expires}\n${q}`);items.push({quality:q,name,file:`/api/public/file?u=${encodeURIComponent(parsed.href)}&q=${encodeURIComponent(q)}&n=${encodeURIComponent(name)}&e=${expires}&s=${sig}`})}
  items.sort((a,b)=>parseInt(b.quality)-parseInt(a.quality));if(!items.length)return json({error:'no_video',message:'No supported YouTube video qualities were found.'},422);return json({platform:'YouTube',title,items});
}

async function publicFileResponse(url,env,request,ctx){
  const response=await handlePublicFile(url,env,request,ctx);
  if(response.ok||!request.headers.get('accept')?.includes('text/html'))return response;
  const messages={
    400:'This download link is invalid. Process the original video link again.',
    403:'This download link could not be verified. Process the original video link again.',
    410:'This download link has expired. Process the video again to get a new link.',
    413:'This video exceeds the secure transfer size limit. Try a smaller quality if available.',
    429:'Too many requests. Please wait a few minutes before trying again.',
    503:'The video service is temporarily unavailable. Please try again later.'
  };
  const message=messages[response.status]||'The video host could not provide the file. Try another quality or process the video again later.';
  await response.body?.cancel();
  const headers=securityHeaders({'content-type':'text/html; charset=utf-8','cache-control':'no-store','x-robots-tag':'noindex, nofollow','vary':'Accept'});
  const retryAfter=response.headers.get('retry-after');
  if(retryAfter)headers['retry-after']=retryAfter;
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Download unavailable | Klypza</title><link rel="stylesheet" href="/downloader.css?v=7"></head><body><main class="guide"><section class="info"><h1>Download unavailable</h1><p>${message}</p><p><a class="download" href="/#downloader">Back to downloader</a></p><p><a href="/how-it-works">Download help</a></p></section></main></body></html>`,{status:response.status,headers});
}

async function handlePublicFile(url,env,request,ctx){
  if(request.method!=='GET')return json({error:'method_not_allowed'},405,{allow:'GET'});
  if(!env.SAVEAPI_KEY)return json({error:'not_configured'},503);
  const target=url.searchParams.get('u')||'',rawName=url.searchParams.get('n')||'video.mp4',name=rawName.replace(/[^\w.\-]+/g,'_').slice(0,120),expires=Number(url.searchParams.get('e')||0),quality=String(url.searchParams.get('q')||''),sig=String(url.searchParams.get('s')||'');
  if(!expires||Date.now()>expires)return json({error:'expired',message:'This download link expired. Process the video again.'},410);
  const expected=await hmac(env.SAVEAPI_KEY,`${target}\n${rawName}\n${expires}\n${quality}`);if(!safeEqual(sig,expected))return json({error:'forbidden'},403);
  let src;try{src=new URL(target);if(!['https:','http:'].includes(src.protocol)||src.username||src.password||isPrivateHost(src.hostname))throw new Error('bad')}catch{return json({error:'bad_url'},400)}
  let limited;try{limited=await publicRateLimit(request,env)}catch{return json({error:'temporary_error',message:'The service is temporarily unavailable.'},503)}
  if(!limited.ok)return json({error:'rate_limited',message:'Too many requests. Please wait a few minutes and try again.'},429,{'Retry-After':String(limited.retryAfter)});
  let up;
  try{
    if(detectPlatform(src.hostname)==='YouTube'){if(!/^(144|240|360|480|720|1080)p$/i.test(quality))return json({error:'invalid_quality'},400);const createUrl=new URL('https://api.saveapi.org/v1/youtube/create');createUrl.searchParams.set('url',src.href);createUrl.searchParams.set('quality',quality);const cr=await fetch(createUrl,{headers:{authorization:`Bearer ${env.SAVEAPI_KEY}`,accept:'application/json'},signal:AbortSignal.timeout(60000)});let made;try{made=await cr.json()}catch{return json({error:'bad_response'},502)}if(!cr.ok||made?.success===false)return publicSaveApiError(made,cr.status,cr.headers.get('Retry-After'));const root=made.data&&typeof made.data==='object'?made.data:made,stream=root.url||root.download_url||root.downloadUrl;if(typeof stream!=='string')return json({error:'bad_response'},502);up=await fetchSafeMedia(stream)}
    else up=await fetchSafeMedia(src.href);
  }catch{return json({error:'upstream_error',message:'Could not retrieve the video file.'},502)}
  const contentType=up.headers.get('content-type')||'application/octet-stream';
  const mediaType=contentType.split(';')[0].trim().toLowerCase();
  const nonVideo=/^(text|image|audio)\//.test(mediaType)||
    /^application\/(?:json|xml|[a-z0-9.+-]+\+(?:json|xml))$/.test(mediaType);
  const encoding=up.headers.get('content-encoding');
  const length=up.headers.get('content-length');
  // Encoded lengths do not describe the bytes exposed by the fetch body.
  const declaredSize=(!encoding||encoding.toLowerCase()==='identity')&&length!==null&&/^[0-9]+$/.test(length)
    ? Number(length)
    : null;
  const limit=Number(env.MAX_PROXY_BYTES||19500000);
  if(up.status!==200||!up.body||nonVideo||declaredSize===0){
    try{await up.body?.cancel()}catch{}
    if(!up.ok)return mediaUpstreamError(up.status);
    return json({error:'invalid_video_file',message:'The video host did not return a complete video file. Try another quality or process the video again.'},502);
  }
  if(declaredSize!==null&&declaredSize>limit){
    try{await up.body.cancel()}catch{}
    return json({error:'file_too_large',message:"This file exceeds Klypza's secure transfer limit."},413);
  }
  const headers=new Headers({
    'content-type':contentType,
    'content-disposition':`attachment; filename="${name}"`,
    'cache-control':'no-store',
    'x-content-type-options':'nosniff'
  });
  if(declaredSize!==null)headers.set('content-length',String(declaredSize));
  const reader=up.body.getReader();
  const platform=['TikTok','Instagram','Facebook','YouTube','Pinterest'].find(namePrefix=>name.startsWith(namePrefix+'_'))||'unknown';
  let transferred=0;
  let cancelled=false;
  const body=new ReadableStream({
    async pull(controller){
      try{
        const {done,value}=await reader.read();
        if(cancelled)return;
        if(done){
          if(transferred===0 || (declaredSize!==null && transferred!==declaredSize)){
            controller.error(new Error('Incomplete video transfer'));
            return;
          }
          controller.close();
          ctx?.waitUntil(recordPublicDownload(env,platform));
          return;
        }
        transferred+=value.byteLength;
        if(transferred>limit || (declaredSize!==null && transferred>declaredSize)){
          controller.error(new Error('Video transfer exceeded its allowed size'));
          try{await reader.cancel()}catch{}
          return;
        }
        controller.enqueue(value);
      }catch(error){
        if(!cancelled)controller.error(error);
      }
    },
    cancel(reason){
      cancelled=true;
      return reader.cancel(reason);
    }
  });
  return new Response(body,{status:200,headers});
}

export default {
  async fetch(request, env, ctx) {
  const url = new URL(request.url);
  try {
    if (url.pathname === '/sw.js' && request.method === 'GET') return new Response("self.addEventListener('install',function(event){event.waitUntil(self.skipWaiting());});\\nself.addEventListener('activate',function(event){event.waitUntil((async function(){await self.registration.unregister();var clients=await self.clients.matchAll({type:'window',includeUncontrolled:true});clients.forEach(function(client){client.navigate(client.url);});})());});\\n",{headers:securityHeaders({'content-type':'application/javascript; charset=utf-8','cache-control':'no-store','service-worker-allowed':'/'})});
    if (url.pathname === '/api/paddle/webhook') return await handlePaddleWebhook(request,env);

    if (url.pathname === '/index.html' && (request.method === 'GET' || request.method === 'HEAD')) return new Response(null,{status:301,headers:securityHeaders({'location':new URL('/',url).toString(),'cache-control':'public,max-age=3600'})});
    if ((url.pathname === '/' || Object.hasOwn(downloaderPages,url.pathname)) && (request.method === 'GET' || request.method === 'HEAD')) { if(request.method==='GET')ctx?.waitUntil(recordPublicVisit(request,env)); return new Response(publicDownloaderPage(env,url.pathname),{headers:securityHeaders({'content-type':'text/html; charset=utf-8','cache-control':'no-cache'})}); }
    if (url.pathname === '/plans') return new Response(null,{status:301,headers:securityHeaders({location:'/', 'cache-control':'no-store'})});
    if (['/login','/register','/dashboard','/reset-password'].includes(url.pathname)) return new Response(null,{status:301,headers:securityHeaders({location:'/', 'cache-control':'no-store'})});
    if (url.pathname === '/hero-wordmark-v2.svg') return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="620" height="124" viewBox="0 0 620 124" role="img" aria-labelledby="title desc">
<title id="title">Klypza</title><desc id="desc">Original Klypza download emblem followed by the white wordmark with a blue violet accent on the K</desc>
<defs>
 <linearGradient id="downloadMark" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#08d5ee"/><stop offset=".48" stop-color="#0877f5"/><stop offset="1" stop-color="#a800ed"/></linearGradient>
 <linearGradient id="kAccent" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#168bfa"/><stop offset="1" stop-color="#a52be9"/></linearGradient>
</defs>
<g transform="translate(3 7)">
 <path d="M9 37H31 M3 57H31 M10 77H31" fill="none" stroke="url(#downloadMark)" stroke-width="8" stroke-linecap="round"/>
 <path d="M43 12C43 2 54 -4 63 2L111 34C129 46 129 69 111 81L63 113C54 119 43 113 43 103Z" fill="url(#downloadMark)"/>
 <path d="M57 29C57 23 64 20 70 24L99 43C109 50 109 64 99 71L70 90C64 94 57 91 57 84Z" fill="#10204f"/>
 <path d="M78 37V62H67L84 81L101 62H90V37Z" fill="#fff"/>
</g>
<text x="145" y="96" font-family="Manrope,Arial,sans-serif" font-size="96" font-weight="800" letter-spacing="-6" fill="url(#kAccent)">K</text>
<text x="210" y="96" font-family="Manrope,Arial,sans-serif" font-size="96" font-weight="800" letter-spacing="-6" fill="#fff">lypza</text>
</svg>`,{headers:{'content-type':'image/svg+xml; charset=utf-8','cache-control':'no-store, max-age=0'}});
    if (url.pathname === '/footer-wordmark-white.svg') return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="520" height="112" viewBox="0 0 520 112" role="img" aria-labelledby="title desc">
<title id="title">Klypza</title><desc id="desc">Klypza download logo in white with a subtle purple accent on the K</desc>
<defs><linearGradient id="icon" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#08D5EE"/><stop offset=".5" stop-color="#0877F5"/><stop offset="1" stop-color="#A800ED"/></linearGradient><linearGradient id="kAccent" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#168BFA"/><stop offset="1" stop-color="#9A2AE8"/></linearGradient></defs>
<g transform="translate(4 8) scale(.92)"><path d="M5 31h19M1 48h22M7 65h17" fill="none" stroke="url(#icon)" stroke-width="6" stroke-linecap="round"/><path d="M31 13c0-8 9-13 16-9l44 29c12 8 12 26 0 34L47 96c-7 5-16 0-16-9V13Z" fill="url(#icon)"/><path d="M42 25c0-5 6-8 11-5l30 20c7 5 7 15 0 20L53 80c-5 3-11 0-11-6V25Z" fill="#10204F"/><path d="M60 29v24h-9l16 18 16-18h-9V29H60Z" fill="#fff"/></g>
<text x="112" y="83" fill="#fff" font-family="Arial,Helvetica,sans-serif" font-size="78" font-weight="900" letter-spacing="-4">K</text><path d="M155 62l34 28h-29l-25-22z" fill="url(#kAccent)"/><text x="194" y="83" fill="#fff" font-family="Arial,Helvetica,sans-serif" font-size="78" font-weight="900" letter-spacing="-4">lypza</text></svg>`,{headers:{'content-type':'image/svg+xml; charset=utf-8','cache-control':'public,max-age=3600'}});
    if (url.pathname === '/klypza-mark.svg') return new Response("<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 100 100\" role=\"img\" aria-label=\"Klypza download logo\">\n<defs><linearGradient id=\"brand\" x1=\"12\" y1=\"12\" x2=\"88\" y2=\"88\" gradientUnits=\"userSpaceOnUse\"><stop stop-color=\"#08D5EE\"/><stop offset=\".48\" stop-color=\"#0877F5\"/><stop offset=\"1\" stop-color=\"#A800ED\"/></linearGradient></defs>\n<path d=\"M5 31h19M1 48h22M7 65h17\" fill=\"none\" stroke=\"url(#brand)\" stroke-width=\"6\" stroke-linecap=\"round\"/>\n<path d=\"M31 13c0-8 9-13 16-9l44 29c12 8 12 26 0 34L47 96c-7 5-16 0-16-9V13Z\" fill=\"url(#brand)\"/>\n<path d=\"M42 25c0-5 6-8 11-5l30 20c7 5 7 15 0 20L53 80c-5 3-11 0-11-6V25Z\" fill=\"#10204F\" opacity=\".96\"/>\n<path d=\"M60 29v24h-9l16 18 16-18h-9V29H60Z\" fill=\"#fff\"/>\n</svg>",{headers:{'content-type':'image/svg+xml; charset=utf-8','cache-control':'public,max-age=3600'}});
    if (url.pathname === '/unduh-video-gratis' && ['GET','HEAD'].includes(request.method)) {
      return new Response(null,{status:301,headers:securityHeaders({location:'/free-video-download-guide','cache-control':'public,max-age=3600'})});
    }
    if (url.pathname === '/free-video-download-guide' && ['GET','HEAD'].includes(request.method)) return englishDownloadGuide(env);
    if (url.pathname === '/robots.txt') return new Response('User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: https://klypza.web.id/sitemap.xml\n',{headers:securityHeaders({'content-type':'text/plain; charset=utf-8','cache-control':'public,max-age=3600'})});
    if (url.pathname === '/sitemap.xml') return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['/',...Object.keys(downloaderPages),'/free-video-download-guide','/about','/how-it-works','/faq','/supported-platforms','/contact','/privacy-policy','/terms','/copyright','/takedown'].map(path=>'<url><loc>https://klypza.web.id'+path+'</loc></url>').join('')+'</urlset>',{headers:securityHeaders({'content-type':'application/xml; charset=utf-8'})});
    if (['/about','/how-it-works','/faq','/supported-platforms','/contact','/privacy-policy','/terms','/copyright','/takedown'].includes(url.pathname)) { if(request.method==='GET')ctx?.waitUntil(recordPublicVisit(request,env)); return infoPageResponse(url.pathname.slice(1),env); }
    if (url.pathname === '/api/public-stats') return json({error:'gone',message:'This legacy endpoint is unavailable.'},410);
    if (url.pathname.startsWith('/api/auth/') || url.pathname.startsWith('/api/account') || url.pathname.startsWith('/api/billing/') || ['/api/plans','/api/batch/start','/api/download','/api/download/cancel','/api/download/complete','/api/file'].includes(url.pathname)) return json({error:'gone',message:'This account feature is no longer available.'},410);
    if (url.pathname === '/api/health') return health(env);
    if (url.pathname === '/api/public/download') { const response=await handlePublicDownload(url,env,request); ctx?.waitUntil(recordPublicAttempt(env,request,url,response.status)); return response; }
    if (url.pathname === '/api/public/file') return await publicFileResponse(url,env,request,ctx);
    if (url.pathname.startsWith('/api/')) return json({error:'not_found'},404);
    if (env.ASSETS) {
      const asset=await env.ASSETS.fetch(request);
      if(asset.status!==404)return asset;
      await asset.body?.cancel();
    }
    if(['GET','HEAD'].includes(request.method)&&request.headers.get('accept')?.includes('text/html')){
      return publicNotFound(request.method);
    }
  } catch (err) {
    console.error('KLYPZA_WORKER_ERROR', err && err.stack ? err.stack : String(err));
    return json({ error: 'server_error', message: 'Something went wrong on the server. Please try again shortly.' }, 500);
  }
  return json({ error: 'not_found' }, 404);
  },
  async scheduled(controller,env,ctx){ctx.waitUntil(purgePublicSecurityRows(env));},
};

function publicNotFound(method){
  const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Page not found | Klypza</title><link rel="icon" href="/klypza-mark.svg" type="image/svg+xml"><link rel="stylesheet" href="/downloader.css?v=7"></head><body><main class="guide"><section class="info"><h1>Page not found</h1><p>The page you requested is unavailable. You can use the downloader or find help below.</p><p><a class="download" href="/#downloader">Open video downloader</a></p><nav aria-label="Helpful links"><a href="/supported-platforms">Supported platforms</a> · <a href="/how-it-works">Help</a> · <a href="/contact">Contact</a></nav></section></main></body></html>`;
  return new Response(method==='HEAD'?null:html,{status:404,headers:securityHeaders({'content-type':'text/html; charset=utf-8','cache-control':'no-store','x-robots-tag':'noindex, nofollow','vary':'Accept'})});
}

function securityHeaders(extra = {}) { return { 'x-content-type-options':'nosniff', 'x-frame-options':'DENY', 'referrer-policy':'strict-origin-when-cross-origin', 'permissions-policy':'camera=(), microphone=(), geolocation=()', 'strict-transport-security':'max-age=31536000', ...extra }; }

function json(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: securityHeaders({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extraHeaders }),
  });
}

function health(env) {
  return json({ ok: true, configured: Boolean(env.SAVEAPI_KEY), provider: 'saveapi' });
}

function detectPlatform(hostname) {
  const h = hostname.toLowerCase();
  for (const [name, hosts] of Object.entries(PLATFORM_HOSTS)) {
    if (hosts.some((d) => h === d || h.endsWith('.' + d))) return name;
  }
  return null;
}

function isSupportedVideoUrl(platform, u) {
  const path = u.pathname.toLowerCase();
  switch (platform) {
    case 'TikTok':
      return /\/video\/\d+/.test(path) || /^(vm|vt)\.tiktok\.com$/.test(u.hostname.toLowerCase());
    case 'Instagram':
      return /^\/(reel|reels)\//.test(path);
    case 'Facebook':
      return /^\/reel\//.test(path) || /^\/share\/r\//.test(path) || u.hostname.toLowerCase() === 'fb.watch';
    case 'YouTube':
      return /^\/shorts\//.test(path) || u.hostname.toLowerCase() === 'youtu.be' || (path === '/watch' && u.searchParams.has('v'));
    case 'Pinterest':
      return /^\/pin\/\d+/.test(path) || u.hostname.toLowerCase() === 'pin.it';
    default:
      return false;
  }
}

// Accept only direct supported video post URLs; photo links and profile pages are not supported.
function isProfileLink(platform, u) {
  const segs = u.pathname.split('/').filter(Boolean);
  const first = segs[0] || '';
  switch (platform) {
    case 'TikTok':
      return first.startsWith('@') && !segs.includes('video') && !segs.includes('photo');
    case 'Instagram':
      return segs.length === 0 || (segs.length === 1 && !['p', 'reel', 'reels', 'tv', 'stories'].includes(first));
    case 'YouTube':
      return first.startsWith('@') || ['channel', 'c', 'user'].includes(first);
    default:
      return false;
  }
}

async function handleCancelDownload(request,env){
 const user=await getSessionUser(request,env);if(!user)return json({error:'login_required'},401);
 let body;try{body=await request.json()}catch{return json({error:'bad_request'},400)}
 const id=String(body?.id||'');if(!/^[0-9a-f-]{36}$/i.test(id))return json({error:'invalid_download'},400);
 const r=await env.KLYPZA_DB.prepare("UPDATE pending_downloads SET status='cancelled' WHERE id=? AND user_id=? AND status IN ('ready','pending','streaming') AND expires_at>?").bind(id,user.id,Date.now()).run();
 if(Number(r.meta?.changes||0)===1)return json({ok:true,status:'cancelled'});
 const current=await env.KLYPZA_DB.prepare('SELECT status FROM pending_downloads WHERE id=? AND user_id=?').bind(id,user.id).first();
 if(!current)return json({error:'not_found'},404);
 if(current.status==='cancelled')return json({ok:true,status:'cancelled',alreadyCancelled:true});
 return json({error:'not_cancellable',status:current.status,message:'This task has already started, completed, or expired.'},409);
}

// Preview GETs can recover from one gateway failure within the original time budget.
export async function fetchSaveApiPreview(url, key) {
  const options = {
    headers: { authorization: `Bearer ${key}`, accept: 'application/json' },
    signal: AbortSignal.timeout(25000),
  };
  const response = await fetch(url, options);
  if (![502, 503, 504].includes(response.status) || response.headers.has('Retry-After')) {
    return response;
  }
  await response.body?.cancel();
  return fetch(url, options);
}

async function handleDownload(url, env, request) {
  let user=await getSessionUser(request,env);
  if(!user)return json({error:'login_required',message:'Create a free account or log in to use Klypza downloads.'},401);
  if(Number(user.email_verified)!==1)return json({error:'email_not_verified',message:'Verify your email address before downloading.'},403);
  const access=await getAccountAccess(user,env);if(!access.canDownload)return json({error:'trial_expired',message:'Your 7-day free trial has ended. Choose a paid Klypza plan to continue downloading.'},402);user={...user,plan:access.plan};
  const batchId=url.searchParams.get('batch_id')||'';
  const allowance=await checkDownloadAllowance(user,env,batchId);
  if(!allowance.ok)return json({error:allowance.error,message:allowance.message},allowance.error==='daily_limit_reached'?429:allowance.error==='batch_limit_reached'?429:400);
  if (!env.SAVEAPI_KEY) {
    return json({
      error: 'not_configured',
      message: 'The video service is not available yet. Please try again later.',
    }, 503);
  }
  const target = (url.searchParams.get('url') || '').trim();
  let parsed;
  try {
    parsed = new URL(target);
    if (!/^https?:$/.test(parsed.protocol) || target.length > 2000) throw new Error('bad');
  } catch {
    return json({ error: 'bad_url', message: 'Invalid link. Paste a complete URL beginning with https://' }, 400);
  }
  const platform = detectPlatform(parsed.hostname);
  if (!platform) {
    return json({ error: 'unsupported', message: 'Unsupported platform. Use TikTok, Instagram Reels, Facebook Reels, YouTube Shorts, or Pinterest video links.' }, 400);
  }
  if (!isSupportedVideoUrl(platform, parsed)) {
    return json({ error: 'unsupported_video_url', message: 'Please paste a supported video post URL: TikTok video, Instagram Reel, Facebook Reel, YouTube Short, or Pinterest video Pin.' }, 400);
  }
  if (isProfileLink(platform, parsed)) {
    return json({ error: 'profile_not_supported', message: 'This looks like a profile link. Paste a direct video post URL instead.' }, 422);
  }

  // Reserve one quota slot atomically before contacting SaveAPI. This prevents
  // concurrent requests from both consuming provider calls against the same slot.
  const reservationId=await createPendingDownload(user,env,platform,parsed.href,'Processing video',batchId);
  if(!reservationId)return await quotaLimitResponse(user,env,batchId);

  // YouTube uses SaveAPI's dedicated info -> create flow.
  if (platform === 'YouTube') return await handleYouTubeInfo(parsed, env, user, batchId, reservationId);

  const api = new URL('https://api.saveapi.org/v1/download');
  api.searchParams.set('url', parsed.href);

  let res;
  try {
    res = await fetchSaveApiPreview(api, env.SAVEAPI_KEY);
  } catch {
    await cancelPendingDownload(user,env,reservationId);
    return json({ error: 'upstream_timeout', message: 'SaveAPI did not respond. Please try again shortly.' }, 504);
  }

  let text;
  try { text = await res.text(); } catch {
    await cancelPendingDownload(user,env,reservationId);
    return unreadableSaveApiPreview(res);
  }
  let data = null;
  try { data = JSON.parse(text); } catch { /* bukan JSON */ }

  if (!data || typeof data !== 'object') {
    await cancelPendingDownload(user,env,reservationId);
    return unreadableSaveApiPreview(res);
  }
  const apiErrorCode = data.error && data.error.code ? String(data.error.code) : '';
  if (!res.ok || data.success === false) {
    let message = (data.error && data.error.message) || data.message || 'SaveAPI could not process this link.';
    let status = res.ok ? 422 : (res.status >= 500 ? 502 : res.status);
    if (res.status === 401 || apiErrorCode === 'INVALID_API_KEY' || apiErrorCode === 'MISSING_API_KEY') {
      message = 'SaveAPI rejected the API key. Check the SAVEAPI_KEY secret in Cloudflare.';
      status = 502;
    } else if (res.status === 429 || apiErrorCode === 'QUOTA_EXCEEDED' || apiErrorCode === 'RATE_LIMITED') {
      message = apiErrorCode === 'RATE_LIMITED'
        ? 'SaveAPI rate limit reached. Please wait and try again.'
        : 'SaveAPI credits are exhausted or the rate limit was reached. Check your SaveAPI balance.';
      status = 429;
    } else if (apiErrorCode === 'PRIVATE_CONTENT') {
      message = 'This post is private or unavailable. Try a public video link.';
      status = 422;
    } else if (apiErrorCode === 'UNSUPPORTED_PLATFORM') {
      message = 'This link is not supported by SaveAPI.';
      status = 400;
    }
    const retryAfter = res.headers.get('Retry-After');
    await cancelPendingDownload(user,env,reservationId);
    return json(
      { error: (apiErrorCode || 'upstream_error').toLowerCase(), message: String(message).slice(0, 300) },
      status,
      status === 429 && retryAfter ? { 'Retry-After': retryAfter } : {},
    );
  }

  const result = normalize(data);
  result.items = result.items.filter((item) => item.type === 'video');
  if (!result.items.length) {
    await cancelPendingDownload(user,env,reservationId);
    return json({ error: 'no_video', message: 'No supported video was found. Make sure the post is public and contains a supported video.' }, 422);
  }

  await updatePendingDownloadTitle(user,env,reservationId,result.title);
  const secret = env.SAVEAPI_KEY;
  const expires = Date.now() + 60 * 60 * 1000;
  const items = [];
  let n = 0;
  for (const it of result.items) {
    n += 1;
    const ext = guessExt(it);
    const name = `${platform}_${slug(result.title) || 'media'}_${n}.${ext}`;
    const completionId=n===1?reservationId:await createPendingDownload(user,env,platform,parsed.href,result.title,batchId);if(!completionId){await cancelPendingDownload(user,env,reservationId);for(const item of items)if(item.completionId&&item.completionId!==reservationId)await cancelPendingDownload(user,env,item.completionId);return await quotaLimitResponse(user,env,batchId);}
    const sig = await hmac(secret, `${it.url}\n${name}\n${expires}\n\n${completionId}`);
    const file = `/api/file?u=${encodeURIComponent(it.url)}&n=${encodeURIComponent(name)}&e=${expires}&d=${completionId}&s=${sig}`;
    items.push({type:it.type,quality:it.quality,watermark:it.watermark,ext,name,thumb:it.type==='image'?it.url:result.thumb,file,completionId});
  }
  const used=Number((await env.KLYPZA_DB.prepare('SELECT COUNT(*) AS used FROM usage_events WHERE user_id=? AND usage_date=?').bind(user.id,utcDate()).first())?.used||0);return json({platform,title:result.title,author:result.author,items,credits_remaining:Math.max(0,planLimits(user.plan).daily-used)});
}

async function handleYouTubeInfo(parsed, env, user, batchId, reservationId) {
  const api = new URL('https://api.saveapi.org/v1/youtube/info');
  api.searchParams.set('url', parsed.href);
  let res;
  try {
    res = await fetchSaveApiPreview(api, env.SAVEAPI_KEY);
  } catch {
    await cancelPendingDownload(user,env,reservationId);
    return json({ error: 'upstream_timeout', message: 'SaveAPI did not respond. Please try again shortly.' }, 504);
  }

  let data;
  try { data = await res.json(); } catch {
    await cancelPendingDownload(user,env,reservationId);
    return unreadableSaveApiPreview(res);
  }
  if (!data || typeof data !== 'object') {
    await cancelPendingDownload(user,env,reservationId);
    return unreadableSaveApiPreview(res);
  }
  if (!res.ok || data.success === false) { await cancelPendingDownload(user,env,reservationId); return saveApiError(data, res.status, res.headers.get('Retry-After')); }

  const root = data.data && typeof data.data === 'object' ? data.data : data;
  const formats = Array.isArray(root.formats) ? root.formats : (Array.isArray(data.formats) ? data.formats : []);
  const title = String(root.title || data.title || root.meta?.title || 'YouTube video').slice(0, 200);
  const author = String(root.author || data.author || root.author_name || data.author_name || root.meta?.author || '').slice(0, 80);
  const thumb = root.thumbnail || data.thumbnail || root.meta?.thumbnail || '';
  const videoFormats = formats.filter((f) => {
    if (!f || typeof f !== 'object') return false;
    const q = String(f.quality || f.label || f.format || '').trim();
    const type = String(f.type || '').toLowerCase();
    return /^(144|240|360|480|720|1080)p$/i.test(q) || (type === 'video' && /p$/i.test(q));
  });
  if (!videoFormats.length) {
    await cancelPendingDownload(user,env,reservationId);
    return json({ error: 'no_video', message: 'SaveAPI did not return downloadable video qualities for this YouTube link.' }, 422);
  }

  const secret = env.SAVEAPI_KEY;
  const expires = Date.now() + 60 * 60 * 1000;
  const items = [];
  const seen = new Set();
  const eligibleFormats = [];
  for (const format of videoFormats) {
    const quality = String(format.quality || format.label || format.format || '').trim();
    if (!/^(144|240|360|480|720|1080)p$/i.test(quality) || seen.has(quality)) continue;
    seen.add(quality);
    eligibleFormats.push({ format, quality });
  }
  if (!eligibleFormats.length) { await cancelPendingDownload(user,env,reservationId); return json({ error: 'no_video', message: 'No supported YouTube video qualities were found.' }, 422); }

  // All quality choices for one YouTube video share the pre-provider reservation and one credit.
  await updatePendingDownloadTitle(user,env,reservationId,title);
  const completionId = reservationId;

  for (const { format, quality } of eligibleFormats) {
    const name = `YouTube_${slug(title) || 'video'}_${quality}.mp4`;
    const sig = await hmac(secret, `${parsed.href}\n${name}\n${expires}\n${quality}\n${completionId}`);
    const file = `/api/file?u=${encodeURIComponent(parsed.href)}&q=${encodeURIComponent(quality)}&n=${encodeURIComponent(name)}&e=${expires}&d=${completionId}&s=${sig}`;
    items.push({type:'video',quality,watermark:false,ext:'mp4',name,thumb:/^https?:\/\//i.test(thumb)?thumb:'',size_mb:typeof format.size_mb==='number'?format.size_mb:null,file,completionId});
  }
  if (!items.length) return json({ error: 'no_video', message: 'No supported YouTube video qualities were found.' }, 422);
  items.sort((a, b) => parseInt(b.quality, 10) - parseInt(a.quality, 10));
  const used=Number((await env.KLYPZA_DB.prepare('SELECT COUNT(*) AS used FROM usage_events WHERE user_id=? AND usage_date=?').bind(user.id,utcDate()).first())?.used||0);return json({platform:'YouTube',title,author,items,credits_remaining:Math.max(0,planLimits(user.plan).daily-used)});
}

export function unreadableSaveApiPreview(response) {
  if (response.status === 429) {
    const retryAfter = response.headers.get('Retry-After');
    if (retryAfter && retryAfter.trim()) {
      return saveApiError({ error: { code: 'RATE_LIMITED' } }, 429, retryAfter);
    }
    return saveApiError(null, 429);
  }
  return json({ error: 'bad_response', message: 'SaveAPI returned an unreadable response.' }, 502);
}

function saveApiError(data, upstreamStatus, retryAfter = null) {
  const code = data && data.error && data.error.code ? String(data.error.code) : '';
  let message = (data && data.error && data.error.message) || (data && data.message) || 'SaveAPI could not process this link.';
  let status = upstreamStatus >= 500 ? 502 : (upstreamStatus || 422);
  if (['INVALID_API_KEY', 'MISSING_API_KEY', 'KEY_REVOKED', 'KEY_EXPIRED', 'ACCOUNT_SUSPENDED', 'IP_NOT_ALLOWED'].includes(code)) {
    message = 'SaveAPI rejected the API key or account. Check the SaveAPI key and account status.';
    status = 502;
  } else if (upstreamStatus === 429 || code === 'QUOTA_EXCEEDED' || code === 'RATE_LIMITED') {
    message = code === 'RATE_LIMITED'
      ? 'SaveAPI rate limit reached. Please wait and try again.'
      : 'SaveAPI credits are exhausted or the rate limit was reached. Check your SaveAPI balance.';
    status = 429;
  } else if (code === 'PRIVATE_CONTENT') {
    message = 'This post is private or unavailable. Try a public video link.';
    status = 422;
  } else if (code === 'UNSUPPORTED_PLATFORM' || code === 'INVALID_URL') {
    message = 'SaveAPI could not process this YouTube link. Use a public video or Shorts URL.';
    status = 400;
  } else if (code === 'INVALID_FORMAT') {
    message = 'That YouTube quality is not available. Process the link again and choose another quality.';
    status = 422;
  } else if (code === 'MEDIA_NOT_FOUND') {
    message = 'This YouTube video is unavailable, restricted, or has no downloadable media.';
    status = 422;
  } else if (code === 'PLATFORM_NOT_ALLOWED') {
    message = 'Your SaveAPI plan does not allow YouTube downloads.';
    status = 403;
  }
  return json(
    { error: (code || 'upstream_error').toLowerCase(), message: String(message).slice(0, 300) },
    status,
    status === 429 && retryAfter ? { 'Retry-After': retryAfter } : {},
  );
}

async function handleFile(url, env, request) {
  if (!env.SAVEAPI_KEY) return json({ error: 'not_configured' }, 503);
  let user=await getSessionUser(request,env);if(!user)return json({error:'login_required'},401);
  if(Number(user.email_verified)!==1)return json({error:'email_not_verified',message:'Verify your email address before downloading.'},403);
  const access=await getAccountAccess(user,env);if(!access.canDownload)return json({error:'trial_expired',message:'Your 7-day free trial has ended. Choose a paid Klypza plan to continue downloading.'},402);user={...user,plan:access.plan};
  const downloadId=url.searchParams.get('d')||'';if(!/^[0-9a-f-]{36}$/i.test(downloadId))return json({error:'invalid_download'},400);
  let pending=await env.KLYPZA_DB.prepare("SELECT status,expires_at,batch_id FROM pending_downloads WHERE id=? AND user_id=?").bind(downloadId,user.id).first();if(!pending||!['ready','pending'].includes(pending.status)||Number(pending.expires_at)<=Date.now())return json({error:'download_token_used_or_expired',message:'This download link has expired or has already been used. Process the link again.'},410);
  const target = url.searchParams.get('u') || '';
  const name = (url.searchParams.get('n') || 'media').replace(/[^\w.\-]+/g, '_').slice(0, 120);
  const expires = Number(url.searchParams.get('e') || 0);
  const sig = url.searchParams.get('s') || '';
  const quality = (url.searchParams.get('q') || '').trim();

  const expected = await hmac(env.SAVEAPI_KEY, `${target}\n${url.searchParams.get('n')}\n${expires}\n${quality}\n${downloadId}`);
  if (!safeEqual(sig, expected)) return json({ error: 'forbidden', message: 'The download link is invalid.' }, 403);
  if (!expires || Date.now() > expires) return json({ error: 'expired', message: 'The download link expired. Process the link again.' }, 410);

  let src;
  try {
    src = new URL(target);
    if ((src.protocol !== 'https:' && src.protocol !== 'http:') || src.username || src.password || isPrivateHost(src.hostname)) throw new Error('bad');
  } catch {
    return json({ error: 'bad_url' }, 400);
  }
  if (isPrivateHost(src.hostname)) return json({ error: 'forbidden' }, 403);

  if(pending.status==='ready'){
    const activated=await activatePendingDownload(user,env,downloadId);
    if(!activated)return await quotaLimitResponse(user,env,pending.batch_id);
    pending.status='pending';
  }

  // Claim the token before contacting the media provider. Concurrent requests
  // must not trigger duplicate upstream work for the same download.
  const claimed=await claimPendingDownload(env,user.id,downloadId);
  if(!claimed)return json({error:'download_already_started',message:'This download has already started or was cancelled. Process the link again if needed.'},409);

  let up;
  let fallbackUrl = src.href;
  try {
    if (detectPlatform(src.hostname) === 'YouTube') {
      if (!/^(144|240|360|480|720|1080)p$/i.test(quality)) {
        await cancelPendingDownload(user,env,downloadId);
        return json({ error: 'invalid_quality', message: 'Invalid YouTube quality. Process the link again.' }, 400);
      }
      const createUrl = new URL('https://api.saveapi.org/v1/youtube/create');
      createUrl.searchParams.set('url', src.href);
      createUrl.searchParams.set('quality', quality);
      let createRes;
      try {
        createRes = await fetch(createUrl, {
          headers: { authorization: `Bearer ${env.SAVEAPI_KEY}`, accept: 'application/json' },
          signal: AbortSignal.timeout(60000),
        });
      } catch {
        await cancelPendingDownload(user,env,downloadId); return json({ error: 'upstream_timeout', message: 'SaveAPI did not respond while preparing the YouTube file. Please try again.' }, 504);
      }
      let made;
      try { made = await createRes.json(); } catch {
        await cancelPendingDownload(user,env,downloadId);
        return json({ error: 'bad_response', message: 'SaveAPI returned an unreadable YouTube download response.' }, 502);
      }
      if (!createRes.ok || !made || made.success === false) { await cancelPendingDownload(user,env,downloadId); return saveApiError(made || {}, createRes.status, createRes.headers.get('Retry-After')); }
      const madeRoot = made.data && typeof made.data === 'object' ? made.data : made;
      const streamUrl = madeRoot.url || madeRoot.download_url || madeRoot.downloadUrl;
      if (typeof streamUrl !== 'string') {
        await cancelPendingDownload(user,env,downloadId);
        return json({ error: 'bad_response', message: 'SaveAPI did not return a YouTube download stream.' }, 502);
      }
      const mediaUrl = new URL(streamUrl);
      if (mediaUrl.protocol !== 'https:' || mediaUrl.username || mediaUrl.password || isPrivateHost(mediaUrl.hostname)) {
        await cancelPendingDownload(user,env,downloadId);
        return json({ error: 'bad_response', message: 'SaveAPI returned an invalid YouTube stream URL.' }, 502);
      }
      fallbackUrl = mediaUrl.href;
      up = await fetchSafeMedia(mediaUrl.href);
    } else {
      up = await fetchSafeMedia(src.href);
    }
  } catch {
    await cancelPendingDownload(user,env,downloadId);
    return json({ error: 'upstream_error', message: 'Could not retrieve the file.' }, 502);
  }
  if (!up.ok || !up.body) { await cancelPendingDownload(user,env,downloadId); return mediaUpstreamError(up.status); }

  const size = Number(up.headers.get('content-length') || 0);
  if (size > Number(env.MAX_PROXY_BYTES || 19500000)) {
    try { await up.body.cancel(); } catch { /* ignore */ }
    await cancelPendingDownload(user,env,downloadId);
    return json({error:'file_too_large',message:"This file exceeds Klypza's secure transfer limit. No quota was deducted."},413);
  }
  // Consume the credit only after the complete response stream reaches EOF.
  const headers = new Headers();
  headers.set('content-type', up.headers.get('content-type') || 'application/octet-stream');
  const len = up.headers.get('content-length');
  if (len) headers.set('content-length', len);
  headers.set('content-disposition', `attachment; filename="${name}"`);
  headers.set('cache-control', 'no-store');
  headers.set('x-content-type-options', 'nosniff');
  const completedBody=finalizeOnStreamCompletion(
    up.body,
    async()=>consumePendingDownload(user,env,downloadId),
    async()=>cancelPendingDownload(user,env,downloadId),
  );
  return new Response(completedBody, { status: 200, headers });
}

export function mediaUpstreamError(status) {
  if (status === 525 || status === 526) {
    return json({
      error: 'upstream_tls_error',
      message: 'The video host could not establish a secure connection. Try another quality or try again later. No quota was deducted.',
    }, 502);
  }
  return json({ error: 'upstream_error', message: `Could not retrieve the file (status ${status}).` }, 502);
}

// ---------- merapikan balasan API ----------

function normalize(data) {
  const roots = [data, data.meta, data.data, data.data && data.data.meta, data.result, data.response, data.results].filter((x) => x && typeof x === 'object' && !Array.isArray(x));
  const pick = (keys) => {
    for (const r of roots) for (const k of keys) if (typeof r[k] === 'string' && r[k].trim()) return r[k].trim();
    return '';
  };
  const title = pick(['title', 'desc', 'caption', 'description', 'text', 'name']).slice(0, 200);

  let author = '';
  for (const r of roots) {
    const a = r.author || r.user || r.owner;
    if (typeof a === 'string') { author = a; break; }
    if (a && typeof a === 'object') {
      author = a.nickname || a.name || a.unique_id || a.username || '';
      if (author) break;
    }
  }

  let thumb = pick(['cover', 'thumbnail', 'thumb', 'origin_cover', 'poster', 'preview']);
  if (!/^https?:/i.test(thumb)) thumb = '';

  const items = [];
  const seen = new Set();

  const addUrl = (u, path, sib) => {
    const p = path.join('.').toLowerCase();
    const k = (path[path.length - 1] || '').toLowerCase();
    if (!/^https?:\/\//i.test(u) || seen.has(u)) return;
    const hasMediaExt = IMG_EXT.test(u) || VID_EXT.test(u);
    if (/(cover|thumb|poster|preview|avatar|profile|icon|dynamic)/.test(k)) {
      if (!thumb && /(cover|thumb|poster|preview)/.test(k)) thumb = u;
      return;
    }
    if (/(music|audio|sound|avatar|author|user)/.test(p)) return;
    if (!hasMediaExt && /(share|web_?url|webpage|permalink|embed|original_url|source_url|page_url)/.test(k)) return;
    if (!hasMediaExt && !/(url|download|play|video|image|img|photo|pic|link|src|nowm|hd|sd|wm|media|file)/.test(k)) return;

    const sibType = String(sib.type || sib.media_type || sib.mediaType || '').toLowerCase();
    const ext = String(sib.extension || sib.ext || '').toLowerCase();
    if (sibType.includes('audio') || AUD_EXT.test(u) || ['mp3', 'm4a', 'aac'].includes(ext)) return;

    let type;
    if (VID_EXT.test(u) || sibType.includes('video') || ['mp4', 'mov', 'webm'].includes(ext)) type = 'video';
    else if (IMG_EXT.test(u) || sibType.includes('image') || sibType.includes('photo') || ['jpg', 'jpeg', 'png', 'webp'].includes(ext) || /(image|img|photo|pic)/.test(p)) type = 'image';
    else type = 'video';

    const isWm = (/(^|[^a-z])(wm|watermark)|wmplay|with_?watermark/.test(k) && !/(no_?wm|nowm|without|no_?watermark)/.test(k)) ||
      sib.watermark === true ||
      (/watermark/i.test(String(sib.quality || sib.label || '')) && !/(no|without)/i.test(String(sib.quality || sib.label || '')));

    let quality = String(sib.quality || sib.resolution || sib.label || '').slice(0, 20);
    quality = quality.replace(/[_\- ]?(no[_\- ]?|without[_\- ]?)?water[_\- ]?mark/ig, '').replace(/[_\-]+/g, ' ').trim();
    if (/^hd$/i.test(quality)) quality = 'HD';
    if (!quality && /hd/.test(k)) quality = 'HD';

    seen.add(u);
    items.push({ type, url: u, quality, watermark: Boolean(isWm) });
  };

  const walk = (node, path, depth) => {
    if (depth > 6 || items.length >= 50) return;
    if (Array.isArray(node)) {
      node.forEach((el) => {
        if (typeof el === 'string') addUrl(el, path, {});
        else walk(el, path, depth + 1);
      });
      return;
    }
    if (!node || typeof node !== 'object') return;
    const direct = node.url || node.download_url || node.downloadUrl || node.link || node.src || node.video_url || node.image_url;
    if (typeof direct === 'string' && /^https?:\/\//i.test(direct)) {
      const key = node.url ? 'url' : node.download_url ? 'download_url' : node.downloadUrl ? 'downloadUrl' : node.link ? 'link' : node.src ? 'src' : node.video_url ? 'video_url' : 'image_url';
      addUrl(direct, path.concat(key), node);
      return;
    }
    for (const [k, v] of Object.entries(node)) {
      if (typeof v === 'string') addUrl(v, path.concat(k), {});
      else if (v && typeof v === 'object') walk(v, path.concat(k), depth + 1);
    }
  };
  walk(data, [], 0);

  items.sort((a, b) => Number(a.watermark) - Number(b.watermark) || Number(/hd|1080|720/i.test(b.quality)) - Number(/hd|1080|720/i.test(a.quality)));
  return { title, author: String(author).slice(0, 80), thumb, items };
}

function guessExt(it) {
  const m = it.url.match(/\.(jpe?g|png|webp|gif|mp4|mov|webm|m4v)(\?|#|$)/i);
  if (m) return m[1].toLowerCase().replace('jpeg', 'jpg');
  return it.type === 'image' ? 'jpg' : 'mp4';
}

function slug(s) {
  return String(s || '')
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
}

// ---------- keamanan ----------

async function hmac(secret, message) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export async function fetchSafeMedia(initialUrl) {
  let current = new URL(initialUrl);
  const headers = { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36' };
  // Share one deadline across the complete redirect chain so each hop cannot
  // reset the upstream timeout and extend a single download request indefinitely.
  const signal = AbortSignal.timeout(25000);
  for (let i = 0; i < 6; i++) {
    if (!['https:', 'http:'].includes(current.protocol) || current.username || current.password || isPrivateHost(current.hostname)) {
      throw new Error('Blocked unsafe media URL');
    }
    const response = await fetch(current.href, { headers, redirect: 'manual', signal });
    if (![301, 302, 303, 307, 308].includes(response.status)) return response;
    const location = response.headers.get('location');
    if (!location) return response;
    try {
      const next = new URL(location, current);
      // Allow an HTTP source URL when required, but never follow an HTTPS
      // response to an unencrypted HTTP destination.
      if (current.protocol === 'https:' && next.protocol !== 'https:') {
        try { await response.body?.cancel(); } catch {}
        throw new Error('Blocked insecure media redirect');
      }
      try { await response.body?.cancel(); } catch {}
      current = next;
    } catch (error) {
      try { await response.body?.cancel(); } catch {}
      throw error;
    }
  }
  throw new Error('Too many media redirects');
}

export function isPrivateHost(h) {
  // Normalize DNS absolute names so a trailing root dot cannot bypass
  // localhost and private-suffix checks (for example, localhost.).
  h = String(h || '').toLowerCase().replace(/\.+$/, '');
  if (!h) return true;
  if (h === 'localhost' || h.endsWith('.localhost') ||
      h === 'local' || h.endsWith('.local') ||
      h === 'internal' || h.endsWith('.internal') ||
      h === 'home.arpa' || h.endsWith('.home.arpa')) return true;
  // URL canonicalizes alternate IPv4 spellings (integer, octal, hex and
  // shortened forms) before hostname reaches this check. Reject all literal
  // IPv4 and IPv6 hosts conservatively; provider URLs should use DNS names.
  if (/^\d+\.\d+\.\d+\.\d+$/.test(h)) return true;
  if (h.includes(':') || (h.startsWith('[') && h.endsWith(']'))) return true;
  return false;
}

