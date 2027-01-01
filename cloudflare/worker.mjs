import { downloaderPages } from './downloader-pages.mjs';
import { sitePolicies } from './site-policies.mjs';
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
const INFO_PAGES = {
  ...sitePolicies,
  about:{title:'About Klypza',description:'About the public Klypza social video downloader.',heading:'About Klypza',intro:'Klypza helps you process one supported public video link at a time, without an account.',sections:[{heading:'Supported content',text:'TikTok videos, Instagram and Facebook Reels, YouTube Shorts, and Pinterest video Pins may work when the source and processing provider make them available.'},{heading:'Independent service',text:'Klypza is not affiliated with the supported platforms. Their terms and the rights of original creators still apply.'}]},
  contact:{title:'Contact Klypza',description:'Contact Klypza about support, privacy or copyright.',heading:'Contact Klypza',intro:'Contact Klypza for help with public links or service questions.',sections:[{heading:'Email support',text:'Include the platform, link type and error message. Do not send passwords, session cookies or payment details.',link:['mailto:klypza.contact@gmail.com','Email klypza.contact@gmail.com']},{heading:'Copyright and privacy',text:'Use the subject Copyright concern or Privacy request so your message can be routed appropriately.'}]},
  'how-it-works':{title:'How It Works',description:'How to process a public video link with Klypza.',heading:'How It Works',intro:'Choose a platform, paste one direct public video URL and select Process video.',sections:[{heading:'Processing',text:'Klypza checks the URL and asks its provider for available video information. Unsupported, private and profile links cannot be processed.',link:['/free-video-download-guide','Read the complete download guide']},{heading:'Download',text:'Choose a quality for YouTube Shorts when available, then press Download. The download starts after ten seconds. Links expire after a short time.'}]},
  faq:{title:'Frequently Asked Questions',description:'Answers about Klypza public video links, downloads and limitations.',heading:'Frequently Asked Questions',intro:'Quick answers for using the public downloader.',sections:[{heading:'Do I need an account?',text:'No. The public downloader works without registration or a subscription.'},{heading:'Why did my link fail?',text:'The link may point to a profile, private or removed content, an unsupported post type, or a video temporarily unavailable from the provider.'},{heading:'What if my download link expired?',text:'Select Process video again to get a fresh download link, then select Download. The ten-second countdown starts when you select Download.'},{heading:'Why are some qualities missing?',text:'Only qualities returned by the provider for that video appear. Processing the same link again will not create unavailable qualities.'},{heading:'Where is my downloaded file?',text:'Check your browser’s download list first. On Android, look in Downloads or the Files app. On iPhone or iPad, check the Downloads folder in Files or your browser’s downloads. The exact location depends on your browser settings; if the video opens instead, use the browser’s save or share option when available.'},{heading:'Can I save any video?',text:'Only save videos you own or have permission to download. Copyright remains with the creator and platform terms apply.'}]},
  'supported-platforms':{title:'Supported Platforms',description:'Public video URL types supported by Klypza.',heading:'Supported Platforms',intro:'Klypza supports direct public video links from five platforms.',sections:[{heading:'TikTok',text:'Direct video post links and supported short links.',link:['/tiktok-video-downloader','Open TikTok video downloader']},{heading:'Instagram',text:'Public Reel links and complete Instagram share links, such as instagram.com/share/SHARE_CODE, that lead to supported public videos.',link:['/instagram-reels-downloader','Open Instagram Reels downloader']},{heading:'Facebook',text:'Public Reel links and supported short links.',link:['/facebook-reels-downloader','Open Facebook Reels downloader']},{heading:'YouTube',text:'Only direct YouTube Shorts links, such as youtube.com/shorts/VIDEO_ID. Available qualities depend on the provider.',link:['/youtube-shorts-downloader','Open YouTube Shorts downloader']},{heading:'Pinterest',text:'Public video Pin links and supported short links.',link:['/pinterest-video-downloader','Open Pinterest video downloader']}]},
  copyright: {
    policyNavigation:true,
    title:'Copyright Policy',
    description:'Learn how rights holders can report copyright concerns involving Klypza and what information to include.',
    heading:'Copyright Policy',
    intro:'Klypza respects creators and intellectual-property rights. The service is intended for users to process content they own or are authorized to save.',
    sections:[
      {heading:'Your responsibility',text:'Before processing a video, make sure you own it or have permission to save it. Do not use Klypza to infringe copyright, violate license terms or distribute material unlawfully.'},
      {heading:'Submit a copyright concern',text:'If you believe a URL, feature or material associated with Klypza infringes your rights, email klypza.contact@gmail.com. Include the location of the material, identify the copyrighted work, explain your ownership or authority to act, describe why you believe there is infringement and state the action you are requesting.'},
      {heading:'Good-faith and accurate notices',text:'Please provide accurate information and contact details so the concern can be reviewed. Do not submit passwords, payment card details or unrelated sensitive information. We may request clarification when a report does not contain enough information to assess it.'},
      {heading:'Review',text:'Klypza will review properly submitted concerns and take appropriate action where warranted. Submitting a report does not guarantee a particular outcome or response time.'},
      {heading:'Contact',text:'Copyright concerns should be sent to klypza.contact@gmail.com with “Copyright concern” in the subject line.',link:['mailto:klypza.contact@gmail.com?subject=Copyright%20concern','Email a copyright concern']}
    ]
  },
};
function infoPageResponse(slug,env){
  const page=INFO_PAGES[slug]; if(!page)return null;
  const base='https://klypza.web.id/'+slug;
  const esc=(v)=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const paragraphs=page.sections.map(section=>{
    const links=[section.link,section.secondaryLink].filter(Boolean)
      .map(([href,label])=>'<a href="'+esc(href)+'">'+esc(label)+'</a>').join(' · ');
    return '<section class="content-section"><h2>'+esc(section.heading)+'</h2><p>'+esc(section.text)+'</p>'+
      (links?'<p class="policy-links">'+links+'</p>':'')+'</section>';
  }).join('');
  const nav=[['Home','/'],['About','/about'],['How it works','/how-it-works'],['FAQ','/faq'],['Platforms','/supported-platforms'],['Contact','/contact'],['Site policies','/site-policies']];
  const navHtml=nav.map(([label,path])=>'<a href="'+path+'"'+(path==='/'+slug?' aria-current="page"':'')+'>'+label+'</a>').join('');
  const policyNav=page.policyNavigation?'<nav class="policy-nav" aria-label="Site policies">'+
    [['Site Policies','site-policies'],['Terms of Use','terms'],['Privacy Policy','privacy-policy'],
      ['Copyright Policy','copyright'],['Report Content','takedown']]
      .map(([label,key])=>'<a href="/'+key+'"'+(key===slug?' aria-current="page"':'')+'>'+label+'</a>')
      .join('')+'</nav>':'';
  const schema=JSON.stringify({'@context':'https://schema.org','@type':'WebPage','name':page.title+' | Klypza','url':base,'description':page.description,'isPartOf':{'@type':'WebSite','name':'Klypza','url':'https://klypza.web.id/'}});
  const body='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(page.title)+' | Klypza</title><meta name="description" content="'+esc(page.description)+'"><meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="'+base+'"><meta property="og:type" content="website"><meta property="og:site_name" content="Klypza"><meta property="og:url" content="'+base+'"><meta property="og:title" content="'+esc(page.title)+' | Klypza"><meta property="og:description" content="'+esc(page.description)+'"><meta name="twitter:card" content="summary"><meta name="twitter:title" content="'+esc(page.title)+' | Klypza"><meta name="twitter:description" content="'+esc(page.description)+'"><meta name="theme-color" content="#111936"><link rel="icon" href="/klypza-mark.svg" type="image/svg+xml"><script type="application/ld+json">'+schema+'</script><style>*{box-sizing:border-box}body{margin:0;background:#f7f8fd;color:#111936;font:16px/1.7 system-ui,-apple-system,"Segoe UI",sans-serif}.wrap{max-width:900px;margin:0 auto;padding:28px 22px 56px}.brand{display:inline-flex;align-items:center;text-decoration:none}.brand img{display:block;width:36px;height:36px}.brand{gap:10px;color:#111936;font-size:1.35rem;font-weight:850}.nav{display:flex;flex-wrap:wrap;gap:10px 18px;margin:22px 0 34px;padding:14px 0;border-top:1px solid #e5e8f2;border-bottom:1px solid #e5e8f2}.nav a,.back{color:#245fc5;font-weight:650;text-decoration:none}.nav a[aria-current=page]{color:#111936;text-decoration:underline;text-underline-offset:5px}.card,.content-section{background:#fff;border:1px solid #e5e8f2;border-radius:18px;padding:clamp(22px,4vw,38px);box-shadow:0 12px 36px #1d284e0b}.card h1{font-size:clamp(2rem,5vw,2.8rem);line-height:1.15;letter-spacing:-.04em;margin:8px 0 14px}.intro{font-size:1.08rem;color:#46536d}.content-section{margin-top:16px;box-shadow:none}.content-section h2{font-size:1.2rem;line-height:1.3;margin:0 0 8px}.content-section p{margin:0;color:#536078}.content-section .policy-links{margin-top:12px;overflow-wrap:anywhere}.policy-nav{display:flex;flex-wrap:wrap;gap:8px;margin-top:24px}.policy-nav a{display:inline-flex;align-items:center;min-height:44px;padding:6px 12px;border:1px solid #e5e8f2;border-radius:10px;background:#fff;color:#245fc5;font-weight:650}.policy-nav a[aria-current=page]{background:#111936;color:#fff}.policy-nav a:focus-visible{outline:2px solid #245fc5;outline-offset:2px}.back{display:inline-block;margin-top:26px}@media(max-width:520px){.wrap{padding:20px 14px 40px}.nav{gap:9px 13px}.card,.content-section{border-radius:14px}}</style></head><body><main class="wrap"><a class="brand" href="/" aria-label="Klypza home"><img src="/klypza-mark.svg" alt="" width="36" height="36">Klypza</a><nav class="nav" aria-label="Main navigation">'+navHtml+'</nav><article class="card"><h1>'+esc(page.heading)+'</h1><p class="intro">'+esc(page.intro)+'</p></article>'+paragraphs+policyNav+'<a class="back" href="/">← Back to Klypza home</a></main></body></html>';
  return new Response(body.replace('</head>',webAnalyticsTag(env)+'</head>'),{headers:securityHeaders({'content-type':'text/html; charset=utf-8','cache-control':'public,max-age=3600'})});
}
function webAnalyticsTag(env){
  const token=String(env.CF_WEB_ANALYTICS_TOKEN||'');
  return /^[a-f0-9]{32}$/i.test(token)?'<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon=\'{"token":"'+token+'"}\'></script>':'';
}

function escapePublicText(value){
  return String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}

function publicWorkflowCard(page){
  const label=page?.platform==='YouTube'?'YouTube Shorts':page?.platform||'TikTok';
  return `<aside class="workflow-card" aria-label="Download guidance">
    <span class="section-kicker">QUICK START</span><h2>From link to file</h2>
    <ol class="workflow-steps"><li><strong>Copy</strong><span>Open a public video and copy its direct link.</span></li><li><strong>Process</strong><span>Select the platform and review the result.</span></li><li><strong>Save</strong><span>Press Download. A 10-second countdown starts before the file request.</span></li></ol>
    <div class="selected-guide" aria-live="polite"><p class="selected-label">Selected platform: <strong id="selectedPlatform">${escapePublicText(label)}</strong></p>
      <p id="selectedSummary">${escapePublicText(page?.summary||'Choose a supported public video link from the platform you select.')}</p>
      <p class="pattern-label">Link format</p><code id="acceptedPattern">${escapePublicText(page?.accepted||'Choose a platform to see its supported link format.')}</code>
      <p id="selectedResult">${escapePublicText(page?.result||'Available files depend on the original video and the provider.')}</p></div>
    <a class="quiet-link" href="/faq">Trouble with a link? Read the FAQ →</a>
  </aside>`;
}

function publicPlatformGuide(page){
  if(!page)return '<h2>How it works</h2><p>Choose TikTok, Instagram, Facebook, YouTube Shorts or Pinterest. Paste one direct public video post URL and process it. Choose a quality for YouTube Shorts when available. Press Download to start the 10-second countdown. Private, restricted, profile and unsupported links cannot be processed.</p><p><a href="/how-it-works">Read the help guide</a> or <a href="/faq">common questions</a>.</p>';
  return `<span class="section-kicker">${escapePublicText(page.platform.toUpperCase())} GUIDE</span><h2>Using the ${escapePublicText(page.title)}</h2>
    <p class="guide-lead">${escapePublicText(page.summary)}</p><div class="guide-grid">
    <section><h3>Copy the right link</h3><p>${escapePublicText(page.copy)}</p><p><strong>Accepted pattern:</strong> <code>${escapePublicText(page.accepted)}</code></p></section>
    <section><h3>What to expect</h3><p>${escapePublicText(page.result)}</p><p>${escapePublicText(page.limits)}</p></section>
    <section><h3>If it does not work</h3><p>${escapePublicText(page.help)}</p></section></div>
    <p class="guide-followup">Check that the original post still opens publicly. For other errors, see <a href="/faq">common questions</a> or <a href="/contact">contact Klypza</a>.</p>`;
}

function publicDownloaderPage(env,path='/'){
  const page=downloaderPages[path];
  const title=page?.title||'Free Social Video Downloader';
  const description=page?.description||'Save supported public videos from TikTok, Instagram Reels, Facebook Reels, YouTube Shorts and Pinterest without an account.';
  const canonical='https://klypza.web.id'+path;
  const platform=page?.platform||'TikTok';
  const platformLinks=Object.values(downloaderPages).filter(tool=>tool.path!==path).map(
    tool=>'<a href="'+tool.path+'"><strong>'+escapePublicText(tool.title)+'</strong><span>'+escapePublicText(tool.summary)+'</span></a>'
  ).join('');
  const platformButtons=Object.values(downloaderPages).map(tool=>{
    const active=tool.platform===platform,label=tool.platform==='YouTube'?'YouTube Shorts':tool.platform;
    return '<button class="platform'+(active?' active':'')+'" aria-pressed="'+active+'" data-platform="'+tool.platform+'" data-label="'+escapePublicText(label)+'" data-summary="'+escapePublicText(tool.summary)+'" data-accepted="'+escapePublicText(tool.accepted)+'" data-result="'+escapePublicText(tool.result)+'">'+escapePublicText(label)+'</button>';
  }).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | Klypza</title><meta name="description" content="${description}"><meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="${canonical}"><meta property="og:type" content="website"><meta property="og:site_name" content="Klypza"><meta property="og:url" content="${canonical}"><meta property="og:title" content="${title} | Klypza"><meta property="og:description" content="${description}"><meta name="twitter:card" content="summary"><meta name="twitter:title" content="${title} | Klypza"><meta name="twitter:description" content="${description}"><link rel="icon" href="/klypza-mark.svg" type="image/svg+xml"><link rel="stylesheet" href="/downloader.css?v=10"></head><body>
  <header><div class="nav"><a class="brand" href="/"><img src="/klypza-mark.svg" width="36" height="36" alt="">Klypza</a><nav aria-label="Main navigation"><a href="/how-it-works">Help</a><a href="/faq">FAQ</a><a href="/supported-platforms">Platforms</a><a href="/site-policies">Policies</a></nav></div></header>
  <section class="hero downloader-hero"><div class="hero-content"><span class="section-kicker">PUBLIC VIDEO TOOLS</span><h1>${page?title:'Download supported public videos, one link at a time.'}</h1><p>${page?description:'Choose a platform, paste one public video link and review what is available. No account or subscription.'}</p><div class="hero-facts"><span>One link at a time</span><span>No account</span><span>Public videos only</span></div></div></section>
  <main class="wrap downloader-layout"><div class="public-workspace"><section class="tool" id="downloader"><div class="tool-heading"><span class="section-kicker">YOUR WORKSPACE</span><h2>Video downloader</h2><p id="downloadInstructions">Select the source of your video, then paste its direct public link.</p></div><noscript><p>Enable JavaScript in your browser to process and download a video.</p></noscript><div class="platforms" id="platforms" role="group" aria-label="Video platform">${platformButtons}</div>
  <label for="videoUrl">Public video link</label><input id="videoUrl" aria-describedby="downloadInstructions acceptedPattern status" type="url" inputmode="url" maxlength="2000" placeholder="https://..." autocomplete="off"><button id="process" type="button">Process video</button><div class="status" id="status" role="status"></div><div class="result" id="result" role="region" aria-label="Video download results"></div><p class="legal">Only save videos you own or have permission to download. Copyright remains with the original creator, and each platform’s terms apply.</p></section>${publicWorkflowCard(page||downloaderPages['/tiktok-video-downloader'])}</div>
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
document.querySelectorAll('.platform').forEach(function(b){b.onclick=function(){if(busy)return;resetResult();selected=b.dataset.platform;document.querySelectorAll('.platform').forEach(function(x){x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});document.getElementById('selectedPlatform').textContent=b.dataset.label;document.getElementById('selectedSummary').textContent=b.dataset.summary;document.getElementById('acceptedPattern').textContent=b.dataset.accepted;document.getElementById('selectedResult').textContent=b.dataset.result;input.placeholder=selected==='YouTube'?'https://youtube.com/shorts/…':'https://…';input.focus();}});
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
  <section class="info platform-guide">${publicPlatformGuide(page)}</section><section class="info explore-tools"><span class="section-kicker">EXPLORE</span><h2>Choose another platform</h2><nav class="tool-links" aria-label="Download tools">${platformLinks}</nav><p><a href="/free-video-download-guide">Read the complete video download guide</a></p></section><footer class="site-footer">
  <div><a class="footer-brand" href="/">Klypza</a><p>Save supported public videos you have permission to download.</p></div>
  <nav aria-label="Site policies">
    <a href="/site-policies">Site Policies</a><a href="/terms">Terms</a><a href="/privacy-policy">Privacy</a>
    <a href="/copyright">Copyright</a><a href="/takedown">Report content</a><a href="/contact">Contact</a>
  </nav>
</footer></main>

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
<meta property="og:site_name" content="Klypza">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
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
<h2>Where is the downloaded file?</h2>
<p>Check your browser’s download list. On Android, look in Downloads or the Files app. On iPhone or iPad, check the Downloads folder in Files or your browser’s downloads. If the video opens in your browser instead, use its save or share option when available. The location can vary with your browser settings.</p>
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
  if(!env.SAVEAPI_KEY)return json({error:'not_configured',message:'The video service is temporarily unavailable.'},503);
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
  const target=url.searchParams.get('u')||'',rawName=url.searchParams.get('n')||'video.mp4',name=rawName.replace(/[^\w.\-]+/g,'_').slice(0,120),expires=Number(url.searchParams.get('e')||0),quality=String(url.searchParams.get('q')||''),sig=String(url.searchParams.get('s')||'');
  if(!expires||Date.now()>expires)return json({error:'expired',message:'This download link expired. Process the video again.'},410);
  if(!env.SAVEAPI_KEY)return json({error:'not_configured'},503);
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
    if (url.pathname === '/api/paddle/webhook') return json({error:'gone',message:'Billing is no longer available.'},410);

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
    if (url.pathname === '/sitemap.xml') return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['/',...Object.keys(downloaderPages),'/free-video-download-guide','/about','/how-it-works','/faq','/supported-platforms','/contact','/privacy-policy','/terms','/copyright','/takedown','/site-policies'].map(path=>'<url><loc>https://klypza.web.id'+path+'</loc></url>').join('')+'</urlset>',{headers:securityHeaders({'content-type':'application/xml; charset=utf-8'})});
    if (['/about','/how-it-works','/faq','/supported-platforms','/contact','/privacy-policy','/terms','/copyright','/takedown','/site-policies'].includes(url.pathname)) { if(request.method==='GET')ctx?.waitUntil(recordPublicVisit(request,env)); return infoPageResponse(url.pathname.slice(1),env); }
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

export function mediaUpstreamError(status) {
  if (status === 525 || status === 526) {
    return json({
      error: 'upstream_tls_error',
      message: 'The video host could not establish a secure connection. Try another quality or try again later.',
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

