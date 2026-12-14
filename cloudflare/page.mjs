export const INDEX_HTML = String.raw`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<meta name="color-scheme" content="light">
<title>Social Video Downloader for TikTok, Reels & Shorts | Klypza</title>
<meta name="description" content="Download supported public videos from TikTok, Instagram Reels, Facebook Reels, YouTube Shorts and Pinterest. Process links and save available videos individually or in batches with Klypza.">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#111936">
<link rel="canonical" href="https://klypza.web.id/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Klypza">
<meta property="og:url" content="https://klypza.web.id/">
<meta property="og:title" content="Social Video Downloader for TikTok, Reels & Shorts | Klypza">
<meta property="og:description" content="Download supported public videos from TikTok, Instagram Reels, Facebook Reels, YouTube Shorts and Pinterest. Process links and save available videos individually or in batches with Klypza.">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="Klypza — Public Social Video Downloader">
<meta name="twitter:description" content="Process public video links from TikTok, Instagram Reels, Facebook Reels, YouTube Shorts and Pinterest with Klypza.">
<link rel="icon" type="image/webp" href="/brand-icon.webp?v=2">
<link rel="apple-touch-icon" type="image/webp" href="/brand-icon.webp">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap" as="style" onload="this.onload=null;this.rel='stylesheet'"><noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap"></noscript>
<link rel="preload" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css" as="style" onload="this.onload=null;this.rel='stylesheet'"><noscript><link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css"></noscript>
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "name": "Klypza",
  "url": "https://klypza.web.id/",
  "applicationCategory": "MultimediaApplication",
  "operatingSystem": "Any",
  "inLanguage": "en",
  "description": "Klypza is a simple browser-based tool for processing supported public video links from TikTok, Instagram Reels, Facebook Reels, YouTube Shorts and Pinterest.",
  "isAccessibleForFree": true
}
</script>
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {"@type":"Question","name":"Is Klypza free to use?","acceptedAnswer":{"@type":"Answer","text":"The website is free to access. Successful video processing depends on the source platform and the availability of the configured download provider."}},
    {"@type":"Question","name":"Which platforms are supported?","acceptedAnswer":{"@type":"Answer","text":"Klypza is designed for supported public videos from TikTok, Instagram Reels, Facebook Reels, YouTube Shorts and Pinterest video Pins."}},
    {"@type":"Question","name":"Why did my video link fail?","acceptedAnswer":{"@type":"Answer","text":"A link can fail when a post is private, unavailable, restricted, unsupported, or not supported by the configured provider. Try a public video post URL."}},
    {"@type":"Question","name":"Can I download any video?","acceptedAnswer":{"@type":"Answer","text":"Only download videos you own or have permission to save. Respect copyright, privacy and each platform's terms."}},
    {"@type":"Question","name":"Can I download profile links?","acceptedAnswer":{"@type":"Answer","text":"No. Paste a direct video post URL rather than a profile or account URL."}}
  ]
}
</script>
<style>
:root{color-scheme:light;--ink:#111936;--muted:#64708a;--line:#e4e8f2;--paper:#fff;--wash:#f5f7fc;--brand:#1d5fc4;--brand-dark:#1d5fc4;--violet:#7928ca;--navy:#111936;--shadow:0 18px 50px rgba(29,40,78,.09);--radius:24px}
*{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{font-family:"DM Sans",system-ui,-apple-system,"Segoe UI",sans-serif;background:var(--wash);color:var(--ink);line-height:1.65;min-height:100vh;min-height:100dvh;overflow-x:hidden}
button,input,textarea,select{font:inherit}button{cursor:pointer}a{color:inherit}img{max-width:100%}
:focus-visible{outline:3px solid var(--violet);outline-offset:3px}
.site-header{position:relative;z-index:2;background:rgba(16,21,43,.98);color:#fff;border-bottom:1px solid rgba(255,255,255,.08)}
.nav-wrap{max-width:1160px;margin:auto;padding:17px 24px;display:flex;align-items:center;justify-content:space-between;gap:20px}
.logo{display:inline-flex;align-items:center;gap:11px;color:#fff;text-decoration:none;font-family:Manrope,sans-serif;font-size:1.12rem;font-weight:800;letter-spacing:-.04em}
.logo-mark{width:38px;height:38px;display:block;flex:0 0 38px;border-radius:13px;box-shadow:0 8px 22px rgba(40,120,240,.22)}
.nav-links{display:flex;gap:24px;align-items:center;font-size:.9rem;color:#d8def2}
.nav-links a{text-decoration:none}.nav-links a:hover{color:#fff}
.nav-cta{background:#fff;color:var(--navy)!important;padding:9px 15px;border-radius:999px;font-weight:700}
.container{width:min(1160px,100% - 40px);margin:0 auto}
.hero{position:relative;isolation:isolate;padding:64px 0 36px;background:radial-gradient(ellipse at 12% 10%,rgba(40,120,240,.20),transparent 35%),radial-gradient(ellipse at 85% 0%,rgba(121,40,202,.14),transparent 30%),var(--navy);color:#fff;overflow:hidden}
.hero:after{content:"";position:absolute;inset:0;z-index:-1;opacity:.18;background-image:radial-gradient(rgba(255,255,255,.45) .7px,transparent .7px);background-size:18px 18px;mask-image:linear-gradient(to bottom,black,transparent)}
.hero-inner{max-width:850px;margin:auto;text-align:center}
.eyebrow{display:inline-flex;align-items:center;gap:8px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);padding:7px 13px;border-radius:999px;color:#d9d5ff;font-size:.82rem;font-weight:700;letter-spacing:.02em}
.eyebrow i{color:#b58af0}
.hero h1{font-family:Manrope,sans-serif;font-size:clamp(2.35rem,6vw,4.55rem);line-height:1.08;letter-spacing:-.065em;margin:22px auto 17px;max-width:850px;font-weight:800;text-wrap:balance}
.hero h1 .accent{background:linear-gradient(90deg,#83b5ff,#b58af0);-webkit-background-clip:text;background-clip:text;color:transparent}
.hero-copy{font-size:clamp(1rem,2vw,1.15rem);color:#c6cde1;max-width:690px;margin:0 auto}
.platform-pills{display:flex;flex-wrap:wrap;justify-content:center;gap:9px;margin:25px auto 0}
.platform-pill{display:inline-flex;align-items:center;gap:8px;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.06);border-radius:999px;padding:8px 12px;color:#f5f6ff;font-size:.84rem;font-weight:600}
.platform-pill i{font-size:1rem}
main{padding-bottom:42px}

.tool-card{position:relative;max-width:920px;margin:0 auto;background:var(--paper);border:1px solid var(--line);border-radius:28px;padding:clamp(22px,4vw,42px);box-shadow:var(--shadow)}
.tool-heading{text-align:center;margin-bottom:27px}
.tool-heading .mini-icon{width:52px;height:52px;border-radius:17px;background:#eaf1ff;color:var(--brand);display:grid;place-items:center;margin:0 auto 14px;font-size:1.25rem}
.tool-heading h2{font-family:Manrope,sans-serif;font-size:clamp(1.45rem,3vw,2rem);line-height:1.25;letter-spacing:-.04em;margin-bottom:8px}
.tool-heading p{color:var(--muted);width:100%;max-width:480px;margin:0 auto!important;text-align:center!important;line-height:1.65}
#configBanner{margin:0 0 18px;border-radius:12px;padding:12px 15px;font-size:.9rem;line-height:1.5}
.banner.warn{background:#fff7e4;border:1px solid #f2dfab;color:#855700}
.platform-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin:24px 0}
.platform-btn{min-height:80px;border:1px solid var(--line);border-radius:16px;background:#fff;color:var(--ink);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;padding:12px 7px;font-size:.8rem;font-weight:700;transition:transform .18s,border-color .18s,background .18s}
.platform-btn i{font-size:1.35rem}
.platform-btn:hover{transform:translateY(-2px);border-color:#9bbcff}
.platform-btn.active{background:#eaf1ff;border-color:var(--brand);color:var(--brand);box-shadow:inset 0 0 0 1px var(--brand)}
.field-label{display:block;font-weight:700;font-size:.94rem;margin-bottom:8px}
.input-field{display:block;width:100%;min-height:142px;resize:vertical;padding:16px;border:1px solid #cbd8f0;border-radius:15px;background:#fbfcff;color:var(--ink);font-size:1rem;line-height:1.55;transition:border-color .15s,box-shadow .15s}
.input-field::placeholder{color:#9aa3b6}.input-field:focus{outline:none;border-color:var(--brand);box-shadow:0 0 0 4px rgba(40,120,240,.12)}
.input-hint{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;color:var(--muted);font-size:.82rem;margin-top:9px}
.options-row{display:flex;justify-content:space-between;align-items:center;gap:18px;flex-wrap:wrap;margin:24px 0}
.check{display:flex;align-items:flex-start;gap:10px;font-size:.9rem;color:#3b465c}
.check input{width:18px;height:18px;margin-top:4px;accent-color:var(--brand)}
.select-wrap{display:flex;align-items:center;gap:10px;color:#3b465c;font-size:.88rem;font-weight:600}
.select-wrap select{border:1px solid var(--line);border-radius:10px;background:#fff;padding:9px 30px 9px 11px;min-height:42px}
.btn-submit{width:100%;display:flex;align-items:center;justify-content:center;gap:10px;min-height:56px;border:0;border-radius:15px;background:linear-gradient(100deg,var(--brand),var(--violet));color:#fff;font-weight:800;font-size:1rem;box-shadow:0 10px 24px rgba(40,120,240,.24);transition:transform .15s,filter .15s}
.btn-submit:hover{filter:brightness(1.04);transform:translateY(-1px)}.btn-submit:disabled{opacity:.65;cursor:wait;transform:none}
.legal{color:var(--muted);font-size:.76rem;line-height:1.5;text-align:center;text-wrap:balance;width:100%;max-width:600px;margin:12px auto 0;padding:0 8px}
.status-container{margin-top:28px;padding-top:23px;border-top:1px solid var(--line)}
.status-container h2{font-family:Manrope,sans-serif;font-size:1.15rem;text-align:center}
.progress-bar{height:8px;border-radius:999px;background:#eceef7;overflow:hidden;margin:15px 0 8px}
.progress-fill{height:100%;width:0;background:linear-gradient(90deg,var(--brand),var(--violet));border-radius:inherit;transition:width .2s}
.status-sub{text-align:center;color:var(--muted);font-size:.86rem;overflow-wrap:anywhere}
.kloter-bar{display:grid;gap:12px;margin-top:16px}.batch-card{border:1px solid var(--line);border-radius:15px;padding:15px;margin-top:12px;background:#fff}
.batch-header{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}.link-title{font-weight:700;overflow-wrap:anywhere}.muted{font-size:.84rem;color:var(--muted)}.error-row{margin-top:8px;color:#b42318;font-size:.9rem}.note-row{padding:9px 11px;background:#fff6df;color:#875a00;border-radius:9px;font-size:.85rem;margin-bottom:10px}
.item-list{display:grid;gap:10px}.item-row{display:flex;align-items:center;gap:12px;min-width:0;padding:10px;border:1px solid #edf0f7;border-radius:12px}
.thumb{width:62px;height:62px;flex:0 0 62px;object-fit:cover;border-radius:10px;background:#f0f2f9;display:grid;place-items:center;color:#7c83a0}
.item-meta{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1;font-size:.86rem;overflow-wrap:anywhere}.badge{display:inline-flex;align-self:flex-start;padding:3px 8px;border-radius:999px;background:#e6faf4;color:#087d69;font-size:.73rem;font-weight:700}.badge.warn{background:#fff0d2;color:#8b5900}
.btn-download{display:inline-flex;align-items:center;justify-content:center;gap:7px;border:1px solid #c6d9ff;border-radius:10px;background:#eef4ff;color:#1d5fc4;text-decoration:none;font-size:.85rem;font-weight:800;padding:10px 13px;white-space:nowrap}.btn-download:hover{background:#dceaff}
.content-section{max-width:920px;margin:26px auto 0;background:#fff;border:1px solid var(--line);border-radius:24px;padding:clamp(22px,4vw,38px)}
.section-kicker{font-size:.75rem;font-weight:800;text-transform:uppercase;letter-spacing:.14em;color:var(--brand);margin-bottom:8px}
.content-section h2{font-family:Manrope,sans-serif;font-size:clamp(1.35rem,3vw,1.8rem);line-height:1.25;letter-spacing:-.035em;margin-bottom:12px}
.content-section h3{font-family:Manrope,sans-serif;font-size:1.02rem;line-height:1.35;margin:20px 0 6px}
.content-section p{color:#566178;margin:8px 0}.steps-grid,.platform-info-grid,.benefit-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:13px;margin-top:20px}
.info-card{border:1px solid var(--line);border-radius:16px;padding:17px;background:#fcfcff}
.info-card .step-num{width:32px;height:32px;display:grid;place-items:center;border-radius:10px;background:#eaf1ff;color:var(--brand);font-weight:800;margin-bottom:12px}
.info-card h3{margin:0 0 7px}.info-card p{font-size:.9rem;margin:0}
.platform-info-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
.platform-info{display:flex;gap:13px;align-items:flex-start;border-bottom:1px solid #eef0f6;padding:14px 0}.platform-info:last-child{border-bottom:0}
.platform-info .platform-symbol{width:40px;height:40px;flex:0 0 40px;border-radius:12px;background:#eaf1ff;color:var(--brand);display:grid;place-items:center;font-size:1.1rem}
.platform-info h3{margin:0 0 4px}.platform-info p{font-size:.9rem;margin:0}
.faq-list details{border-top:1px solid var(--line);padding:16px 0}.faq-list details:first-child{margin-top:12px}.faq-list summary{font-weight:700;cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:14px}.faq-list summary::-webkit-details-marker{display:none}.faq-list summary:after{content:"+";color:var(--brand);font-size:1.2rem;font-weight:700}.faq-list details[open] summary:after{content:"−"}.faq-list details p{padding-right:25px;margin-top:8px}
.notice{padding:15px 17px;border-radius:14px;background:#f2ebff;border:1px solid #e6d8f7;color:#5b347d;margin-top:16px;font-size:.9rem}
.site-footer{margin-top:48px;background:var(--navy);color:#d6dced;padding:34px 20px calc(28px + env(safe-area-inset-bottom))}
.footer-inner{max-width:1160px;margin:auto;display:flex;align-items:flex-start;justify-content:space-between;gap:26px;flex-wrap:wrap}
.footer-brand{max-width:390px}.footer-brand .logo{margin-bottom:12px}.footer-brand p{font-size:.88rem;color:#aeb8d0}
.footer-links{display:flex;gap:12px 20px;flex-wrap:wrap;font-size:.88rem}.footer-links a{color:#d6dced;text-decoration:none}.footer-links a:hover{color:#fff;text-decoration:underline}
.copyright{max-width:1160px;margin:24px auto 0;padding-top:17px;border-top:1px solid rgba(255,255,255,.12);font-size:.8rem;color:#98a3bd}
.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@media(max-width:760px){.nav-wrap{padding:14px 18px}.nav-links{gap:14px}.nav-links a:not(.nav-cta){display:none}.nav-links a[href='/login']{display:inline-block}.hero{padding:48px 0 30px}.container{width:min(100% - 28px,1160px)}.platform-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.platform-btn{min-height:74px}.steps-grid,.benefit-grid{grid-template-columns:1fr}.platform-info-grid{grid-template-columns:1fr}.content-section,.tool-card{border-radius:20px}}
@media(max-width:430px){.container{width:calc(100% - 20px)}.logo{font-size:1rem}.logo-mark{width:34px;height:34px;flex-basis:34px}.nav-cta{padding:8px 11px;font-size:.82rem}.hero h1{font-size:2.25rem}.hero-copy{font-size:.96rem}.platform-pills{gap:7px}.platform-pill{font-size:.76rem;padding:7px 9px}.tool-card,.content-section{padding:19px}.platform-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.platform-btn:last-child{grid-column:span 2}.input-hint{font-size:.78rem}.options-row{align-items:flex-start}.select-wrap{width:100%;justify-content:space-between}.item-row{flex-wrap:wrap}.item-meta{min-width:calc(100% - 80px)}.item-row .btn-download{width:100%}.batch-header{align-items:flex-start;flex-direction:column}.footer-links{gap:12px 15px}}
.pricing-grid{align-items:stretch}.pricing-card{display:flex;flex-direction:column;gap:8px}.pricing-card h3{font-size:1.25rem;margin:8px 0 0}.plan-price{font-family:Manrope,sans-serif;font-size:2.2rem;font-weight:800;letter-spacing:-.05em}.plan-price small{font-family:"DM Sans",sans-serif;font-size:.85rem;font-weight:500;letter-spacing:0;color:#64708a}.plan-tag{font-size:.86rem;color:#64708a!important}.pricing-card ul{list-style:none;display:grid;gap:9px;padding:10px 0 18px;flex:1}.pricing-card li{font-size:.9rem;color:#3b465c;padding-left:23px;position:relative}.pricing-card li:before{content:"✓";position:absolute;left:0;color:#2878f0;font-weight:900}.pricing-card .btn-download{width:100%;margin-top:auto}.premium-card{border-color:#bba3e8;box-shadow:0 10px 30px rgba(121,40,202,.08)}.plan-disabled{opacity:.65;cursor:not-allowed}
#accountPanel input:focus{outline:3px solid rgba(40,120,240,.18);border-color:#2878f0}
#accountPanel .steps-grid{grid-template-columns:repeat(3,minmax(0,1fr))}
@media(max-width:760px){#accountPanel .steps-grid{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*,*:before,*:after{transition:none!important;animation:none!important}}
body{background:#f8f9ff;color:#111936}.site-header{background:rgba(255,255,255,.96);color:#111936;border-bottom:1px solid #e8eaf4;backdrop-filter:blur(14px)}.logo{color:#111936}.nav-links{color:#303854}.nav-cta{background:linear-gradient(100deg,#1681f5,#8328e6);color:white!important;border-radius:12px}.public-hero{background:linear-gradient(110deg,#f8fbff,#f0f2ff 58%,#f7efff);color:#111936;padding:65px 0 45px}.public-hero-grid{display:grid;grid-template-columns:1.05fr .95fr;gap:32px;align-items:center}.public-hero-copy{text-align:left;max-width:620px}.public-hero .eyebrow{background:#eeeaff;color:#592bd4;border-color:#ddd3ff}.public-hero h1{font-size:clamp(2.5rem,5vw,4.2rem);color:#111936;margin:20px 0 16px;max-width:650px}.public-hero h1 .accent{background:linear-gradient(90deg,#087cf2,#8629df);-webkit-background-clip:text;background-clip:text;color:transparent}.public-hero .hero-copy{color:#5c6680;margin:0}.hero-actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:24px}.hero-primary,.hero-secondary{display:inline-flex;align-items:center;gap:9px;text-decoration:none;border-radius:13px;padding:13px 20px;font-weight:800}.hero-primary{background:linear-gradient(100deg,#167df4,#7b2ce1);color:white}.hero-secondary{border:1px solid #bbaaf3;background:white;color:#5429d2}.hero-benefits{display:flex;gap:18px;flex-wrap:wrap;margin-top:20px;font-size:.86rem;font-weight:700}.hero-benefits i{color:#0aa978}.public-hero .platform-pills{justify-content:flex-start;margin:22px 0 0}.public-hero .platform-pill{background:#fff;color:#35405c;border:1px solid #e3e6f2}.public-hero .platform-pill i{color:#7132e4}.hero-visual{position:relative;min-height:360px;display:grid;place-items:center;background:radial-gradient(ellipse,#d4d5ff 0%,transparent 68%)}.visual-window{width:min(420px,90%);height:275px;border:9px solid #fff;border-radius:30px;background:linear-gradient(140deg,#17358d,#5e2bdc 75%,#a32ce5);box-shadow:0 25px 60px #5942aa40;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;transform:rotate(-4deg)}.visual-brand{display:flex;align-items:center;gap:10px;font-size:2rem}.visual-progress{width:65%;height:11px;border-radius:99px;background:#ffffff55;margin-top:30px;overflow:hidden}.visual-progress span{display:block;width:65%;height:100%;background:linear-gradient(90deg,#05d6ef,#fff)}.visual-download{position:absolute;right:13%;bottom:18%;width:55px;height:55px;border-radius:18px;background:white;color:#642bdd;display:grid;place-items:center;font-size:1.3rem}.visual-window p{color:#eeeaff;margin-top:18px}.float-platform{position:absolute;width:50px;height:50px;border-radius:16px;background:#fff;display:grid;place-items:center;box-shadow:0 10px 25px #20205022;font-size:1.6rem}.float-platform.youtube{top:8%;left:7%;color:#f22}.float-platform.tiktok{top:7%;right:6%;color:#111}.float-platform.instagram{bottom:14%;left:6%;color:#d32ca4}.float-platform.facebook{bottom:9%;right:9%;color:#1877f2}.float-platform.pinterest{top:46%;right:0;color:#bd081c}.public-main{padding-top:14px}.public-main .tool-card,.public-main .public-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;align-items:center;max-width:1100px}.stat-item{display:grid;grid-template-columns:45px 1fr;column-gap:10px;align-items:center}.stat-item i{grid-row:span 2;width:44px;height:44px;border-radius:14px;background:#f0eaff;color:#6b30e3;display:grid;place-items:center;font-size:1.2rem}.stat-item strong{font-size:1.45rem}.stat-item span{font-size:.85rem;color:#64708a}.stats-note{grid-column:1/-1;text-align:center;font-size:.76rem!important;color:#68738a!important;margin:0!important;min-width:0;width:100%;max-width:100%;box-sizing:border-box;overflow-wrap:anywhere}.public-stats{min-width:0;max-width:100%;box-sizing:border-box}.public-stats>*{min-width:0;max-width:100%;box-sizing:border-box}.public-features,.public-pricing,.public-reviews{max-width:1100px}.feature-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:22px}.feature-tile{border:1px solid #e6e8f3;border-radius:17px;padding:21px;background:#fff}.feature-tile>i{font-size:1.65rem;color:#7031e5;margin-bottom:12px}.feature-tile h3{margin:0 0 7px}.feature-tile p{font-size:.9rem;margin:0}.standard-card{border-color:#aa9af0;box-shadow:0 10px 30px #6c3cd219}.review-promise{display:flex;gap:15px;align-items:center;padding:18px;background:#f5f1ff;border:1px solid #e7ddff;border-radius:15px;margin-top:16px}.review-promise>i{font-size:1.8rem;color:#edb500}.review-promise div{display:grid}.review-promise span{font-size:.88rem;color:#68718a}.dashboard-downloader-intro{margin:28px 0 14px}.dashboard-downloader-intro p{color:#64708a}#dashboardCard #video-tool{max-width:none;margin:0 0 24px}@media(max-width:850px){.public-hero-grid{grid-template-columns:1fr}.public-hero-copy{text-align:center;margin:auto}.public-hero .hero-copy{margin:auto}.public-hero .platform-pills,.hero-benefits{justify-content:center}.hero-visual{min-height:280px}.public-stats{grid-template-columns:1fr}.stat-item{max-width:300px;width:100%;margin:auto}}@media(max-width:650px){.public-hero{padding:45px 0 30px}.public-hero h1{font-size:2.45rem}.hero-visual{min-height:230px}.visual-window{height:210px;width:78%}.float-platform{width:42px;height:42px;font-size:1.35rem}.feature-grid{grid-template-columns:1fr}} 
/* Brand lockup and visual system based on the approved Klypza reference */
:root{--klypza-navy:#09143d;--klypza-blue:#087cf5;--klypza-purple:#7825e9;--klypza-cyan:#06c9ee}
.site-header{position:sticky;top:0;z-index:50;background:rgba(255,255,255,.82);backdrop-filter:blur(18px);box-shadow:0 5px 28px rgba(26,36,91,.045)}
.nav-wrap{max-width:1280px}.brand-wordmark{display:block;width:150px;height:auto;max-height:44px;object-fit:contain}.logo{display:flex;align-items:center;min-width:160px}.nav-links{align-items:center;gap:clamp(12px,2vw,28px)}.nav-links a{font-weight:650;color:#111936;text-decoration:none}.nav-links .nav-home{color:#5525d9;background:#f0eaff;padding:9px 15px;border-radius:30px}.nav-links .nav-login{border:1px solid #7951ee;border-radius:12px;padding:10px 20px}.nav-links .nav-cta{padding:12px 22px;box-shadow:0 8px 22px rgba(99,43,221,.2)}
.public-hero{padding:38px 0 28px;background:radial-gradient(ellipse at 78% 45%,rgba(142,127,255,.20),transparent 38%),linear-gradient(110deg,#f9fbff 0%,#f0f2ff 56%,#f8f1ff 100%);overflow:hidden}
.public-hero-grid{max-width:1280px;grid-template-columns:1fr 1fr;gap:34px;min-height:390px}
.public-hero-copy{text-align:left}.public-hero .eyebrow{display:inline-flex;align-items:center;gap:8px;background:#eeeaff;border:1px solid #e0d7ff;color:#33218d;border-radius:30px;padding:8px 14px;font-size:.85rem;font-weight:750}
.public-hero h1{font-size:clamp(2.65rem,4.2vw,3.8rem);line-height:1.04;letter-spacing:-.055em;max-width:650px;margin:20px 0 16px;color:#07143d}
.public-hero .hero-copy{font-size:1.08rem;line-height:1.58;max-width:580px;color:#465273}
.hero-primary{padding:15px 27px;border-radius:13px;background:linear-gradient(105deg,#5524e9,#7925e9);box-shadow:0 12px 28px rgba(101,40,220,.22)}
.hero-secondary{padding:14px 25px;border-radius:13px;border:1.4px solid #7854f1;color:#4422cf;background:rgba(255,255,255,.62)}
.hero-benefits{gap:24px;margin-top:25px;font-size:.9rem;font-weight:650;color:#172347}.hero-benefits span{display:flex;align-items:center;gap:7px}.hero-benefits i{font-size:1.05rem;color:#0d9c86}
.public-hero .platform-pills{display:none}
.hero-visual{min-height:380px;background:radial-gradient(ellipse,rgba(173,173,255,.34),transparent 68%)}
.visual-window{width:min(460px,88%);height:290px;border:10px solid rgba(255,255,255,.94);border-radius:34px;background:linear-gradient(140deg,#5141d6 0%,#3026a5 50%,#7825e9 100%);box-shadow:0 28px 55px rgba(73,54,190,.24);transform:rotate(-4deg)}
.visual-brand{display:flex;align-items:center;gap:10px;font-size:2rem}.visual-brand img{width:116px;height:82px;object-fit:contain;filter:drop-shadow(0 5px 8px rgba(13,11,70,.2))}.footer-wordmark{display:block;width:240px;height:auto;max-height:76px;object-fit:contain}
.visual-progress{width:60%;margin-top:24px}.visual-download{width:62px;height:62px;border-radius:50%;right:12%;bottom:15%;font-size:1.4rem}
.float-platform{width:62px;height:62px;border-radius:20px;font-size:1.9rem;box-shadow:0 13px 30px rgba(40,37,100,.16)}
.float-platform.youtube{top:3%;left:6%}.float-platform.tiktok{top:4%;right:4%}.float-platform.instagram{bottom:20%;right:0;left:auto}.float-platform.facebook{bottom:17%;left:2%;right:auto}.float-platform.pinterest{top:62%;right:10%}
.public-main{max-width:none;padding-top:8px}.public-main>.container{max-width:1280px}
.public-stats{max-width:1280px;margin:0 auto 12px;padding:17px 26px;grid-template-columns:repeat(3,1fr);background:rgba(255,255,255,.8);border:1px solid #e5e7f2;border-radius:18px;box-shadow:0 12px 32px rgba(39,44,103,.06)}
.stat-item{grid-template-columns:50px 1fr;column-gap:12px}.stat-item i{width:45px;height:45px;border-radius:50%;background:transparent;color:#6327df;font-size:1.8rem}.stat-item strong{font-size:1.42rem;color:#0c1741}.stat-item span{color:#58627d}.stats-note{margin-top:4px!important}
.public-features{max-width:1280px;padding-top:12px}.public-features h2{font-size:1.85rem;color:#0b1742}.feature-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}.feature-tile{min-height:168px;border-radius:18px;background:rgba(255,255,255,.83);box-shadow:0 10px 25px rgba(31,40,90,.045);padding:20px}.feature-tile>i{font-size:1.65rem;color:#6b2be8}.feature-tile h3{font-size:1.02rem;color:#111b43}.feature-tile p{line-height:1.45;color:#53607e}
.public-pricing{max-width:1280px}.public-pricing h2,.public-reviews h2{color:#0b1742}
.public-pricing .pricing-grid{grid-template-columns:repeat(3,minmax(0,1fr))}
.public-pricing .pricing-card{border-radius:20px;background:rgba(255,255,255,.9);box-shadow:0 12px 28px rgba(34,41,92,.06)}
.public-pricing .premium-card{background:linear-gradient(145deg,#6953ef,#7421d8);color:#fff}.public-pricing .premium-card h3,.public-pricing .premium-card li,.public-pricing .premium-card .plan-price,.public-pricing .premium-card .plan-price small{color:#fff!important}
.public-reviews{max-width:1280px}
.review-promise{background:#fff;border-color:#e7e4f6}
#dashboardCard .brand-wordmark{width:135px}
@media(max-width:900px){.public-hero-grid{grid-template-columns:1fr 1fr;gap:14px}.public-hero h1{font-size:clamp(2.3rem,5vw,3.1rem)}.feature-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.nav-links{gap:10px}.nav-links .nav-login{padding:8px 12px}.nav-links .nav-cta{padding:9px 13px}}
@media(max-width:650px){.nav-wrap{gap:10px;padding:10px 14px}.brand-wordmark{width:118px}.logo{min-width:120px}.nav-links{gap:7px}.nav-links a:not(.nav-cta):not(.nav-login){display:none}.nav-links .nav-login{padding:8px 10px;font-size:.82rem}.nav-links .nav-cta{padding:9px 11px;font-size:.82rem}.public-hero{padding:36px 0 16px}.public-hero-grid{grid-template-columns:1fr}.public-hero-copy{text-align:left}.public-hero h1{font-size:2.65rem;line-height:1.02}.public-hero .hero-copy{font-size:1rem}.hero-actions{gap:9px}.hero-primary,.hero-secondary{padding:12px 15px}.hero-benefits{gap:12px;font-size:.78rem}.hero-visual{min-height:260px}.visual-window{height:220px;width:76%}.float-platform{width:45px;height:45px;border-radius:15px;font-size:1.4rem}.public-stats{grid-template-columns:1fr;padding:15px;gap:8px}.stat-item{max-width:100%;margin:0}.feature-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.feature-tile{padding:15px;min-height:160px}.public-pricing .pricing-grid{grid-template-columns:1fr}}
/* Refined Klypza wordmark and hero composition */
.visual-brand{width:min(78%,300px);justify-content:center;position:relative;z-index:4}
.visual-brand img{display:block;width:100%;height:auto;max-height:none;object-fit:contain}
.visual-window{position:relative;z-index:2;padding:22px 18px;box-sizing:border-box}
.visual-window p{position:relative;z-index:5;text-align:center;width:100%;max-width:85%;margin:22px auto 0;line-height:1.35;font-size:clamp(.82rem,1.8vw,1rem);white-space:normal}
.visual-progress{position:relative;z-index:3;margin-top:25px}
.visual-download{z-index:4;right:7%;bottom:26%;width:48px;height:48px;border-radius:50%;box-shadow:0 8px 24px #17114a35}
.float-platform{z-index:1}
.float-platform.youtube{top:1%;left:4%}
.float-platform.tiktok{top:0;right:4%}
.float-platform.instagram{bottom:4%;left:2%}
.float-platform.facebook{bottom:2%;right:5%}
.float-platform.pinterest{top:37%;right:-1%}
@media(max-width:650px){
 .visual-brand{width:76%;max-width:250px}
 .visual-window{padding:18px 14px}
 .visual-window p{max-width:78%;font-size:.78rem;margin-top:17px}
 .visual-progress{margin-top:20px}
 .visual-download{right:5%;bottom:28%;width:42px;height:42px}
 .float-platform.pinterest{top:32%;right:-2%}
}

/* Keep the hero slogan clear of the download badge */
.visual-window{position:relative}
.visual-window p{
  width:72%;
  max-width:72%;
  align-self:flex-start;
  margin:20px 0 0 8%;
  text-align:left;
  line-height:1.28;
  position:relative;
  z-index:6;
  overflow-wrap:normal;
}
.visual-download{
  right:6%;
  bottom:12%;
  top:auto;
  z-index:4;
}
@media(max-width:650px){
  .visual-window p{
    width:70%;
    max-width:70%;
    margin:16px 0 0 7%;
    font-size:.76rem;
    line-height:1.25;
  }
  .visual-download{right:5%;bottom:11%;width:42px;height:42px}
}


/* Keep the hero slogan clear of the download badge */
.visual-window p{
  width:72%;
  max-width:72%;
  align-self:flex-start;
  margin:20px 0 0 8%;
  text-align:left;
  line-height:1.28;
  position:relative;
  z-index:6;
  overflow-wrap:normal;
}
.visual-download{
  right:6%;
  bottom:12%;
  top:auto;
  z-index:4;
}
@media(max-width:650px){
  .visual-window p{
    width:70%;
    max-width:70%;
    margin:16px 0 0 7%;
    font-size:.76rem;
    line-height:1.25;
  }
  .visual-download{right:5%;bottom:11%;width:42px;height:42px}
}


/* Final hero composition: social platform badges remain fully visible */
.hero-visual{isolation:isolate;overflow:visible}
.visual-window{position:relative;z-index:2}
.float-platform{z-index:5}
.visual-brand{width:min(78%,300px);display:flex;justify-content:center;align-items:center}
.visual-brand img{width:100%;height:auto;max-height:none;object-fit:contain}
.visual-window p{width:72%;max-width:72%;margin:20px 0 0 7%;align-self:flex-start;text-align:left;position:relative;z-index:6;line-height:1.28}
.visual-download{right:6%;bottom:12%;top:auto;z-index:4}
@media(max-width:650px){
 .hero-visual{min-height:300px;margin:10px 0 18px}
 .visual-window{width:76%;height:220px;padding:18px 14px}
 .visual-brand{width:78%;max-width:250px}
 .visual-progress{width:60%;margin-top:20px}
 .visual-window p{width:70%;max-width:70%;margin:16px 0 0 6%;font-size:.76rem;line-height:1.25}
 .visual-download{right:5%;bottom:11%;width:42px;height:42px}
 .float-platform{z-index:5;width:45px;height:45px;border-radius:15px;font-size:1.4rem}
 .float-platform.youtube{top:0;left:0}
 .float-platform.tiktok{top:0;right:0}
 .float-platform.facebook{bottom:0;left:0}
 .float-platform.instagram{bottom:0;right:0;left:auto}
 .float-platform.pinterest{top:43%;right:-1%}
}


/* Klypza hero: one authoritative responsive layout */
.hero-visual{position:relative;overflow:visible;isolation:isolate}
.visual-window{position:relative;z-index:2}
.visual-brand{width:min(86%,340px);display:flex;align-items:center;justify-content:center;position:relative;z-index:4}
.visual-brand img{display:block;width:100%;height:auto;max-height:none;object-fit:contain}
.visual-download{z-index:4;right:7%;bottom:12%;top:auto}
.float-platform{position:absolute;z-index:6;width:52px;height:52px;border-radius:16px}
.float-platform.youtube{top:1%;left:2%;right:auto;bottom:auto}
.float-platform.tiktok{top:1%;right:2%;left:auto;bottom:auto}
.float-platform.pinterest{top:43%;right:-1%;left:auto;bottom:auto}
.float-platform.facebook{bottom:1%;left:2%;right:auto;top:auto}
.float-platform.instagram{bottom:1%;right:2%;left:auto;top:auto}
@media(max-width:650px){
 .hero-visual{min-height:300px;margin:10px 0 18px}
 .visual-window{width:76%;height:220px;padding:18px 14px}
 .visual-brand{width:88%;max-width:270px}
 .visual-progress{width:60%;margin-top:20px}
 .visual-window p{width:70%;max-width:70%;margin:16px 0 0 6%;font-size:.76rem;line-height:1.25}
 .visual-download{right:5%;bottom:11%;width:42px;height:42px}
 .float-platform{z-index:6;width:45px;height:45px;border-radius:15px;font-size:1.4rem}
 .float-platform.youtube{top:0;left:0}
 .float-platform.tiktok{top:0;right:0}
 .float-platform.pinterest{top:43%;right:-1%}
 .float-platform.facebook{bottom:0;left:0}
 .float-platform.instagram{bottom:0;right:0}
}


/* Hero tagline: align its visual center with the loading bar */
.visual-window p{width:72%;max-width:72%;margin:20px auto 0;align-self:center;text-align:center;line-height:1.28;position:relative;z-index:6;overflow-wrap:normal}
@media(max-width:650px){.visual-window p{width:76%;max-width:76%;margin:16px auto 0;align-self:center;text-align:center;font-size:.76rem;line-height:1.25}}

/* Keep dashboard tab panels explicitly hidden until selected */
#dashboardCard [hidden]{display:none!important}#dashboardCard .profile-panel{display:block}#dashboardCard #overviewPanel[hidden],#dashboardCard #profilePanel[hidden],#dashboardCard #plansPanel[hidden]{display:none!important}
/* Dashboard profile navigation */
.profile-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:22px 0 18px;padding:6px;border:1px solid #e5e9f2;border-radius:14px;background:#f8faff}.profile-tab{border:0;background:transparent;color:#566178;padding:10px 15px;border-radius:10px;font:inherit;font-weight:650;cursor:pointer}.profile-tab.active{background:#fff;color:#245fc5;box-shadow:0 2px 10px rgba(20,35,70,.08)}.profile-panel{padding:22px;border:1px solid #e5e9f2;border-radius:16px;background:#fff;margin-bottom:20px}.profile-details{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:18px 0 24px}.profile-details>div{display:grid;gap:5px;padding:13px;border:1px solid #edf0f5;border-radius:12px;min-width:0}.profile-details span{font-size:.82rem;color:#68748b}.profile-details strong{overflow-wrap:anywhere}.profile-security{border-top:1px solid #edf0f5;padding-top:20px}.profile-form{display:grid;gap:12px;max-width:520px}.profile-form label{display:grid;gap:6px;font-weight:600}.profile-form input{width:100%;padding:12px;border:1px solid #d8deea;border-radius:10px;font:inherit}.profile-plan-actions{padding:16px;border:1px solid #e8ebf4;border-radius:14px;background:#fbfcff}.profile-plan-actions p{color:#64708a;font-size:.9rem;margin-bottom:0}.password-input-row{display:flex;gap:8px;align-items:stretch}.password-input-row input{flex:1;min-width:0}.password-toggle{border:1px solid #d8deea;border-radius:10px;background:#fff;color:#245fc5;padding:0 14px;font:inherit;font-weight:650;cursor:pointer}.membership-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:18px 0}.membership-grid>div{display:grid;gap:5px;padding:14px;border:1px solid #edf0f5;border-radius:12px;min-width:0}.membership-grid span{font-size:.82rem;color:#68748b}.membership-grid strong{overflow-wrap:anywhere}.profile-plan-actions{display:flex;flex-wrap:wrap;gap:12px;align-items:center}.profile-plan-actions p{flex-basis:100%}.profile-plan-actions button:disabled{opacity:.55;cursor:not-allowed}@media(max-width:600px){.membership-grid{grid-template-columns:1fr}.password-toggle{padding:0 11px}}@media(max-width:600px){.profile-panel{padding:16px}.profile-details{grid-template-columns:1fr}.profile-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}.profile-tab{padding:10px 6px;font-size:.86rem}}
/* Dashboard ads and mobile layout refinements */
#dashboardCard 



#dashboardCard{overflow:hidden}
#dashboardCard .dashboard-downloader-intro,#dashboardCard .content-section{min-width:0}
@media(max-width:600px){
  .nav-wrap{padding:12px 14px;gap:10px}
  .nav-links{gap:8px}
  .container{width:calc(100% - 20px)}
  #dashboardCard{padding:18px 14px;border-radius:18px}
  #dashboardCard h1,#dashboardCard h2{overflow-wrap:anywhere}
  #dashboardCard 
  
  #dashboardCard .btn-download{min-height:42px;padding:9px 12px}
  #dashboardCard .item-row{min-width:0}
  #dashboardCard .item-meta{overflow-wrap:anywhere}
}
/* Klypza dashboard refresh — unified blue/violet workspace */
#dashboardCard{width:min(1280px,calc(100% - 40px));max-width:1280px!important;margin:34px auto 64px!important;padding:clamp(18px,3vw,34px)!important;border:1px solid #e6eaf5;border-radius:28px;background:linear-gradient(145deg,#fff 0%,#fbfcff 65%,#f7f4ff 100%);box-shadow:0 22px 65px rgba(20,34,82,.08);display:grid;grid-template-columns:220px minmax(0,1fr);grid-template-rows:auto auto auto;gap:0 26px}
#dashboardCard>.dashboard-welcome{grid-column:1/-1;display:flex;justify-content:space-between;align-items:center;gap:20px;padding:clamp(22px,3.5vw,38px);margin:-1px -1px 22px;border-radius:22px;background:radial-gradient(circle at 85% 12%,rgba(177,143,255,.28),transparent 30%),linear-gradient(115deg,#09143d 0%,#172d70 55%,#5525d9 100%);color:#fff;overflow:hidden;position:relative}
#dashboardCard .dashboard-welcome:after{content:"";position:absolute;width:250px;height:250px;border:1px solid rgba(255,255,255,.13);border-radius:50%;right:13%;top:-155px;box-shadow:0 0 0 28px rgba(255,255,255,.035),0 0 0 58px rgba(255,255,255,.025)}
#dashboardCard .dashboard-welcome-copy,#dashboardCard .dashboard-welcome-actions{position:relative;z-index:1}
#dashboardCard .dashboard-welcome .section-kicker{color:#bfcaff;letter-spacing:.16em}
#dashboardCard .dashboard-welcome h1{font-family:Manrope,sans-serif;font-size:clamp(1.65rem,3.5vw,2.45rem);line-height:1.15;letter-spacing:-.045em;margin:4px 0 8px;color:#fff}
#dashboardCard .dashboard-welcome p{color:#d9e1ff;margin:0;overflow-wrap:anywhere}
#dashboardCard .dashboard-welcome-actions{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
#dashboardCard .dashboard-live-pill{display:inline-flex;align-items:center;gap:7px;border:1px solid rgba(255,255,255,.24);background:rgba(255,255,255,.1);border-radius:999px;padding:9px 13px;font-size:.82rem;color:#fff;white-space:nowrap}
#dashboardCard .dashboard-live-pill i{color:#7ce4bd}
#dashboardCard #logoutButton{background:#fff;color:#18275a;border:0;border-radius:12px;padding:11px 16px;box-shadow:none}
#dashboardCard #emailVerifyNotice{grid-column:1/-1;margin:0 0 20px!important}
#dashboardCard .profile-tabs{grid-column:1;grid-row:3;align-self:start;position:sticky;top:92px;display:flex;flex-direction:column;gap:7px;margin:0;padding:10px;border:1px solid #e7eaf4;border-radius:18px;background:#f6f8ff}
#dashboardCard .profile-tab{display:flex;align-items:center;text-align:left;gap:10px;width:100%;min-height:48px;padding:12px 14px;border-radius:12px;color:#59647e}
#dashboardCard .profile-tab:before{font-family:"Font Awesome 6 Free";font-weight:900;width:20px;text-align:center;color:#8c83c9}
#dashboardCard .profile-tab[data-panel="overview"]:before{content:"\f0e4"}
#dashboardCard .profile-tab[data-panel="profile"]:before{content:"\f2bd"}
#dashboardCard .profile-tab[data-panel="plans"]:before{content:"\f09d"}
#dashboardCard .profile-tab.active{background:linear-gradient(110deg,#e9f1ff,#f1eaff);color:#4525bb;box-shadow:inset 3px 0 #6d42e8,0 5px 16px rgba(48,52,130,.06)}
#dashboardCard .profile-panel,#dashboardCard #overviewPanel{grid-column:2;grid-row:3;min-width:0}
#dashboardCard .profile-panel{padding:clamp(18px,2.5vw,28px);border:1px solid #e7eaf4;border-radius:20px;background:#fff;box-shadow:0 10px 28px rgba(25,38,85,.045);margin:0}
#dashboardCard #overviewPanel .steps-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:0 0 28px!important}
#dashboardCard #overviewPanel .info-card{min-width:0;padding:20px;border-radius:18px;background:#fff;border-color:#e7eaf4;box-shadow:0 8px 24px rgba(22,36,82,.045)}
#dashboardCard #overviewPanel .info-card:first-child{background:linear-gradient(145deg,#f0f5ff,#f5efff);border-color:#e2ddfb}
#dashboardCard #overviewPanel .info-card h2{font-family:Manrope,sans-serif;color:#111936;font-weight:800}
#dashboardCard #overviewPanel .info-card p{color:#68738c;line-height:1.55}
#dashboardCard .dashboard-downloader-intro{margin:10px 0 15px}
#dashboardCard .dashboard-downloader-intro h2,#dashboardCard .profile-panel h2{font-family:Manrope,sans-serif;letter-spacing:-.035em}
#dashboardCard .profile-details{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
#dashboardCard .profile-details>div,#dashboardCard .membership-grid>div{padding:17px;border:1px solid #e9edf6;border-radius:15px;background:linear-gradient(145deg,#fff,#fafbff)}
#dashboardCard .profile-details span,#dashboardCard .membership-grid span{font-size:.78rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#7a849b}
#dashboardCard .profile-details strong,#dashboardCard .membership-grid strong{font-size:1rem;color:#18234b}
#dashboardCard .profile-security{margin-top:8px}
#dashboardCard .profile-security h3{font-family:Manrope,sans-serif;font-size:1.2rem}
#dashboardCard .profile-form input{border-radius:12px;background:#fbfcff}
#dashboardCard .profile-form input:focus{border-color:#7651e9;box-shadow:0 0 0 3px rgba(118,81,233,.12);outline:0}
#dashboardCard .membership-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}
#dashboardCard .profile-plan-actions{border:1px solid #e4e1f8;border-radius:16px;background:linear-gradient(110deg,#f5f8ff,#f7f1ff);padding:18px}
#dashboardCard .profile-panel .btn-download{border-radius:12px}
@media(max-width:900px){#dashboardCard{grid-template-columns:1fr;gap:18px;padding:18px!important}#dashboardCard .profile-tabs{grid-column:1;grid-row:auto;position:static;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));flex-direction:row}#dashboardCard .profile-tab{justify-content:center;text-align:center;padding:11px 8px;font-size:.88rem}#dashboardCard .profile-tab:before{display:none}#dashboardCard .profile-panel,#dashboardCard #overviewPanel{grid-column:1;grid-row:auto}}
@media(max-width:620px){#dashboardCard{width:calc(100% - 20px);margin:16px auto 40px!important;padding:12px!important;border-radius:20px}#dashboardCard>.dashboard-welcome{padding:22px 18px;align-items:flex-start;flex-direction:column;border-radius:16px}#dashboardCard .dashboard-welcome-actions{width:100%;justify-content:space-between}#dashboardCard #overviewPanel .steps-grid{grid-template-columns:1fr;gap:10px}#dashboardCard .profile-details,#dashboardCard .membership-grid{grid-template-columns:1fr}#dashboardCard .profile-tabs{gap:4px;padding:5px}#dashboardCard .profile-tab{font-size:.78rem;min-height:44px;padding:8px 4px}#dashboardCard .profile-panel{padding:17px}}

/* Dashboard sidebar layout refinement: keep account sections beside content */
@media(min-width:901px){#dashboardCard{display:grid!important;grid-template-columns:220px minmax(0,1fr);column-gap:24px;row-gap:20px;max-width:1280px!important;width:min(100% - 48px,1280px)!important;margin:28px auto 56px!important;padding:28px!important;align-items:start}#dashboardCard>.dashboard-welcome,#dashboardCard>#emailVerifyNotice{grid-column:1/-1}#dashboardCard>.profile-tabs{grid-column:1;grid-row:3;display:flex;flex-direction:column;position:sticky;top:24px;align-self:start}#dashboardCard>#overviewPanel,#dashboardCard>.profile-panel{grid-column:2;grid-row:3;min-width:0}#dashboardCard #overviewPanel .steps-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(min-width:621px) and (max-width:900px){#dashboardCard{display:grid!important;grid-template-columns:190px minmax(0,1fr);gap:16px;padding:20px!important}#dashboardCard>.dashboard-welcome,#dashboardCard>#emailVerifyNotice{grid-column:1/-1}#dashboardCard>.profile-tabs{grid-column:1;grid-row:3;display:flex;flex-direction:column;position:sticky;top:16px;align-self:start}#dashboardCard>#overviewPanel,#dashboardCard>.profile-panel{grid-column:2;grid-row:3;min-width:0}#dashboardCard .profile-tab{justify-content:flex-start;text-align:left}#dashboardCard .profile-tab:before{display:inline-block}}
@media(max-width:620px){#dashboardCard{display:block!important}#dashboardCard>.profile-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin:18px 0}}

/* Collapsible account menu below dashboard navigation */
#dashboardCard .sidebar-account-menu{grid-column:1;grid-row:4;align-self:start;margin-top:12px;padding:8px;border:1px solid #e7eaf4;border-radius:16px;background:#fff;box-shadow:0 6px 18px rgba(25,38,85,.035)}
#dashboardCard .account-menu-toggle{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;padding:10px 12px;border:0;border-radius:11px;background:#f7f8ff;color:#4d5874;font:inherit;font-weight:700;text-align:left;cursor:pointer}
#dashboardCard .account-menu-toggle>i:first-child{color:#7861d8;width:20px;text-align:center}
#dashboardCard .account-menu-chevron{margin-left:auto;transition:transform .18s ease;color:#8790a6}
#dashboardCard .account-menu-toggle[aria-expanded="true"] .account-menu-chevron{transform:rotate(180deg)}
#dashboardCard .account-menu-content{padding:8px 0 0}
#dashboardCard .account-logout-button{display:flex;align-items:center;gap:10px;width:100%;padding:11px 12px;border:0;border-radius:10px;background:#fff5f5;color:#b42332;font:inherit;font-weight:700;text-align:left;cursor:pointer}
#dashboardCard .account-logout-button:hover{background:#ffe9eb}
@media(min-width:901px){#dashboardCard #overviewPanel,#dashboardCard .profile-panel{grid-row:3 / span 2}}
@media(min-width:621px) and (max-width:900px){#dashboardCard .sidebar-account-menu{grid-column:1;grid-row:4;margin-top:10px}#dashboardCard #overviewPanel,#dashboardCard .profile-panel{grid-row:3 / span 2}}
@media(max-width:620px){#dashboardCard .sidebar-account-menu{margin:0 0 16px}#dashboardCard #overviewPanel,#dashboardCard .profile-panel{grid-row:auto}}
/* One collapsible sidebar menu for all dashboard destinations and logout */
#dashboardCard .dashboard-side-menu{grid-column:1;grid-row:3;align-self:start;position:sticky;top:92px;min-width:0;padding:10px;border:1px solid #e7eaf4;border-radius:18px;background:#f6f8ff}
#dashboardCard .dashboard-side-menu>.account-menu-toggle{display:flex;align-items:center;gap:10px;width:100%;min-height:48px;padding:12px 14px;border:0;border-radius:12px;background:#fff;color:#39466b;font:inherit;font-weight:750;text-align:left;cursor:pointer}
#dashboardCard .dashboard-side-menu .account-menu-toggle>i:first-child{width:20px;text-align:center;color:#7250dc}
#dashboardCard .dashboard-side-menu .account-menu-chevron{margin-left:auto;transition:transform .18s ease}
#dashboardCard .dashboard-side-menu .account-menu-toggle[aria-expanded="true"] .account-menu-chevron{transform:rotate(180deg)}
#dashboardCard .dashboard-side-menu .account-menu-content{display:flex;flex-direction:column;gap:7px;margin:8px 0 0;padding:0;border:0;background:transparent}
#dashboardCard .dashboard-side-menu .account-menu-content[hidden]{display:none!important}
#dashboardCard .dashboard-side-menu .profile-tab{justify-content:flex-start;text-align:left}
#dashboardCard .dashboard-side-menu .profile-tab>i{width:20px;text-align:center;color:#8c83c9}
#dashboardCard .dashboard-side-menu .profile-tab.account-logout-nav{margin-top:8px;border-top:1px solid #e4e8f2;border-radius:0 0 10px 10px;color:#b42332}
#dashboardCard .dashboard-side-menu .profile-tab.account-logout-nav>i{color:#b42332}
#dashboardCard #overviewPanel,#dashboardCard .profile-panel{grid-column:2;grid-row:3;min-width:0}
@media(max-width:900px){#dashboardCard .dashboard-side-menu{grid-column:1;grid-row:3;position:static}#dashboardCard .dashboard-side-menu .profile-tabs{position:static;grid-column:auto;grid-row:auto;margin:8px 0 0}#dashboardCard #overviewPanel,#dashboardCard .profile-panel{grid-column:1;grid-row:4}}
@media(max-width:620px){#dashboardCard .dashboard-side-menu{margin:0 0 16px}#dashboardCard #overviewPanel,#dashboardCard .profile-panel{grid-column:1;grid-row:auto}}

/* Final dashboard layout: content on the left, collapsible dashboard menu on the right */
@media(min-width:901px){#dashboardCard{grid-template-columns:minmax(0,1fr) 230px!important;column-gap:26px!important}#dashboardCard>.dashboard-welcome,#dashboardCard>#emailVerifyNotice{grid-column:1/-1!important}#dashboardCard>.dashboard-side-menu{grid-column:2!important;grid-row:3!important;position:sticky;top:24px;align-self:start}#dashboardCard>#overviewPanel,#dashboardCard>.profile-panel{grid-column:1!important;grid-row:3!important;min-width:0}}
@media(min-width:621px) and (max-width:900px){#dashboardCard{grid-template-columns:minmax(0,1fr) 205px!important;column-gap:16px!important}#dashboardCard>.dashboard-welcome,#dashboardCard>#emailVerifyNotice{grid-column:1/-1!important}#dashboardCard>.dashboard-side-menu{grid-column:2!important;grid-row:3!important;position:static}#dashboardCard>#overviewPanel,#dashboardCard>.profile-panel{grid-column:1!important;grid-row:3!important;min-width:0}#dashboardCard .dashboard-side-menu .profile-tab{justify-content:flex-start;text-align:left;font-size:.84rem;padding:10px 9px}#dashboardCard .dashboard-side-menu .profile-tab>i{display:inline-block!important}}
@media(max-width:620px){#dashboardCard{display:flex!important;flex-direction:column!important}#dashboardCard>.dashboard-welcome,#dashboardCard>#emailVerifyNotice,#dashboardCard>.dashboard-side-menu,#dashboardCard>#overviewPanel,#dashboardCard>.profile-panel{width:100%;grid-column:auto!important;grid-row:auto!important}#dashboardCard>.dashboard-side-menu{order:1;margin:0 0 16px}#dashboardCard>#overviewPanel,#dashboardCard>.profile-panel{order:2}}
#dashboardCard .dashboard-side-menu>.account-menu-toggle{background:linear-gradient(115deg,#eef3ff,#f4edff);border:1px solid #e3e6f4;color:#18234b}
#dashboardCard .dashboard-side-menu .account-menu-content[hidden]{display:none!important}


/* Klypza dashboard visual refresh */
#dashboardCard{max-width:1120px!important;width:100%;padding:clamp(18px,3vw,34px)!important;border:1px solid #e7ebf3;border-radius:24px;background:#fff;box-shadow:0 18px 55px rgba(20,32,65,.07);overflow:visible}
#dashboardCard .dashboard-welcome{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:clamp(20px,3vw,30px);border:1px solid #e2e9fb;border-radius:20px;background:linear-gradient(120deg,#f4f7ff 0%,#f8f6ff 55%,#f4fbff 100%);margin-bottom:18px}
#dashboardCard .dashboard-welcome h1{font-size:clamp(1.55rem,3vw,2.15rem);line-height:1.15;letter-spacing:-.035em;margin:7px 0}
#dashboardCard .dashboard-welcome-copy p{margin:0;color:#64708a;overflow-wrap:anywhere}
#dashboardCard .dashboard-side-menu{position:relative;z-index:5;margin:0 0 20px!important}
#dashboardCard .account-menu-toggle{width:100%;display:flex;align-items:center;gap:11px;padding:13px 16px;border:1px solid #e4e9f3;border-radius:14px;background:#fff;color:#263453;font:inherit;font-weight:700;text-align:left;box-shadow:0 4px 14px rgba(20,32,65,.04)}
#dashboardCard .account-menu-toggle .account-menu-chevron{margin-left:auto;transition:transform .2s}
#dashboardCard .account-menu-toggle[aria-expanded="true"] .account-menu-chevron{transform:rotate(180deg)}
#dashboardCard .account-menu-content{position:absolute;top:calc(100% + 8px);left:0;right:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;margin:0;padding:8px;background:#fff;border:1px solid #e5eaf3;border-radius:16px;box-shadow:0 16px 38px rgba(20,32,65,.13)}
#dashboardCard .account-menu-content .profile-tab{display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:10px 12px;border-radius:10px;font-size:.9rem}
#dashboardCard .account-menu-content .profile-tab.active{background:#eef3ff;color:#245fc5;box-shadow:none}
#dashboardCard .account-menu-content .account-logout-nav{color:#a23d48}
#dashboardCard #overviewPanel{display:block}
#dashboardCard #overviewPanel .steps-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:0 0 24px!important}
#dashboardCard #overviewPanel .info-card{border:1px solid #e8edf5;border-radius:16px;padding:18px;background:#fff;box-shadow:none;min-width:0}
#dashboardCard .dashboard-downloader-intro{margin:22px 0 14px}
#dashboardCard .dashboard-downloader-intro h2{font-size:1.55rem!important;letter-spacing:-.025em}
#dashboardCard #video-tool{border:1px solid #e5eaf3;border-radius:20px;box-shadow:0 8px 28px rgba(20,32,65,.045);padding:clamp(16px,2.5vw,26px)}
#dashboardCard .profile-panel{border:1px solid #e5eaf3;border-radius:20px;box-shadow:0 8px 28px rgba(20,32,65,.045)}
#dashboardCard .profile-details{grid-template-columns:repeat(2,minmax(0,1fr))}
#dashboardCard .profile-details>div,#dashboardCard .membership-grid>div{background:#fbfcff}
#dashboardCard .profile-form input{min-height:46px}
#dashboardCard 
@media(max-width:760px){#dashboardCard{padding:14px!important;border-radius:18px}#dashboardCard .dashboard-welcome{align-items:flex-start;flex-direction:column;padding:18px;margin-bottom:14px}#dashboardCard .dashboard-welcome-actions{width:100%}#dashboardCard #overviewPanel .steps-grid{grid-template-columns:1fr;gap:10px}#dashboardCard .account-menu-content{grid-template-columns:repeat(2,minmax(0,1fr))}#dashboardCard .account-menu-content .profile-tab{justify-content:flex-start}#dashboardCard .profile-panel{padding:16px}#dashboardCard .profile-details{grid-template-columns:1fr}#dashboardCard #video-tool{padding:15px}#dashboardCard .dashboard-live-pill{display:inline-flex;max-width:100%;white-space:normal}}
@media(max-width:380px){#dashboardCard .account-menu-content{grid-template-columns:1fr}#dashboardCard .dashboard-welcome h1{font-size:1.45rem}}


/* Klypza dashboard correction: real page stylesheet, task-first layout */
#dashboardCard{display:grid!important;grid-template-columns:minmax(0,1fr)!important;grid-template-rows:auto!important;gap:0!important;width:min(1320px,calc(100% - 40px))!important;max-width:1320px!important;margin:28px auto 60px!important;padding:clamp(16px,3vw,34px)!important}
#dashboardCard>.dashboard-welcome{grid-column:1/-1!important;grid-row:auto!important;display:flex!important;align-items:center!important;justify-content:space-between!important;gap:20px!important;min-height:190px!important;margin:0 0 18px!important;padding:clamp(24px,3.5vw,42px)!important;border:1px solid rgba(255,255,255,.14)!important;border-radius:22px!important;background:radial-gradient(circle at 88% 15%,rgba(135,111,255,.28),transparent 30%),linear-gradient(112deg,#101b43 0%,#1b3478 58%,#4d2bbd 100%)!important;color:#fff!important;box-shadow:0 16px 38px rgba(19,32,79,.16)!important}
#dashboardCard .dashboard-welcome-copy,#dashboardCard .dashboard-welcome-actions{position:relative!important;z-index:1!important}
#dashboardCard .dashboard-welcome .section-kicker{color:#cbd5ff!important;font-weight:800!important}
#dashboardCard .dashboard-welcome h1{color:#fff!important;font-family:Manrope,sans-serif!important;font-size:clamp(1.65rem,3.5vw,2.45rem)!important;line-height:1.16!important;letter-spacing:-.04em!important}
#dashboardCard .dashboard-welcome p{color:#e5ebff!important}
#dashboardCard .dashboard-live-pill{color:#fff!important;background:rgba(255,255,255,.13)!important;border:1px solid rgba(255,255,255,.28)!important}
#dashboardCard>.dashboard-side-menu{grid-column:1/-1!important;grid-row:auto!important;position:relative!important;top:auto!important;justify-self:end!important;align-self:auto!important;width:min(100%,320px)!important;margin:0 0 18px!important;padding:8px!important;border:1px solid #e5e9f3!important;border-radius:16px!important;background:#f7f8fd!important}
#dashboardCard>.dashboard-side-menu>.account-menu-toggle{min-height:48px!important;background:#fff!important;border:1px solid #e5e9f3!important;border-radius:12px!important;color:#202c4c!important}
#dashboardCard>.dashboard-side-menu .account-menu-content{z-index:30!important;background:#fff!important;border:1px solid #e4e8f2!important;border-radius:14px!important;box-shadow:0 16px 36px rgba(22,34,70,.14)!important;padding:8px!important}
#dashboardCard>.dashboard-side-menu .profile-tab{color:#4b5874!important;border-radius:10px!important}
#dashboardCard>.dashboard-side-menu .profile-tab.active{background:#edf2ff!important;color:#245fc5!important}
#dashboardCard>#overviewPanel,#dashboardCard>#profilePanel,#dashboardCard>#plansPanel{grid-column:1/-1!important;grid-row:auto!important;width:100%!important;min-width:0!important}
#dashboardCard #overviewPanel .steps-grid{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:16px!important;margin-top:0!important}
#dashboardCard #overviewPanel .info-card{min-width:0!important;padding:22px!important;border:1px solid #e4e9f3!important;border-radius:18px!important;background:#fff!important;box-shadow:0 8px 24px rgba(20,34,82,.045)!important}
#dashboardCard #overviewPanel .info-card:first-child{background:linear-gradient(145deg,#f2f0ff,#f7f8ff)!important;border-color:#e4defe!important}
#dashboardCard .profile-panel{grid-column:1/-1!important;grid-row:auto!important;width:100%!important;min-width:0!important;border:1px solid #e6eaf2!important;border-radius:20px!important;background:#fff!important;box-shadow:0 10px 30px rgba(20,34,82,.045)!important}
#dashboardCard .profile-panel input,#dashboardCard .profile-panel select,#dashboardCard .profile-panel textarea{max-width:100%!important;border-color:#dce2ee!important}
#dashboardCard .dashboard-downloader-intro{margin:28px 0 14px!important}
#dashboardCard #video-tool{width:100%!important;max-width:none!important;min-width:0!important}
@media(min-width:621px) and (max-width:900px){#dashboardCard{width:calc(100% - 32px)!important;padding:22px!important}#dashboardCard #overviewPanel .steps-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
@media(max-width:620px){#dashboardCard{display:block!important;width:calc(100% - 20px)!important;margin:18px auto 36px!important;padding:14px!important;border-radius:18px!important}#dashboardCard>.dashboard-welcome{min-height:0!important;padding:22px 18px!important;margin:0 0 16px!important;align-items:flex-start!important;flex-direction:column!important;gap:14px!important;border-radius:16px!important}#dashboardCard>.dashboard-welcome h1{font-size:clamp(1.45rem,7vw,1.9rem)!important}#dashboardCard>.dashboard-side-menu{width:100%!important;max-width:none!important;margin:0 0 16px!important}#dashboardCard #overviewPanel .steps-grid{grid-template-columns:minmax(0,1fr)!important;gap:12px!important}#dashboardCard .profile-panel{padding:16px!important}}



/* Klypza profile: clearer hierarchy, balanced information cards, comfortable forms */
#dashboardCard #profilePanel{padding:clamp(20px,3vw,34px)!important;border:1px solid #e5eaf3!important;border-radius:22px!important;background:linear-gradient(180deg,#fff 0%,#fcfdff 100%)!important;box-shadow:0 14px 36px rgba(22,35,78,.055)!important}
#dashboardCard #profilePanel>.section-kicker{display:inline-flex;align-items:center;gap:8px;margin:0 0 8px!important;color:#3479d5!important;font-size:.78rem!important;font-weight:800!important;letter-spacing:.14em!important}
#dashboardCard #profilePanel>h2{margin:0 0 22px!important;color:#17213f!important;font-size:clamp(1.65rem,3vw,2.15rem)!important;line-height:1.2!important;letter-spacing:-.035em!important}
#dashboardCard #profilePanel .profile-details{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:14px!important;margin:0 0 26px!important}
#dashboardCard #profilePanel .profile-details>div{position:relative;min-height:96px!important;align-content:center!important;gap:8px!important;padding:18px 20px!important;border:1px solid #e7ebf3!important;border-radius:16px!important;background:#f9fbff!important;transition:border-color .18s ease,transform .18s ease}
#dashboardCard #profilePanel .profile-details>div:hover{border-color:#cbd8f4!important;transform:translateY(-1px)}
#dashboardCard #profilePanel .profile-details>div:last-child{grid-column:1/-1!important;min-height:82px!important;background:linear-gradient(110deg,#f6f8ff,#fbfaff)!important}
#dashboardCard #profilePanel .profile-details span{color:#78839a!important;font-size:.76rem!important;font-weight:750!important;letter-spacing:.055em!important;text-transform:uppercase!important}
#dashboardCard #profilePanel .profile-details strong{color:#202c4c!important;font-size:1.04rem!important;font-weight:750!important;line-height:1.4!important;overflow-wrap:anywhere}
#dashboardCard #profilePanel .profile-security{margin-top:4px!important;padding-top:24px!important;border-top:1px solid #e9edf4!important}
#dashboardCard #profilePanel .profile-security h3{margin:0 0 8px!important;color:#17213f!important;font-size:1.2rem!important}
#dashboardCard #profilePanel .profile-security>p{max-width:680px;color:#69758d!important;line-height:1.65!important}
#dashboardCard #profilePanel .profile-form{width:100%!important;max-width:620px!important;gap:15px!important}
#dashboardCard #profilePanel .profile-form label{gap:8px!important;color:#35415e!important;font-size:.92rem!important}
#dashboardCard #profilePanel .profile-form input{min-height:48px!important;background:#fff!important;border:1px solid #dce3ef!important;border-radius:12px!important;outline:none!important}
#dashboardCard #profilePanel .profile-form input:focus{border-color:#668be8!important;box-shadow:0 0 0 3px rgba(74,117,220,.12)!important}
#dashboardCard #profilePanel .password-toggle{min-width:74px!important;border-radius:12px!important}
#dashboardCard #profilePanel #changePasswordButton{min-height:48px!important;border-radius:12px!important}
#dashboardCard .dashboard-side-menu>.account-menu-toggle{font-weight:750!important;letter-spacing:.01em}
#dashboardCard .dashboard-side-menu>.account-menu-toggle span{font-size:1rem!important}
@media(max-width:620px){
 #dashboardCard #profilePanel{padding:18px!important;border-radius:18px!important}
 #dashboardCard #profilePanel .profile-details{grid-template-columns:minmax(0,1fr)!important;gap:10px!important}
 #dashboardCard #profilePanel .profile-details>div,#dashboardCard #profilePanel .profile-details>div:last-child{grid-column:1!important;min-height:78px!important;padding:15px 16px!important}
 #dashboardCard #profilePanel .profile-security{padding-top:20px!important}
 #dashboardCard #profilePanel .password-input-row{gap:6px!important}
 #dashboardCard #profilePanel .password-toggle{min-width:66px!important;padding:0 10px!important}
}



/* Final dashboard and membership polish */
#dashboardCard #plansPanel{padding:clamp(20px,3vw,34px)!important;background:linear-gradient(180deg,#fff,#fcfdff)!important;border:1px solid #e5eaf3!important;border-radius:22px!important;box-shadow:0 14px 36px rgba(22,35,78,.055)!important}
#dashboardCard #plansPanel>.section-kicker{color:#3479d5!important;font-size:.78rem!important;font-weight:800!important;letter-spacing:.14em!important}
#dashboardCard #plansPanel>h2{margin:0 0 10px!important;color:#17213f!important;font-size:clamp(1.65rem,3vw,2.1rem)!important;letter-spacing:-.035em!important}
#dashboardCard #plansPanel>.membership-grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:13px!important;margin:22px 0!important}
#dashboardCard #plansPanel .membership-grid>div{min-height:86px!important;align-content:center!important;gap:7px!important;padding:17px 19px!important;border:1px solid #e7ebf3!important;border-radius:15px!important;background:#f9fbff!important}
#dashboardCard #plansPanel .membership-grid>div:last-child{grid-column:1/-1!important;background:linear-gradient(110deg,#f4f7ff,#faf8ff)!important}
#dashboardCard #plansPanel .membership-grid span{color:#78839a!important;font-size:.75rem!important;font-weight:750!important;letter-spacing:.05em!important;text-transform:uppercase!important}
#dashboardCard #plansPanel .membership-grid strong{color:#202c4c!important;font-size:1.02rem!important}
#dashboardCard #plansPanel .profile-plan-actions{display:flex!important;align-items:center!important;gap:12px!important;padding:19px!important;border:1px solid #e4e7f2!important;border-radius:16px!important;background:linear-gradient(115deg,#f5f8ff,#f8f4ff)!important}
#dashboardCard #plansPanel .profile-plan-actions>a{display:inline-flex!important;align-items:center!important;justify-content:center!important;min-height:46px!important;padding:0 20px!important;border-radius:12px!important;text-decoration:none!important}
#dashboardCard #plansPanel .profile-plan-actions>button{min-height:46px!important;padding:0 16px!important;border:1px solid #dfe4ef!important;border-radius:12px!important;background:#fff!important;color:#68738a!important}
#dashboardCard #plansPanel #membershipNotice{flex-basis:100%!important;margin:0!important;color:#68738a!important;font-size:.88rem!important;line-height:1.6!important}
#plansCard{max-width:1120px!important;padding:clamp(20px,3vw,34px)!important;border:1px solid #e6eaf3!important;border-radius:22px!important;background:#fff!important;box-shadow:0 14px 36px rgba(22,35,78,.05)!important}
#plansCard>.section-kicker{color:#3479d5!important;font-weight:800!important;letter-spacing:.14em!important}
#plansCard>h2{color:#17213f!important;font-size:clamp(1.7rem,3vw,2.2rem)!important;letter-spacing:-.035em!important}
#plansCard>.pricing-grid{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:17px!important;align-items:stretch!important}
#plansCard .pricing-card{position:relative!important;min-width:0!important;padding:23px!important;border:1px solid #e4e9f2!important;border-radius:18px!important;background:linear-gradient(180deg,#fff,#fbfcff)!important;box-shadow:0 8px 24px rgba(22,36,82,.045)!important}
#plansCard .pricing-card h3{color:#17213f!important;font-size:1.35rem!important}
#plansCard .pricing-card .plan-price{color:#17213f!important;font-size:2.3rem!important}
#plansCard .pricing-card .badge{align-self:flex-start!important}
#plansCard .pricing-card.premium-card{border-color:#c9b8f2!important;background:linear-gradient(180deg,#fbf9ff,#fff)!important;box-shadow:0 12px 28px rgba(104,67,196,.09)!important}
#plansCard .pricing-card ul{gap:11px!important;padding:12px 0 20px!important}
#plansCard .pricing-card li{line-height:1.45!important}
#plansCard .pricing-card .btn-download{display:flex!important;align-items:center!important;justify-content:center!important;min-height:46px!important;border-radius:12px!important;text-decoration:none!important}
#plansCard .pricing-card .plan-disabled{border:1px solid #e1e5ee!important;background:#f2f4f8!important;color:#7a8498!important}
#plansCard>.notice{margin-top:20px!important;padding:15px 18px!important;border:1px solid #e8eaf2!important;border-radius:14px!important;background:#f8f9fd!important;color:#626e84!important;line-height:1.65!important}
@media(max-width:1050px){#plansCard>.pricing-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
@media(max-width:620px){
 #dashboardCard #plansPanel .membership-grid{grid-template-columns:minmax(0,1fr)!important}
 #dashboardCard #plansPanel .membership-grid>div:last-child{grid-column:1!important}
 #dashboardCard #plansPanel .profile-plan-actions{align-items:stretch!important;flex-direction:column!important}
 #dashboardCard #plansPanel .profile-plan-actions>a,#dashboardCard #plansPanel .profile-plan-actions>button{width:100%!important}
 #plansCard{width:calc(100% - 20px)!important;margin:18px auto!important;padding:18px!important;border-radius:18px!important}
 #plansCard>.pricing-grid{grid-template-columns:minmax(0,1fr)!important;gap:13px!important}
 #plansCard .pricing-card{padding:19px!important}
}


#dashboardCard #plansPanel .membership-available{margin-top:28px;padding-top:24px;border-top:1px solid #e7ebf3}
#dashboardCard #plansPanel .membership-available>h3{margin:5px 0 6px;color:#17213f;font-size:clamp(1.25rem,2.5vw,1.65rem)}
#dashboardCard #plansPanel .membership-pricing-note{margin:0 0 16px;color:#748097;font-size:.9rem}
#dashboardCard #plansPanel .membership-pricing-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:15px;align-items:stretch}
#dashboardCard #plansPanel .membership-pricing-grid .pricing-card{display:flex;flex-direction:column;min-width:0;padding:20px;border:1px solid #e4e9f2;border-radius:17px;background:linear-gradient(180deg,#fff,#fbfcff)}
#dashboardCard #plansPanel .membership-pricing-grid .pricing-card h3{margin:12px 0 5px;color:#17213f;font-size:1.25rem}
#dashboardCard #plansPanel .membership-pricing-grid .plan-price{color:#17213f;font-size:2rem;font-weight:800}
#dashboardCard #plansPanel .membership-pricing-grid .plan-price small{font-size:.78rem;font-weight:500;color:#64708a}
#dashboardCard #plansPanel .membership-pricing-grid .plan-tag{color:#64708a;font-size:.86rem}
#dashboardCard #plansPanel .membership-pricing-grid ul{list-style:none;display:grid;gap:8px;padding:10px 0 18px;flex:1}
#dashboardCard #plansPanel .membership-pricing-grid li{position:relative;padding-left:21px;color:#3b465c;font-size:.87rem}
#dashboardCard #plansPanel .membership-pricing-grid li:before{content:"✓";position:absolute;left:0;color:#2878f0;font-weight:900}
#dashboardCard #plansPanel .membership-pricing-grid .btn-download{width:100%;margin-top:auto}
#dashboardCard #plansPanel .membership-pricing-grid .premium-card{border-color:#c9b8f2;background:linear-gradient(180deg,#fbf9ff,#fff)}
#dashboardCard #plansPanel .membership-available>.notice{margin-top:16px}
@media(max-width:760px){#dashboardCard #plansPanel .membership-pricing-grid{grid-template-columns:minmax(0,1fr)}#dashboardCard #plansPanel .membership-pricing-grid .pricing-card{padding:19px}}
#editProfileForm input{width:100%;min-height:46px;padding:12px;border:1px solid #d8deea;border-radius:10px;background:#fff;font:inherit;box-sizing:border-box}#editProfileForm input:focus{outline:0;border-color:#7651e9;box-shadow:0 0 0 3px rgba(118,81,233,.12)}#editProfileForm button{width:100%;max-width:100%}#editProfileMessage{font-size:.9rem}
/* Dashboard Overview follows the approved Klypza reference layout. */
#dashboardCard{display:block!important;width:min(900px,calc(100% - 32px))!important;max-width:900px!important;margin:0 auto!important;box-sizing:border-box!important}
#dashboardCard>.dashboard-welcome{display:none!important}
#dashboardCard>#emailVerifyNotice{margin:12px 0 18px!important}
#dashboardCard>.dashboard-side-menu{display:block!important;width:100%!important;margin:0 0 18px!important;position:relative!important;top:auto!important}
#dashboardCard .account-menu-toggle{display:flex!important;align-items:center!important;justify-content:space-between!important;width:100%!important;min-height:54px!important;padding:12px 16px!important;border:1px solid #e7eaf4!important;border-radius:15px!important;background:#fff!important;color:#25345c!important;font:inherit!important;font-weight:700!important;cursor:pointer!important;box-shadow:0 5px 18px rgba(20,34,82,.05)!important}
#dashboardCard .account-menu-content{display:flex!important;flex-direction:column!important;gap:7px!important;position:relative!important;inset:auto!important;width:100%!important;margin:8px 0 0!important;padding:10px!important;border:1px solid #e7eaf4!important;border-radius:15px!important;background:#fff!important;box-shadow:0 12px 28px rgba(20,34,82,.08)!important}
#dashboardCard .account-menu-content[hidden]{display:none!important}
#dashboardCard>.profile-panel,#dashboardCard>#overviewPanel{display:block;position:relative!important;width:100%!important;max-width:none!important;min-width:0!important;margin:0!important;box-sizing:border-box!important}
#dashboardCard #overviewPanel[hidden],#dashboardCard #profilePanel[hidden],#dashboardCard #plansPanel[hidden]{display:none!important}
#dashboardCard #overviewPanel>.steps-grid:first-child{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:14px!important;margin:18px 0 24px!important}
#dashboardCard #overviewPanel .info-card{min-width:0!important}
#dashboardCard #video-tool{width:100%!important;max-width:none!important;min-width:0!important;margin:16px auto 0!important}
#dashboardCard .dashboard-downloader-intro{margin:22px 0 14px!important}
#dashboardCard #plansPanel .membership-pricing-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important}
@media(max-width:760px){
 #dashboardCard{width:calc(100% - 24px)!important;padding:16px!important}
 #dashboardCard #overviewPanel>.steps-grid:first-child{grid-template-columns:repeat(2,minmax(0,1fr))!important}
 #dashboardCard #overviewPanel>.steps-grid:first-child>.info-card:first-child{grid-column:1/-1!important}
 #dashboardCard #video-tool{padding:22px!important}
 #dashboardCard #plansPanel .membership-pricing-grid{grid-template-columns:1fr!important}
}
@media(max-width:480px){
 #dashboardCard{width:calc(100% - 16px)!important;padding:12px!important}
 #dashboardCard #overviewPanel>.steps-grid:first-child{grid-template-columns:1fr!important}
 #dashboardCard #overviewPanel>.steps-grid:first-child>.info-card:first-child{grid-column:auto!important}
 #dashboardCard #video-tool{padding:18px!important}
}
/* Approved Klypza dashboard reference: compact menu, quota cards, downloader, recent activity; no ad slots. */
#dashboardCard{display:block!important;width:min(1280px,calc(100% - 40px))!important;max-width:1280px!important;margin:28px auto 56px!important;padding:24px!important;border:1px solid #e7eaf4!important;border-radius:24px!important;background:#fff!important;box-shadow:0 16px 48px rgba(22,36,82,.06)!important;box-sizing:border-box!important}
#dashboardCard>.dashboard-welcome{display:none!important}
#dashboardCard>#emailVerifyNotice{margin:0 0 16px!important}
#dashboardCard>.dashboard-side-menu{display:block!important;width:100%!important;margin:0 0 18px!important;padding:0!important;border:1px solid #e7eaf4!important;border-radius:16px!important;background:#fff!important;box-shadow:0 5px 18px rgba(25,38,85,.04)!important;position:relative!important;top:auto!important}
#dashboardCard .account-menu-toggle{display:flex!important;align-items:center!important;gap:10px!important;width:100%!important;min-height:54px!important;padding:12px 18px!important;border:0!important;border-radius:15px!important;background:#fff!important;color:#273453!important;font:inherit!important;font-weight:700!important;text-align:left!important;cursor:pointer!important}
#dashboardCard .account-menu-toggle>i:first-child{color:#7861d8!important}
#dashboardCard .account-menu-chevron{margin-left:auto!important}
#dashboardCard .account-menu-content{display:flex!important;flex-direction:column!important;gap:6px!important;margin:0!important;padding:8px!important;border:0!important;border-top:1px solid #edf0f6!important;border-radius:0 0 15px 15px!important;background:#fff!important;box-shadow:none!important}
#dashboardCard .account-menu-content[hidden]{display:none!important}
#dashboardCard .profile-tab{display:flex!important;align-items:center!important;justify-content:flex-start!important;gap:10px!important;width:100%!important;min-height:44px!important;padding:10px 14px!important;border:0!important;border-radius:11px!important;background:transparent!important;color:#566178!important;text-align:left!important}
#dashboardCard .profile-tab.active{background:#edf3ff!important;color:#2865b8!important;box-shadow:none!important}
#dashboardCard #overviewPanel{display:block!important;width:100%!important;min-width:0!important;margin:0!important}
#dashboardCard #overviewPanel .steps-grid{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:14px!important;margin:0 0 26px!important}
#dashboardCard #overviewPanel .info-card{min-width:0!important;padding:20px!important;border:1px solid #e7eaf4!important;border-radius:18px!important;background:#fff!important;box-shadow:0 7px 22px rgba(22,36,82,.045)!important}
#dashboardCard #overviewPanel .info-card:first-child{background:linear-gradient(145deg,#f3f2ff,#f8f7ff)!important;border-color:#e9e4fb!important}
#dashboardCard #overviewPanel .info-card h2{font-family:Manrope,sans-serif!important;color:#151d3b!important}
#dashboardCard #overviewPanel .info-card p{color:#788196!important;line-height:1.55!important}
#dashboardCard .dashboard-downloader-intro{margin:24px 0 14px!important}
#dashboardCard #video-tool{width:100%!important;max-width:none!important;margin:0 0 22px!important}
#dashboardCard #activityList{margin-top:10px!important}
#dashboardCard #creditHistory{margin-top:10px!important}
#dashboardCard .sidebar-account-menu{display:none!important}
@media(max-width:760px){#dashboardCard{width:calc(100% - 20px)!important;margin:16px auto 36px!important;padding:16px!important;border-radius:20px!important}#dashboardCard #overviewPanel .steps-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:9px!important}#dashboardCard #overviewPanel .info-card{padding:13px!important}#dashboardCard #overviewPanel .info-card h2{font-size:1.35rem!important}#dashboardCard #overviewPanel .info-card p{font-size:.82rem!important}}
@media(max-width:520px){#dashboardCard #overviewPanel .steps-grid{grid-template-columns:1fr!important;gap:10px!important}#dashboardCard #overviewPanel .info-card{padding:17px!important}}

/* Dashboard workspace refresh: polished account overview and responsive collapsible navigation. */
#dashboardCard{display:grid!important;grid-template-columns:minmax(0,1fr) 252px!important;grid-template-rows:auto auto!important;align-items:start!important;gap:18px 24px!important;width:min(1320px,calc(100% - 40px))!important;max-width:1320px!important;margin:30px auto 60px!important;padding:clamp(18px,2.8vw,32px)!important;border:1px solid #e5eaf5!important;border-radius:26px!important;background:linear-gradient(150deg,#fff 0%,#fff 72%,#faf8ff 100%)!important;box-shadow:0 20px 58px rgba(22,36,82,.075)!important;box-sizing:border-box!important}
#dashboardCard>.dashboard-welcome{display:flex!important;grid-column:1/-1!important;align-items:center!important;justify-content:space-between!important;gap:20px!important;padding:25px 28px!important;margin:0 0 2px!important;border-radius:20px!important;background:radial-gradient(circle at 88% 5%,rgba(173,145,255,.3),transparent 32%),linear-gradient(115deg,#101d49,#1e367c 58%,#562bd0)!important;color:#fff!important}
#dashboardCard>.dashboard-welcome h1{font-family:Manrope,sans-serif!important;font-size:clamp(1.55rem,3vw,2.25rem)!important;line-height:1.18!important;letter-spacing:-.04em!important;color:#fff!important;margin:4px 0 7px!important}
#dashboardCard>.dashboard-welcome p{color:#dce4ff!important;margin:0!important}
#dashboardCard .dashboard-welcome .section-kicker{color:#c7d3ff!important}
#dashboardCard #emailVerifyNotice{grid-column:1/-1!important;margin:0!important}
#dashboardCard>.dashboard-side-menu{grid-column:2!important;grid-row:2!important;align-self:start!important;position:sticky!important;top:22px!important;width:100%!important;margin:0!important;padding:10px!important;border:1px solid #e6eaf4!important;border-radius:18px!important;background:linear-gradient(180deg,#fbfcff,#f7f8ff)!important;box-shadow:0 8px 24px rgba(24,39,86,.055)!important}
#dashboardCard .account-menu-toggle{display:flex!important;align-items:center!important;gap:10px!important;width:100%!important;min-height:48px!important;padding:12px 13px!important;border:0!important;border-radius:12px!important;background:#fff!important;color:#273453!important;font:inherit!important;font-weight:750!important;text-align:left!important;cursor:pointer!important;box-shadow:0 2px 8px rgba(25,38,85,.045)!important}
#dashboardCard .account-menu-toggle>i:first-child{width:20px!important;color:#7152d9!important;text-align:center!important}
#dashboardCard .account-menu-chevron{margin-left:auto!important;color:#8992a8!important}
#dashboardCard .account-menu-content{display:flex!important;flex-direction:column!important;gap:6px!important;margin:9px 0 0!important;padding:7px!important;border:1px solid #e9ecf5!important;border-radius:13px!important;background:#fff!important;box-shadow:none!important}
#dashboardCard .account-menu-content[hidden]{display:none!important}
#dashboardCard .profile-tab{display:flex!important;align-items:center!important;gap:10px!important;width:100%!important;min-height:45px!important;padding:10px 12px!important;border:0!important;border-radius:10px!important;background:transparent!important;color:#566178!important;font-size:.91rem!important;font-weight:650!important;text-align:left!important}
#dashboardCard .profile-tab>i{width:19px!important;color:#8a83bd!important;text-align:center!important}
#dashboardCard .profile-tab.active{background:linear-gradient(100deg,#edf3ff,#f2edff)!important;color:#4327b8!important;box-shadow:inset 3px 0 #7651dc!important}
#dashboardCard .profile-tab.active>i{color:#6544ce!important}
#dashboardCard .profile-tab.account-logout-nav{margin-top:7px!important;padding-top:12px!important;border-top:1px solid #edf0f6!important;border-radius:0 0 10px 10px!important;color:#b42332!important}
#dashboardCard .profile-tab.account-logout-nav>i{color:#b42332!important}
#dashboardCard>#overviewPanel,#dashboardCard>.profile-panel{grid-column:1!important;grid-row:2!important;min-width:0!important;width:100%!important;max-width:none!important;margin:0!important;padding:24px!important;border:1px solid #e8ecf5!important;border-radius:20px!important;background:#fff!important;box-shadow:0 7px 24px rgba(22,36,82,.035)!important;box-sizing:border-box!important}
#dashboardCard #overviewPanel[hidden],#dashboardCard #profilePanel[hidden],#dashboardCard #plansPanel[hidden]{display:none!important}
#dashboardCard #overviewPanel>.steps-grid:first-child{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:13px!important;margin:0 0 25px!important}
#dashboardCard #overviewPanel>.steps-grid:first-child .info-card{min-width:0!important;padding:19px!important;border:1px solid #e7eaf4!important;border-radius:16px!important;background:#fff!important;box-shadow:0 6px 20px rgba(22,36,82,.04)!important}
#dashboardCard #overviewPanel>.steps-grid:first-child .info-card:first-child{background:linear-gradient(145deg,#f0f4ff,#f7f2ff)!important;border-color:#e5e5fb!important}
#dashboardCard #overviewPanel .info-card h2{font-family:Manrope,sans-serif!important;color:#172044!important}
#dashboardCard #overviewPanel .info-card p{color:#758097!important;line-height:1.55!important}
#dashboardCard .dashboard-downloader-intro{margin:24px 0 14px!important}
#dashboardCard #video-tool{width:100%!important;max-width:none!important;margin:0 0 22px!important}
#dashboardCard #profilePanel h2,#dashboardCard #plansPanel h2{font-family:Manrope,sans-serif!important;font-size:1.65rem!important;letter-spacing:-.035em!important;color:#172044!important;margin-bottom:16px!important}
#dashboardCard #profilePanel .profile-identity{display:flex!important;align-items:center!important;gap:14px!important;padding:18px!important;border:1px solid #e8ecf5!important;border-radius:16px!important;background:linear-gradient(110deg,#f8faff,#fbf8ff)!important}
#dashboardCard #profilePanel .profile-avatar{width:52px!important;height:52px!important;flex:0 0 52px!important;border-radius:16px!important;background:linear-gradient(135deg,#267cf0,#7a3bd2)!important;color:#fff!important;font-weight:800!important;display:grid!important;place-items:center!important}
#dashboardCard #profilePanel .profile-identity-copy{display:grid!important;gap:3px!important;min-width:0!important}
#dashboardCard #profilePanel .profile-identity-copy strong{font-size:1.02rem!important;color:#172044!important;overflow-wrap:anywhere!important}
#dashboardCard #profilePanel .profile-identity-copy span{font-size:.88rem!important;color:#778198!important;overflow-wrap:anywhere!important}
#dashboardCard #plansPanel .membership-grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:11px!important;margin:16px 0 20px!important}
#dashboardCard #plansPanel .membership-grid>div{min-width:0!important;padding:14px!important;border:1px solid #e8ecf5!important;border-radius:13px!important;background:#fafbff!important}
#dashboardCard #plansPanel .membership-grid span{display:block!important;color:#778198!important;font-size:.82rem!important;margin-bottom:4px!important}
#dashboardCard #plansPanel .membership-grid strong{display:block!important;color:#202b50!important;overflow-wrap:anywhere!important}
#dashboardCard #plansPanel .membership-pricing-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:13px!important}
#dashboardCard #plansPanel .pricing-card{border-radius:16px!important}
#dashboardCard .account-menu-toggle:focus-visible,#dashboardCard .profile-tab:focus-visible{outline:3px solid #a99af2!important;outline-offset:2px!important}
@media(max-width:900px){#dashboardCard{grid-template-columns:minmax(0,1fr)!important;grid-template-rows:auto!important;gap:14px!important;width:calc(100% - 28px)!important;margin:18px auto 40px!important;padding:18px!important}#dashboardCard>.dashboard-welcome,#dashboardCard>#emailVerifyNotice{grid-column:1!important}#dashboardCard>.dashboard-side-menu{grid-column:1!important;grid-row:auto!important;position:relative!important;top:auto!important}#dashboardCard>#overviewPanel,#dashboardCard>.profile-panel{grid-column:1!important;grid-row:auto!important}#dashboardCard #plansPanel .membership-pricing-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
@media(max-width:620px){#dashboardCard{width:calc(100% - 18px)!important;padding:12px!important;border-radius:19px!important;gap:11px!important}#dashboardCard>.dashboard-welcome{padding:20px!important;align-items:flex-start!important}#dashboardCard>#overviewPanel,#dashboardCard>.profile-panel{padding:17px!important}#dashboardCard #overviewPanel>.steps-grid:first-child{grid-template-columns:1fr!important;gap:10px!important}#dashboardCard #overviewPanel>.steps-grid:first-child .info-card{padding:16px!important}#dashboardCard #plansPanel .membership-grid,#dashboardCard #plansPanel .membership-pricing-grid{grid-template-columns:1fr!important}#dashboardCard .profile-tab{min-height:46px!important}}

/* Keep verification notices above the dashboard columns when present. */
#dashboardCard{grid-template-rows:auto auto minmax(0,1fr)!important}
#dashboardCard>#emailVerifyNotice{grid-row:2!important}
#dashboardCard>.dashboard-side-menu{grid-row:3!important}
#dashboardCard>#overviewPanel,#dashboardCard>.profile-panel{grid-row:3!important}
@media(max-width:900px){#dashboardCard{grid-template-rows:auto!important}#dashboardCard>#emailVerifyNotice,#dashboardCard>.dashboard-side-menu,#dashboardCard>#overviewPanel,#dashboardCard>.profile-panel{grid-row:auto!important}}

/* Tablet and portrait dashboard repair: never retain the desktop sidebar grid on narrow viewports. */
@media(max-width:1100px){
 #dashboardCard{display:grid!important;grid-template-columns:minmax(0,1fr)!important;grid-template-rows:auto!important;gap:14px!important;width:calc(100% - 28px)!important;max-width:100%!important;margin:18px auto 40px!important;padding:18px!important}
 #dashboardCard>.dashboard-welcome,#dashboardCard>#emailVerifyNotice,#dashboardCard>.dashboard-side-menu,#dashboardCard>#overviewPanel,#dashboardCard>.profile-panel{grid-column:1!important;grid-row:auto!important;width:100%!important;min-width:0!important;max-width:none!important;position:relative!important;top:auto!important;box-sizing:border-box!important}
 #dashboardCard>.dashboard-side-menu{order:1!important}
 #dashboardCard>#overviewPanel,#dashboardCard>.profile-panel{order:2!important}
 #dashboardCard #overviewPanel>.steps-grid:first-child{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:12px!important}
 #dashboardCard #overviewPanel>.steps-grid:first-child .info-card{min-width:0!important;max-width:none!important;overflow-wrap:anywhere!important}
}
@media(max-width:700px){
 #dashboardCard{width:calc(100% - 20px)!important;margin:14px auto 32px!important;padding:13px!important;gap:11px!important}
 #dashboardCard>.dashboard-welcome{padding:20px!important}
 #dashboardCard>#overviewPanel,#dashboardCard>.profile-panel{padding:16px!important}
 #dashboardCard #overviewPanel>.steps-grid:first-child{grid-template-columns:1fr!important}
 #dashboardCard #overviewPanel>.steps-grid:first-child .info-card{padding:16px!important}
 #dashboardCard #plansPanel .membership-grid,#dashboardCard #plansPanel .membership-pricing-grid{grid-template-columns:1fr!important}
}

/* Force compact dashboard layout on tablets using desktop-site viewport emulation. */
@media(max-width:1400px),(pointer:coarse){
 #dashboardCard{display:grid!important;grid-template-columns:minmax(0,1fr)!important;grid-template-rows:auto!important;gap:14px!important;width:min(100% - 28px,1180px)!important;max-width:1180px!important;margin:18px auto 40px!important;padding:18px!important}
 #dashboardCard>.dashboard-welcome,#dashboardCard>#emailVerifyNotice,#dashboardCard>.dashboard-side-menu,#dashboardCard>#overviewPanel,#dashboardCard>.profile-panel{grid-column:1!important;grid-row:auto!important;position:relative!important;top:auto!important;width:100%!important;max-width:none!important;min-width:0!important;box-sizing:border-box!important}
 #dashboardCard>.dashboard-side-menu{order:1!important}
 #dashboardCard>#overviewPanel,#dashboardCard>.profile-panel{order:2!important}
 #dashboardCard #overviewPanel>.steps-grid:first-child{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:12px!important;width:100%!important}
 #dashboardCard #overviewPanel>.steps-grid:first-child .info-card{min-width:0!important;width:auto!important;max-width:none!important;overflow-wrap:anywhere!important}
}
@media(max-width:700px),(pointer:coarse) and (max-width:900px){
 #dashboardCard{width:calc(100% - 20px)!important;padding:13px!important;gap:11px!important}
 #dashboardCard>.dashboard-welcome{padding:20px!important}
 #dashboardCard>#overviewPanel,#dashboardCard>.profile-panel{padding:16px!important}
 #dashboardCard #overviewPanel>.steps-grid:first-child{grid-template-columns:1fr!important}
 #dashboardCard #overviewPanel>.steps-grid:first-child .info-card{padding:16px!important}
 #dashboardCard #plansPanel .membership-grid,#dashboardCard #plansPanel .membership-pricing-grid{grid-template-columns:1fr!important}
}

/* Definitive dashboard grid correction: prevent the welcome banner from occupying the narrow sidebar track. */
#dashboardCard{display:grid!important;grid-template-columns:minmax(0,1fr)!important;grid-auto-flow:row!important;grid-template-rows:auto!important;gap:14px!important;align-items:stretch!important}
#dashboardCard>.dashboard-welcome{grid-column:1/-1!important;grid-row:1!important;width:100%!important;min-width:0!important;max-width:none!important;margin:0 0 2px!important;box-sizing:border-box!important}
#dashboardCard>#emailVerifyNotice{grid-column:1!important;grid-row:2!important;width:100%!important;min-width:0!important}
#dashboardCard>.dashboard-side-menu{grid-column:1!important;grid-row:3!important;width:100%!important;min-width:0!important;max-width:none!important;position:relative!important;top:auto!important}
#dashboardCard>#overviewPanel,#dashboardCard>.profile-panel{grid-column:1!important;grid-row:auto!important;width:100%!important;min-width:0!important;max-width:none!important;box-sizing:border-box!important}
#dashboardCard #overviewPanel>.steps-grid:first-child{grid-template-columns:repeat(3,minmax(0,1fr))!important;width:100%!important}
@media(max-width:700px){#dashboardCard #overviewPanel>.steps-grid:first-child{grid-template-columns:1fr!important}}

/* Valid CSS source escapes: dashboard responsive layout correction */
#dashboardCard{
 display:grid!important;
 grid-template-columns:minmax(0,1fr)!important;
 grid-template-rows:auto!important;
 grid-auto-flow:row!important;
 align-items:stretch!important;
 gap:14px!important;
 width:calc(100% - 36px)!important;
 max-width:1280px!important;
 margin:24px auto 48px!important;
}
#dashboardCard>.dashboard-welcome{
 grid-column:1/-1!important;
 grid-row:1!important;
 display:flex!important;
 width:100%!important;
 min-width:0!important;
 max-width:none!important;
 margin:0 0 2px!important;
 box-sizing:border-box!important;
}
#dashboardCard>#emailVerifyNotice{
 grid-column:1!important;
 grid-row:2!important;
 width:100%!important;
}
#dashboardCard>.dashboard-side-menu{
 grid-column:1!important;
 grid-row:3!important;
 position:relative!important;
 top:auto!important;
 width:100%!important;
 max-width:none!important;
}
#dashboardCard>#overviewPanel,#dashboardCard>.profile-panel{
 grid-column:1!important;
 grid-row:auto!important;
 width:100%!important;
 min-width:0!important;
 max-width:none!important;
 box-sizing:border-box!important;
}
#dashboardCard #overviewPanel>.steps-grid:first-child{
 display:grid!important;
 grid-template-columns:repeat(3,minmax(0,1fr))!important;
 width:100%!important;
 gap:14px!important;
}
#dashboardCard #overviewPanel>.steps-grid:first-child .info-card{
 min-width:0!important;
 width:auto!important;
 max-width:none!important;
 overflow-wrap:anywhere!important;
}
@media(max-width:700px){
 #dashboardCard{width:calc(100% - 20px)!important;margin:14px auto 32px!important;padding:13px!important;gap:11px!important}
 #dashboardCard>.dashboard-welcome{padding:20px!important;align-items:flex-start!important;flex-direction:column!important}
 #dashboardCard #overviewPanel>.steps-grid:first-child{grid-template-columns:1fr!important}
 #dashboardCard #overviewPanel>.steps-grid:first-child .info-card{padding:16px!important}
 #dashboardCard #plansPanel .membership-grid,#dashboardCard #plansPanel .membership-pricing-grid{grid-template-columns:1fr!important}
}

/* Dashboard polish: make the active destination clear and balance the profile form width. */
#dashboardCard .dashboard-side-menu .account-menu-content:not([hidden]){display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;align-items:stretch!important;gap:8px!important;margin-top:10px!important}
#dashboardCard .dashboard-side-menu .account-menu-content .profile-tab{display:flex!important;align-items:center!important;justify-content:center!important;gap:9px!important;min-width:0!important;min-height:48px!important;padding:10px 8px!important;border:1px solid #e7eaf4!important;border-radius:12px!important;background:#fff!important;text-align:center!important;white-space:normal!important}
#dashboardCard .dashboard-side-menu .account-menu-content .profile-tab.active{background:#f0efff!important;border-color:#e0dcfb!important;color:#5741b8!important;box-shadow:none!important}
#dashboardCard .dashboard-side-menu .account-menu-content .profile-tab.account-logout-nav{margin:0!important;border:1px solid #f1e1e4!important;border-radius:12px!important;background:#fff!important}
@media(max-width:700px){#dashboardCard .dashboard-side-menu .account-menu-content:not([hidden]){grid-template-columns:repeat(2,minmax(0,1fr))!important}}

#dashboardCard .profile-form{width:100%;max-width:680px}
@media(max-width:700px){#dashboardCard .profile-form{max-width:none}}
</style>
</head>
<body>
<header class="site-header">
  <div class="nav-wrap">
    <a href="/" class="logo" aria-label="Klypza home"><img class="brand-wordmark" src="/brand-wordmark.webp" alt="Klypza" width="150" height="41"></a>
    <nav class="nav-links" aria-label="Main navigation">
      <a href="/" class="nav-home">Home</a>
      <a href="/#features">Features</a>
      <a href="/plans">Plans</a>
      <a href="/#reviews">Reviews</a>
      <a href="/#faq">Help</a>
      <a href="/login" class="nav-login">Log in</a>
      <a href="/register" class="nav-cta">Create Account</a>
    </nav>
  </div>
</header>

<section class="hero public-hero"><div class="container public-hero-grid"><div class="public-hero-copy"><span class="eyebrow"><i class="fa-solid fa-cloud-arrow-down"></i> ⚡ Social Video Downloader</span><h1>Download public videos from TikTok, Reels, Shorts &amp; Pinterest <span class="accent">in one place.</span></h1><p class="hero-copy">Paste a public video link from one of five supported platforms. Klypza finds available video files for individual or batch downloads.</p><div class="hero-actions"><a class="hero-primary" href="/register">Get started free <i class="fa-solid fa-arrow-right"></i></a><a class="hero-secondary" href="/plans">Explore plans</a></div><div class="hero-benefits"><span><i class="fa-solid fa-check"></i> No social password needed</span><span><i class="fa-solid fa-bolt"></i> Batch downloads</span><span><i class="fa-solid fa-infinity"></i> Available quality options</span></div><div class="platform-pills"><span class="platform-pill"><i class="fa-brands fa-tiktok"></i> TikTok</span><span class="platform-pill"><i class="fa-brands fa-instagram"></i> Instagram</span><span class="platform-pill"><i class="fa-brands fa-facebook"></i> Facebook</span><span class="platform-pill"><i class="fa-brands fa-youtube"></i> YouTube</span><span class="platform-pill"><i class="fa-brands fa-pinterest-p"></i> Pinterest</span></div></div><div class="hero-visual"><div class="visual-window"><div class="visual-brand"><img src="/hero-wordmark-v2.svg" alt="Klypza" width="260" height="72"></div><div class="visual-progress"><span></span></div><div class="visual-download"><i class="fa-solid fa-download"></i></div><p>Your videos. One simple place.</p></div><span class="float-platform youtube"><i class="fa-brands fa-youtube"></i></span><span class="float-platform tiktok"><i class="fa-brands fa-tiktok"></i></span><span class="float-platform instagram"><i class="fa-brands fa-instagram"></i></span><span class="float-platform facebook"><i class="fa-brands fa-facebook-f"></i></span><span class="float-platform pinterest"><i class="fa-brands fa-pinterest-p"></i></span></div></div></section>

<main class="public-main">
  <div class="container">
    <section class="content-section public-stats"><div class="stat-item"><i class="fa-solid fa-users"></i><strong id="publicUsers">—</strong><span>Registered members</span></div><div class="stat-item"><i class="fa-solid fa-download"></i><strong id="publicDownloads">—</strong><span>Video links processed</span></div><div class="stat-item"><i class="fa-solid fa-layer-group"></i><strong>Free</strong><span>To get started</span></div><p class="stats-note">Live figures are based on recorded Klypza account and download activity.</p></section>
<section class="content-section public-features" id="features"><div class="section-kicker">Why Klypza</div><h2>Why Choose Klypza?</h2><p>A complete, simple, and reliable solution for downloading supported social media videos.</p><div class="feature-grid"><article class="feature-tile"><i class="fa-solid fa-bolt"></i><h3>Simple workflow</h3><p>Choose a platform, add a public video link and process it from your account.</p></article><article class="feature-tile"><i class="fa-solid fa-layer-group"></i><h3>Batch processing</h3><p>Process several links in one batch, with limits matched to your plan.</p></article><article class="feature-tile"><i class="fa-solid fa-file-zipper"></i><h3>ZIP downloads</h3><p>Group available video files into ZIP archives for convenient saving.</p></article><article class="feature-tile"><i class="fa-solid fa-sliders"></i><h3>Available quality options</h3><p>Choose from video qualities returned by the supported provider.</p></article><article class="feature-tile"><i class="fa-solid fa-shield-halved"></i><h3>Account controls</h3><p>View your plan, daily usage and recent activity in a private dashboard.</p></article><article class="feature-tile"><i class="fa-solid fa-mobile-screen"></i><h3>Mobile friendly</h3><p>Use Klypza from a phone, tablet, laptop or desktop browser.</p></article></div></section>

<section class="content-section public-reviews" id="reviews"><div class="section-kicker">Community feedback</div><h2>Built around real user experience</h2><p>Verified ratings and testimonials will appear here as genuine user feedback is collected. Klypza does not publish invented review counts or star ratings.</p><div class="review-promise"><i class="fa-solid fa-star"></i><div><strong>Verified reviews only</strong><span>Feedback will be tied to genuine accounts and moderated for spam.</span></div></div></section><section class="content-section" id="how-it-works">
      <div class="section-kicker">Getting started</div>
      <h2>How to download a social media video</h2>
      <p>Klypza is built for supported public video posts. You do not need to paste an entire profile: use the direct link to the video you want to save.</p>
      <div class="steps-grid">
        <article class="info-card"><span class="step-num">01</span><h3>Copy a video link</h3><p>Open a public TikTok, Reel, Short, or video Pin and copy its post URL.</p></article>
        <article class="info-card"><span class="step-num">02</span><h3>Paste and process</h3><p>Choose the matching platform, paste the URL, then select <strong>Find Videos</strong>.</p></article>
        <article class="info-card"><span class="step-num">03</span><h3>Save your video</h3><p>Download an available video individually or group multiple results into ZIP batches.</p></article>
      </div>
      <div class="notice"><strong>Good to know:</strong> Results depend on the source post being public, platform restrictions, and the availability of the configured video provider. Klypza is an independent tool and is not affiliated with the platforms listed here.</div>
    </section>

    <section class="content-section" id="supported-platforms">
      <div class="section-kicker">Supported links</div>
      <h2>One tool for five video platforms</h2>
      <p>Support is focused on video posts—not photos, profile pages, or private content.</p>
      <div class="platform-info-grid">
        <article class="platform-info"><span class="platform-symbol"><i class="fa-brands fa-tiktok" aria-hidden="true"></i></span><div><h3>TikTok Video Downloader</h3><p>Process supported public TikTok video links. Availability can vary by post and provider.</p></div></article>
        <article class="platform-info"><span class="platform-symbol"><i class="fa-brands fa-instagram" aria-hidden="true"></i></span><div><h3>Instagram Reels Downloader</h3><p>Use a direct public Instagram Reel URL. Private or restricted posts are not supported.</p></div></article>
        <article class="platform-info"><span class="platform-symbol"><i class="fa-brands fa-facebook" aria-hidden="true"></i></span><div><h3>Facebook Reels Downloader</h3><p>Process supported public Facebook Reel links. Some regional or restricted links may fail.</p></div></article>
        <article class="platform-info"><span class="platform-symbol"><i class="fa-brands fa-youtube" aria-hidden="true"></i></span><div><h3>YouTube Shorts Downloader</h3><p>Paste a supported Shorts URL. Processing depends on the configured provider and applicable restrictions.</p></div></article>
        <article class="platform-info"><span class="platform-symbol"><i class="fa-brands fa-pinterest-p" aria-hidden="true"></i></span><div><h3>Pinterest Video Downloader</h3><p>Use a direct Pin URL that contains a supported video, not a static image Pin.</p></div></article>
      </div>
    </section>

    <section class="content-section" id="why-use">
      <div class="section-kicker">Designed for simplicity</div>
      <h2>A clean, practical video-saving workflow</h2>
      <div class="benefit-grid">
        <article class="info-card"><h3><i class="fa-solid fa-layer-group" aria-hidden="true" style="color:#2878f0;margin-right:7px"></i>Batch processing</h3><p>Process multiple post links in one session and organize available files into ZIP batches.</p></article>
        <article class="info-card"><h3><i class="fa-solid fa-mobile-screen-button" aria-hidden="true" style="color:#2878f0;margin-right:7px"></i>Mobile friendly</h3><p>A responsive layout designed to work on phones, tablets, laptops, and desktop browsers.</p></article>
        <article class="info-card"><h3><i class="fa-solid fa-shield-halved" aria-hidden="true" style="color:#2878f0;margin-right:7px"></i>Use responsibly</h3><p>Save only content you own or have permission to download, and respect creator rights.</p></article>
      </div>
    </section>

    <section class="content-section faq-list" id="faq">
      <div class="section-kicker">Help center</div>
      <h2>Frequently asked questions</h2>
      <details><summary>Is Klypza free to use?</summary><p>The website is free to access. Successful video processing depends on the source platform and the availability of the configured download provider.</p></details>
      <details><summary>Which platforms are supported?</summary><p>The tool is designed for supported public videos from TikTok, Instagram Reels, Facebook Reels, YouTube Shorts, and Pinterest video Pins.</p></details>
      <details><summary>Why did my video link fail?</summary><p>A link can fail if a post is private, unavailable, restricted, unsupported, or not supported by the configured provider. Try a public video post URL and check that it belongs to one of the supported platforms.</p></details>
      <details><summary>Can I download profile links or photos?</summary><p>No. Paste a direct video post URL. Profile links and photo downloads are not supported.</p></details>
      <details><summary>Can I download any video I find?</summary><p>Only download videos you own or have permission to save. Respect copyright, privacy, and the terms of the source platform. Do not use this tool to bypass access controls or download private content.</p></details>
      <details><summary>Does Klypza belong to TikTok, Instagram, Facebook, YouTube, or Pinterest?</summary><p>No. Klypza is an independent third-party tool and is not affiliated with, endorsed by, or sponsored by those platforms.</p></details>
    </section>
  </div>
</main>

<section id="accountPanel" class="container" style="display:none;padding:42px 0 70px">
  <div id="authCard" class="content-section" style="max-width:560px;margin:0 auto">
    <div class="section-kicker">Klypza account</div>
    <h2 id="authTitle">Create your account</h2>
    <p id="authIntro">Sign up with your email to manage your credits and downloads.</p>
    <form id="authForm" style="display:grid;gap:14px;margin-top:22px">
      <label id="nameField">Name<input id="authName" name="name" autocomplete="name" maxlength="60" required style="display:block;width:100%;padding:13px;border:1px solid #d8deea;border-radius:12px;margin-top:6px"></label>
      <label>Email address<input id="authEmail" name="email" type="email" autocomplete="email" required maxlength="190" style="display:block;width:100%;padding:13px;border:1px solid #d8deea;border-radius:12px;margin-top:6px"></label>
      <label>Password<span style="display:flex;gap:8px;align-items:center;margin-top:6px"><input id="authPassword" name="password" type="password" autocomplete="new-password" required minlength="10" maxlength="128" style="display:block;flex:1;min-width:0;width:100%;padding:13px;border:1px solid #d8deea;border-radius:12px"><button id="togglePassword" type="button" aria-label="Show password" aria-pressed="false" style="padding:0 13px;min-height:46px;border:1px solid #d8deea;border-radius:12px;background:#fff;color:#33415f">Show</button></span></label>
      <label id="authConfirmField" hidden>Confirm password<input id="authConfirmPassword" name="confirmPassword" type="password" autocomplete="new-password" minlength="10" maxlength="128" style="display:block;width:100%;padding:13px;border:1px solid #d8deea;border-radius:12px;margin-top:6px"></label>
      <button class="btn-submit" id="authSubmit" type="submit">Create account</button>
      <p id="authMessage" role="status" style="font-size:.9rem;color:#566178"></p>
    </form>
    <p id="authSwitch" style="margin-top:16px;font-size:.9rem"></p><div id="forgotPanel" hidden style="margin-top:18px;padding:16px;border:1px solid #e4e8f2;border-radius:14px;background:#fbfcff"><h3>Reset your password</h3><p>Enter your account email. If it exists, we will send a reset link.</p><form id="forgotForm" style="display:grid;gap:10px"><input id="forgotEmail" type="email" required maxlength="190" placeholder="Email address" style="width:100%;padding:12px;border:1px solid #d8deea;border-radius:10px"><button id="forgotSubmit" class="btn-download" type="submit">Send reset link</button><p id="forgotMessage" role="status"></p></form></div>
  </div>
  <div id="dashboardCard" class="content-section" style="display:none;max-width:900px;margin:0 auto">
    <div class="dashboard-welcome"><div class="dashboard-welcome-copy"><div class="section-kicker">ACCOUNT WORKSPACE</div><h1>Welcome to Klypza</h1><p>Manage your downloads, profile and subscription in one place.</p></div><div class="dashboard-welcome-actions"><span class="dashboard-live-pill"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> Account dashboard</span></div></div>
    <div id="emailVerifyNotice" class="notice" hidden style="margin-top:20px;background:#fff7e4;border-color:#f2dfab;color:#855700"><strong>Verify your email to unlock downloads.</strong><p style="margin:6px 0 12px">We sent a verification link to <span id="verifyEmailAddress"></span>. The link expires in 30 minutes. You will receive 10 free credits after verification.</p><button id="resendVerifyButton" type="button" class="btn-download">Resend verification email</button><span id="resendVerifyMessage" role="status" style="display:block;margin-top:8px"></span></div>
    <div class="dashboard-side-menu"><button type="button" id="accountMenuToggle" class="account-menu-toggle" aria-expanded="false" aria-controls="accountMenuContent"><i class="fa-solid fa-gauge-high"></i><span>Menu</span><i class="fa-solid fa-chevron-down account-menu-chevron"></i></button><nav id="accountMenuContent" class="profile-tabs account-menu-content" aria-label="Menu sections" hidden><button type="button" class="profile-tab active" data-panel="overview" onclick="window.klypzaShowPanel('overview')"><i class="fa-solid fa-gauge-high"></i> Overview</button><button type="button" class="profile-tab" data-panel="profile" onclick="window.klypzaShowPanel('profile')"><i class="fa-solid fa-user"></i> My Profile</button><button type="button" class="profile-tab" data-panel="plans" onclick="window.klypzaShowPanel('plans')"><i class="fa-solid fa-credit-card"></i> Plans &amp; Upgrade</button><button type="button" id="logoutButton" class="profile-tab account-logout-nav"><i class="fa-solid fa-arrow-right-from-bracket"></i> Log out</button></nav></div>
    <div id="profilePanel" class="profile-panel" hidden><div class="section-kicker">Personal information</div><h2>My profile</h2><div class="profile-identity" id="profileIdentityCard"><div class="profile-avatar" id="profileAvatar" aria-hidden="true">K</div><div class="profile-identity-copy"><strong id="profileIdentityName">Klypza member</strong><span id="profileIdentityEmail">Account details</span></div><span class="profile-identity-badge"><i class="fa-solid fa-shield-halved"></i> Account</span></div><form id="editProfileForm" class="profile-form" style="width:100%;max-width:100%;margin:18px 0 22px;padding:18px;border:1px solid #e7eaf2;border-radius:14px;background:#fbfcff"><div><h3 style="margin:0 0 5px">Edit profile</h3><p style="margin:0;color:#778196;font-size:.92rem">Update the name shown on your Klypza account. Your email address stays unchanged.</p></div><label for="editProfileName">Display name<input id="editProfileName" name="name" type="text" minlength="2" maxlength="60" autocomplete="name" required placeholder="Enter your name"></label><button class="btn-download" id="saveProfileButton" type="submit">Save changes</button><p id="editProfileMessage" role="status" aria-live="polite" style="margin:0"></p></form><div class="profile-details"><div><span>Name</span><strong id="profileName">—</strong></div><div><span>Email address</span><strong id="profileEmail">—</strong></div><div><span>Customer level</span><strong id="profileLevel">Free</strong></div><div><span>Account status</span><strong id="profileStatus">—</strong></div><div><span>Member since</span><strong id="profileJoined">—</strong></div></div><div class="profile-security"><h3>Change password</h3><p>Use your current password to set a new one. Passwords must contain 10–128 characters.</p><form id="changePasswordForm" class="profile-form"><label>Current password<span class="password-input-row"><input id="currentPassword" type="password" autocomplete="current-password" required><button type="button" class="password-toggle" data-toggle-password="currentPassword" aria-pressed="false">Show</button></span></label><label>New password<span class="password-input-row"><input id="newPassword" type="password" minlength="10" maxlength="128" autocomplete="new-password" required><button type="button" class="password-toggle" data-toggle-password="newPassword" aria-pressed="false">Show</button></span></label><label>Confirm new password<span class="password-input-row"><input id="confirmPassword" type="password" minlength="10" maxlength="128" autocomplete="new-password" required><button type="button" class="password-toggle" data-toggle-password="confirmPassword" aria-pressed="false">Show</button></span></label><button class="btn-download" id="changePasswordButton" type="submit">Update password</button><p id="changePasswordMessage" role="status"></p></form></div></div>
    <div id="plansPanel" class="profile-panel" hidden><div class="section-kicker">Membership</div><h2>Plans &amp; subscription</h2><div class="membership-grid"><div><span>Current plan</span><strong id="plansCurrentLevel">Free</strong></div><div><span>Subscription status</span><strong id="membershipStatus">No paid subscription</strong></div><div><span>Daily allowance</span><strong id="membershipDaily">10 videos</strong></div><div><span>Maximum batch</span><strong id="membershipBatch">5 videos</strong></div><div><span>Next renewal / end date</span><strong id="membershipEnd">Not applicable</strong></div></div><div class="profile-plan-actions"><button type="button" class="btn-download" id="billingPortalButton" data-billing-action="overview" hidden>Open billing portal</button><button type="button" class="btn-download" id="updatePaymentMethodButton" data-billing-action="payment_method" hidden>Update payment method</button><button type="button" class="btn-download" id="cancelSubscriptionButton" data-billing-action="cancel" hidden>Cancel subscription</button><p id="membershipNotice">Your subscription status is synchronized with Paddle. Choose a plan below to upgrade.</p></div><div class="membership-available"><div class="section-kicker">Available plans</div><h3>Choose the plan that fits your needs</h3><p class="membership-pricing-note">Weekly $1/week, Standard $5.99/month and Premium $9.99/month. Checkout activates only after the matching Paddle price is configured.</p><div class="membership-pricing-grid"><article class="info-card pricing-card"><span class="badge">Weekly plan</span><h3>Weekly</h3><div class="plan-price">$1 <small>/ week</small></div><p class="plan-tag">Flexible weekly access</p><ul><li>5 videos per batch</li><li>25 videos per day</li><li>ZIP download</li><li>Basic quality options</li></ul><button class="btn-download" type="button" data-paddle-plan="weekly">Choose Weekly</button></article><article class="info-card pricing-card"><span class="badge">Monthly plan</span><h3>Standard</h3><div class="plan-price">$5.99 <small>/ month</small></div><p class="plan-tag">Monthly subscription</p><ul><li>15 videos per batch</li><li>60 videos per day</li><li>ZIP download</li><li>More quality options</li><li>Faster processing queue</li></ul><button class="btn-download" type="button" data-paddle-plan="standard">Choose Standard</button></article><article class="info-card pricing-card premium-card"><span class="badge">Monthly plan</span><h3>Premium</h3><div class="plan-price">$9.99 <small>/ month</small></div><p class="plan-tag">Monthly subscription</p><ul><li>25 videos per batch</li><li>100 videos per day</li><li>ZIP download</li><li>More quality options</li><li>Priority processing queue</li></ul><button class="btn-download" type="button" data-paddle-plan="premium">Choose Premium</button></article></div><p class="notice">Your subscription is activated only after Klypza verifies a completed payment notification from Paddle. Standard is $5.99/month and Premium is $9.99/month.</p></div></div>
    <div id="overviewPanel">
    <div class="steps-grid" style="margin-top:24px">
      <article class="info-card"><div class="section-kicker">Daily quota remaining</div><h2 id="dashCredits" style="font-size:2.2rem;margin:4px 0">—</h2><p id="dashQuotaText">Daily downloads remaining.</p></article>
      <article class="info-card"><div class="section-kicker">Current plan</div><h2 id="dashPlan" style="font-size:1.7rem;margin:4px 0">Free</h2><p id="dashSubStatus">No active paid subscription.</p><p id="dashBatchText">Batch limit: 5 videos</p></article>
      <article class="info-card"><div class="section-kicker">Account</div><h2 style="font-size:1.7rem;margin:4px 0">Active</h2><p>Your account and credit balance are stored securely.</p></article>
    </div>
    <div id="trialNotice" class="notice" role="status" hidden style="margin:18px 0;padding:14px 18px;border:1px solid #d9e3f5;border-radius:14px;background:#f4f7ff;color:#24426f;font-weight:600"><span id="trialNoticeText"></span> <a href="/plans" style="margin-left:8px;font-weight:800;color:#245fc5">View plans</a></div>
    <div class="dashboard-downloader-intro"><div class="section-kicker">Video downloader</div><h2 style="font-size:1.5rem">Download your videos</h2><p>Choose a platform and paste public video links. Your plan limits are applied automatically.</p></div>
    <section class="tool-card" id="video-tool" aria-labelledby="tool-title">
      <div class="tool-heading">
        <span class="mini-icon"><i class="fa-solid fa-cloud-arrow-down" aria-hidden="true"></i></span>
        <h2 id="tool-title">Choose your platform</h2>
        <p>Paste one public video link per line. Your plan limits are applied automatically.</p>
      </div>
      <div id="configBanner" class="banner warn" role="status" hidden></div>
      <div class="platform-grid" id="platformGrid" role="group" aria-label="Choose a video platform"></div>
      <label class="field-label" for="profileUrl">Video URLs <span style="font-weight:500;color:#64708a">(one link per line)</span></label>
      <textarea id="profileUrl" class="input-field" rows="4" spellcheck="false" autocapitalize="off" autocomplete="off" inputmode="url" aria-describedby="linkHelp batchHint" placeholder="https://www.tiktok.com/@username/video/1234567890"></textarea>
      <div class="input-hint" id="linkHelp">
        <span id="linkCount" aria-live="polite">0 links</span>
        <span>Use public video post links, not profile URLs.</span>
      </div>
      <p id="batchHint" role="status" style="color:#a33122;font-size:.9rem;margin:8px 0" hidden></p>
      <div class="options-row">
        <label class="check" for="noWatermark">
          <input type="checkbox" id="noWatermark" checked>
          <span><b>Prefer watermark-free video</b><br><span style="color:#64708a;font-size:.82rem">When a clean version is available</span></span>
        </label>
        <label class="select-wrap" for="batchSize">
          <span>Videos per batch</span>
          <select id="batchSize" aria-label="Videos per batch">
            <option value="5" selected>5</option><option value="10" disabled>10 videos 🔒 — Standard</option><option value="15" disabled>15 videos 🔒 — Standard</option><option value="20" disabled>20 videos 🔒 — Premium</option><option value="25" disabled>25 videos 🔒 — Premium</option>
          </select>
        </label>
      </div>
      <button type="button" class="btn-submit" id="btnSubmit"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i> <span id="btnSubmitText">Find Videos</span></button>
      <div id="statusContainer" class="status-container" hidden>
        <h2 id="statusText" aria-live="polite">Processing…</h2>
        <div class="progress-bar" role="progressbar" aria-label="Video processing progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="progressBar"><div id="progressFill" class="progress-fill"></div></div>
        <p id="statusSub" class="status-sub"></p>
        <div id="kloterBar" class="kloter-bar"></div>
        <div id="batchResults"></div>
      </div>
      <p class="legal">Only save videos you own or have permission to download. Copyright remains with the original creator, and each platform’s terms apply.</p>
    </section>
    <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:28px 0 12px"><h2 style="font-size:1.3rem;margin:0">Recent activity</h2><a href="/plans" class="btn-download">View plans</a></div>
    <div id="activityList" style="display:grid;gap:9px"><p>No activity yet.</p></div>
    <div style="margin-top:28px"><h2 style="font-size:1.3rem">Credit history</h2><div id="creditHistory" style="display:grid;gap:8px;margin-top:12px"></div></div>
    </div>
  </div>
  <div id="plansCard" class="content-section" style="display:none;max-width:1000px;margin:0 auto">
    <div class="section-kicker">Plans & subscriptions</div>
    <h2>Choose the Klypza plan that fits your workflow</h2>
    <p>Weekly is $1/week, Standard is $5.99/month and Premium is $9.99/month. Secure checkout is enabled only after Paddle credentials and matching price IDs are configured.</p>
    <div class="steps-grid pricing-grid" style="margin-top:22px">
      <article class="info-card pricing-card"><span class="badge">Weekly plan</span><h3>Weekly</h3><div class="plan-price">$1 <small>/ week</small></div><p class="plan-tag">Flexible weekly access</p><ul><li>5 videos per batch</li><li>25 videos per day</li><li>ZIP download</li><li>Basic quality options</li></ul><button class="btn-download" type="button" data-paddle-plan="weekly">Choose Weekly</button></article><article class="info-card pricing-card"><span class="badge">Monthly plan</span><h3>Standard</h3><div class="plan-price">$5.99 <small>/ month</small></div><p class="plan-tag">Monthly subscription</p><ul><li>15 videos per batch</li><li>60 videos per day</li><li>ZIP download</li><li>More quality options</li><li>Faster processing queue</li></ul><button class="btn-download" type="button" data-paddle-plan="standard">Choose Standard</button></article>
      <article class="info-card pricing-card premium-card"><span class="badge">Monthly plan</span><h3>Premium</h3><div class="plan-price">$9.99 <small>/ month</small></div><p class="plan-tag">Monthly subscription</p><ul><li>25 videos per batch</li><li>100 videos per day</li><li>ZIP download</li><li>More quality options</li><li>Priority processing queue</li></ul><button class="btn-download" type="button" data-paddle-plan="premium">Choose Premium</button></article>
    </div>
    <p class="notice">Launch pricing: Weekly $1/week, Standard $5.99/month and Premium $9.99/month. Your plan is activated only after Klypza verifies a completed payment notification from Paddle.</p>
  </div>
</section>

<footer class="site-footer">
  <div class="footer-inner">
    <div class="footer-brand">
      <a href="/" class="logo" aria-label="Klypza home"><img class="footer-wordmark" src="/hero-wordmark-v2.svg" alt="Klypza — download video" width="240" height="72"></a>
      <p>A simple video link tool for supported public posts. Built for clarity, mobile usability, and responsible use.</p>
    </div>
    <nav class="footer-links" aria-label="Legal and information">
      <a href="/about">About</a>
      <a href="/privacy-policy">Privacy Policy</a>
      <a href="/terms">Terms of Use</a>
      <a href="/copyright">Copyright Policy</a>
      <a href="/contact">Contact</a>
    </nav>
  </div>
  <div class="copyright">© 2026 Klypza. All rights reserved. All third-party names and marks belong to their respective owners.</div>
</footer>


<script>
(function () {
  'use strict';

  window.klypzaFetchAccountIfAuthenticated = async function () {
    try {
      var authResponse = await fetch('/api/auth/me', { cache: 'no-store', credentials: 'same-origin' });
      if (!authResponse.ok) return null;
      var authState = await authResponse.json();
      if (!authState || authState.authenticated !== true) return null;
      var accountResponse = await fetch('/api/account', { cache: 'no-store', credentials: 'same-origin' });
      return accountResponse.ok ? await accountResponse.json() : null;
    } catch (_) { return null; }
  };

  var PLATFORMS = [
    { name: 'TikTok', icon: 'fa-brands fa-tiktok', label: 'TikTok', hosts: ['tiktok.com'], example: 'https://www.tiktok.com/@username/video/1234567890' },
    { name: 'Instagram', icon: 'fa-brands fa-instagram', label: 'Instagram Reels', hosts: ['instagram.com', 'instagr.am'], example: 'https://www.instagram.com/reel/AbCdEfGhIjK/' },
    { name: 'Facebook', icon: 'fa-brands fa-facebook', label: 'Facebook Reels', hosts: ['facebook.com', 'fb.watch', 'fb.com'], example: 'https://www.facebook.com/reel/1234567890' },
    { name: 'YouTube', icon: 'fa-brands fa-youtube', label: 'YouTube Shorts', hosts: ['youtube.com', 'youtu.be'], example: 'https://www.youtube.com/shorts/AbCdEfGhIjK' },
    { name: 'Pinterest', icon: 'fa-brands fa-pinterest', label: 'Pinterest', hosts: ['pinterest.com', 'pin.it'], example: 'https://www.pinterest.com/pin/1234567890/' }
  ];

  var state = { platform: 'TikTok', busy: false, results: [], configured: true, maxBatch: 5 };

  var $ = function (id) { return document.getElementById(id); };
  var els = {
    input: $('profileUrl'), count: $('linkCount'), submit: $('btnSubmit'), submitText: $('btnSubmitText'),
    status: $('statusContainer'), statusText: $('statusText'), statusSub: $('statusSub'),
    fill: $('progressFill'), bar: $('progressBar'), results: $('batchResults'), kloter: $('kloterBar'),
    banner: $('configBanner'), noWm: $('noWatermark'), size: $('batchSize'), grid: $('platformGrid')
  };

  function el(tag, props, children) {
    var n = document.createElement(tag);
    props = props || {};
    Object.keys(props).forEach(function (k) {
      if (k === 'class') n.className = props[k];
      else if (k === 'text') n.textContent = props[k];
      else if (k === 'on') Object.keys(props.on).forEach(function (ev) { n.addEventListener(ev, props.on[ev]); });
      else n.setAttribute(k, props[k]);
    });
    (children || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }
  function icon(cls) { return el('i', { 'class': cls, 'aria-hidden': 'true' }); }

  // ---------- link ----------
  function hostPlatform(host) {
    host = host.toLowerCase();
    for (var i = 0; i < PLATFORMS.length; i++) {
      if (PLATFORMS[i].hosts.some(function (d) { return host === d || host.slice(-d.length - 1) === '.' + d; })) return PLATFORMS[i].name;
    }
    return null;
  }
  // Klypza concatenated URL detection: split even when clipboard joins URLs directly.
  function parseLinks(text) {
    var seen = {}, out = [];
    String(text || '').split(/(?=https?:\/\/)/i).join('\n').split(/[\s,]+/).forEach(function (t) {
      t = t.trim().replace(/[)\]}>.;]+$/, '');
      if (t && !seen[t]) { seen[t] = 1; out.push(t); }
    });
    return out;
  }
  function updateCount() {
    var n = parseLinks(els.input.value).length;
    var selected = Number(els.size && els.size.value || 5);
    var excess = n - selected;
    els.count.textContent = n + ' / ' + selected + ' links';
    els.input.setAttribute('aria-invalid', String(excess > 0));
    var hint = $('batchHint');
    hint.hidden = excess <= 0;
    hint.textContent = excess > 0
      ? 'Move ' + excess + (excess === 1 ? ' link' : ' links') + ' to another batch' +
        (selected < state.maxBatch ? ' or select a larger batch.' : '.')
      : '';
    return excess <= 0;
  }
  window.klypzaSetPlanLimits = function (plan) {
    var tier = String(plan || 'free').toLowerCase();
    var unlocked = tier === 'premium' ? [5,10,15,20,25] : tier === 'standard' ? [5,10,15] : [5];
    state.plan = tier; state.maxBatch = unlocked[unlocked.length - 1];
    if (els.size) { var current=Number(els.size.value||5); els.size.innerHTML=''; [5,10,15,20,25].forEach(function(v){var open=unlocked.indexOf(v)!==-1;var suffix=v<=5?'':(v<=15?' — Standard':' — Premium');var opt=el('option',{value:String(v),text:String(v)+' videos'+(open?'':' 🔒'+suffix)});if(!open)opt.disabled=true;els.size.appendChild(opt);});els.size.value=unlocked.indexOf(current)!==-1?String(current):'5'; }
    updateCount();
  };

  // Resolve the signed-in plan before allowing larger batch sizes. Default options remain locked until this succeeds.
  window.klypzaFetchAccountIfAuthenticated().then(function(d){
    if(!d || !d.user) return;
    var sub=d.subscription && String(d.subscription.status||'').toLowerCase()==='active' ? d.subscription : null;
    var plan=String((sub&&sub.plan)||d.plan||d.user.plan||'free').toLowerCase();
    var max=Number(d.quota&&d.quota.maxBatch);
    if(max>=25) plan='premium'; else if(max>=15 && plan==='free') plan='standard';
    if(['free','weekly','standard','premium'].indexOf(plan)<0) plan='free';
    window.klypzaSetPlanLimits(plan);
  }).catch(function(){});

  // ---------- mode & platform ----------
  function setPlatform(name) {
    state.platform = name;
    var allButton = $('plat-All');
    if (allButton) {
      allButton.classList.toggle('active', name === 'All');
      allButton.setAttribute('aria-pressed', String(name === 'All'));
    }
    PLATFORMS.forEach(function (p) {
      var b = $('plat-' + p.name);
      b.classList.toggle('active', p.name === name);
      b.setAttribute('aria-pressed', String(p.name === name));
      if (p.name === name) els.input.placeholder = p.example;
    });
    if (name === 'All') els.input.placeholder = 'Paste video links from any supported platform, one per line';
  }
  els.grid.appendChild(el('button', { type: 'button', id: 'plat-All', 'class': 'platform-btn', 'aria-pressed': 'false', on: { click: function () { setPlatform('All'); } } },
    [icon('fa-solid fa-layer-group'), 'All platforms']));
  PLATFORMS.forEach(function (p) {
    els.grid.appendChild(el('button', { type: 'button', id: 'plat-' + p.name, 'class': 'platform-btn', 'aria-pressed': 'false', on: { click: function () { setPlatform(p.name); } } },
      [icon(p.icon), p.label]));
  });
  setPlatform('All');
  els.noWm.addEventListener('change', renderResults);
  els.size.addEventListener('change', function () { updateCount(); renderResults(); });
  // Klypza multiline paste formatter: place each pasted URL on its own line.
  els.input.addEventListener('input', function () {
    updateCount();
    this.style.height = 'auto';
    this.style.height = Math.min(Math.max(this.scrollHeight, 142), 360) + 'px';
  });
  els.input.addEventListener('paste', function (event) {
    var clip = event.clipboardData || window.clipboardData;
    if (!clip) return;
    var pasted = String(clip.getData('text') || '').trim();
    if (!pasted) return;
    event.preventDefault();
    var urls = pasted.split(/(?=https?:\/\/)/i).map(function (v) { return v.trim(); }).filter(Boolean);
    if (!urls.length) return;
    var start = this.selectionStart, finish = this.selectionEnd;
    var before = this.value.slice(0, start), after = this.value.slice(finish);
    var prefix = before && !/[\r\n]$/.test(before) ? '\n' : '';
    var suffix = after && !/^[\r\n]/.test(after) ? '\n' : '';
    var inserted = prefix + urls.join('\n') + suffix;
    this.setRangeText(inserted, start, finish, 'end');
    this.dispatchEvent(new Event('input', { bubbles: true }));
  });
  els.submit.addEventListener('click', startScanning);

  // ---------- status ----------
  function setProgress(pct, isError) {
    els.fill.style.width = pct + '%';
    els.fill.classList.toggle('error', !!isError);
    els.bar.setAttribute('aria-valuenow', String(Math.round(pct)));
  }
  function showStatus(title, sub, pct, isError) {
    els.status.hidden = false;
    els.statusText.textContent = title;
    els.statusSub.textContent = sub || '';
    if (pct != null) setProgress(pct, isError);
  }

  // ---------- konfigurasi server ----------
  function checkHealth() {
    if (location.protocol === 'file:') {
      state.configured = false;
      els.banner.hidden = false;
      els.banner.textContent = 'This page was opened as a local file. Open the hosted website to use video downloads.';
      return;
    }
    fetch('/api/health', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.configured === false) {
        state.configured = false;
        els.banner.hidden = false;
        els.banner.textContent = 'The video service is not available yet. Please try again later.';
      }
    }).catch(function () {
      state.configured = false;
      els.banner.hidden = false;
      els.banner.textContent = 'The video service could not be reached. Please try again later.';
    });
  }

  // ---------- proses ----------
  // SaveAPI Free permits 10 requests/minute. Space requests so a 25-link batch
  // does not fire all requests in the same rate-limit window.
  var lastSaveApiRequestAt = 0;
  var MIN_REQUEST_INTERVAL_MS = 6200;
  function delay(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }
  async function waitForRequestSlot() {
    var wait = lastSaveApiRequestAt + MIN_REQUEST_INTERVAL_MS - Date.now();
    if (wait > 0) await delay(wait);
  }

  async function fetchOne(link, batchId) {
    var maxRateLimitRetries = 2;
    for (var attempt = 0; attempt <= maxRateLimitRetries; attempt++) {
      var ctrl = new AbortController();
      var timer = setTimeout(function () { ctrl.abort(); }, 40000);
      try {
        await waitForRequestSlot();
        lastSaveApiRequestAt = Date.now();
        var r = await fetch('/api/download?url=' + encodeURIComponent(link) + '&batch_id=' + encodeURIComponent(batchId), { signal: ctrl.signal });
        var data = null;
        try { data = await r.json(); } catch (e) { /* bukan JSON */ }
        var code = data && data.error ? String(data.error).toLowerCase() : '';
        if (r.status === 429 && code === 'rate_limited' && attempt < maxRateLimitRetries) {
          var retryAfter = Number(r.headers.get('Retry-After') || 0);
          var waitMs = Math.max(MIN_REQUEST_INTERVAL_MS, Math.min(60000, retryAfter * 1000 || MIN_REQUEST_INTERVAL_MS));
          await delay(waitMs);
          continue;
        }
        if (!r.ok || !data) {
          if (r.status === 429 && code === 'rate_limited') {
            throw new Error('SaveAPI is still rate-limiting requests after several retries. Wait a minute, then retry the remaining links.');
          }
          throw new Error((data && data.message) || 'The server returned an unexpected response (status ' + r.status + ').');
        }
        return data;
      } catch (e) {
        if (e.name === 'AbortError') throw new Error('The request timed out. Please try again.');
        if (e instanceof TypeError) throw new Error('Could not connect to the server. Check your internet connection.');
        throw e;
      } finally { clearTimeout(timer); }
    }
    throw new Error('SaveAPI rate limit reached. Please wait and try again.');
  }

  async function startScanning() {
    if (state.busy) return;
    var all = parseLinks(els.input.value);
    if (!all.length) {
      showStatus('No links added', 'Paste at least one video post URL.', 0, true);
      els.input.focus();
      return;
    }
    if (!updateCount()) {
      els.input.focus();
      return;
    }

    // Lock before the first await so repeated clicks cannot start parallel batches.
    state.busy = true;
    els.submit.disabled = true;
    els.input.readOnly = true;
    els.size.disabled = true;
    els.grid.inert = true;
    els.submitText.textContent = 'Processing…';
    showStatus('Starting batch…', 'Checking download allowance.', 0, false);
    try {
      var response = await fetch('/api/batch/start', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ batchSize: Number(els.size.value) }),
        signal: AbortSignal.timeout(20000)
      });
      var batch = await response.json();
      if (!response.ok) {
        showStatus(response.status === 401 ? 'Sign in required' : 'Cannot start batch',
          batch.message || 'Please try again later.', 0, true);
        return;
      }
      if (!batch.batchId || !(batch.maxBatch >= all.length)) {
        showStatus('Batch unavailable', 'Refresh your account and check the batch size.', 0, true);
        return;
      }
      await processBatch(all, batch);
    } catch (error) {
      showStatus('Processing interrupted', error.name === 'TimeoutError'
        ? 'The server took too long to respond. Please try again.'
        : 'Check your connection and try again.', 0, true);
    } finally {
      state.busy = false;
      els.input.readOnly = false;
      els.grid.inert = false;
      els.size.disabled = els.submit.disabled = els.input.disabled;
      els.submitText.textContent = 'Find Videos';
    }
  }

  async function processBatch(links, batchInfo) {
    state.results = [];
    els.kloter.textContent = '';
    els.results.textContent = '';
    showStatus('Processing ' + links.length + ' link' + (links.length === 1 ? '' : 's') + '…', 'Contacting the video service.', 3, false);

    var ok = 0;
    for (var i = 0; i < links.length; i++) {
      var link = links[i];
      showStatus('Processing link ' + (i + 1) + ' of ' + links.length, link, 3 + (i / links.length) * 97, false);
      var entry = { link: link };
      var valid = true;
      try { valid = /^https?:$/.test(new URL(link).protocol); } catch (e) { valid = false; }
      if (!valid) {
        entry.error = 'Invalid URL. Use a link that starts with https://.';
      } else {
        var detected = null;
        try { detected = hostPlatform(new URL(link).hostname); } catch (e) { detected = null; }
        if (!detected) {
          entry.error = 'Unsupported platform. Use a direct video URL from one of the supported platforms.';
        } else if (state.platform !== 'All' && detected !== state.platform) {
          entry.error = 'Platform mismatch: this is a ' + detected + ' link, but ' + state.platform + ' is selected. Select the matching platform or choose All platforms.';
        } else {
          try {
            entry.data = await fetchOne(link, batchInfo.batchId);
            if (!Array.isArray(entry.data.items) || !entry.data.items.some(function (item) { return item && item.type === 'video'; })) {
              entry.error = 'No supported video was found in this post.';
            } else if (entry.data.platform && entry.data.platform !== detected) {
              entry.error = 'The provider returned a different platform than expected. This link was not added to the download batch.';
              delete entry.data;
            } else {
              ok++;
            }
          } catch (e) { entry.error = e.message; }
        }
      }
      state.results.push(entry);
      renderResults();
    }
    var failed = links.length - ok;
    if (!ok) showStatus('No videos could be processed', 'Check the message shown for each link below.', 100, true);
    else showStatus('Done: ' + ok + ' of ' + links.length + ' processed',
      failed ? failed + ' failed. Check the details below.' : 'Download individual videos or ZIP batches.', 100, false);
  }

  // ---------- tampilan hasil ----------
  function visibleItems(data) {
    var list = data.items.filter(function (it) { return it.type === 'video'; });
    var note = null;
    if (els.noWm.checked && list.length) {
      var clean = list.filter(function (it) { return !it.watermark; });
      if (clean.length) list = clean;
      else note = 'Only a watermarked version is available from the source.';
    }
    return { list: list, note: note };
  }

  function renderResults() {
    els.results.textContent = '';
    els.kloter.textContent = '';
    var flat = [];
    state.results.forEach(function (entry) {
      var card = el('div', { 'class': 'batch-card' });
      if (entry.error) {
        card.appendChild(el('div', { 'class': 'link-title', text: entry.link }));
        card.appendChild(el('div', { 'class': 'error-row', text: entry.error }));
        els.results.appendChild(card);
        return;
      }
      var d = entry.data;
      var vis = visibleItems(d);
      var head = el('div', { 'class': 'batch-header' }, [
        el('div', {}, [
          el('div', { 'class': 'link-title', text: d.title || 'Video from ' + d.platform }),
          el('div', { 'class': 'muted', text: d.platform + (d.author ? ' · ' + d.author : '') })
        ])
      ]);
      card.appendChild(head);
      if (!vis.list.length) {
        var row = el('div', { 'class': 'note-row', text: 'No supported video was found in this post.' });
        card.appendChild(row);
      } else {
        if (vis.note) card.appendChild(el('div', { 'class': 'note-row', text: vis.note }));
        var listEl = el('div', { 'class': 'item-list' });
        vis.list.forEach(function (it) {
          flat.push({ it: it, title: d.title, source: entry.link });
          listEl.appendChild(itemRow(it));
        });
        card.appendChild(listEl);
      }
      els.results.appendChild(card);
    });
    renderKloters(flat);
  }

  // ---------- task manager ----------
  var taskRecords = {};
  var taskPanel = null;
  function ensureTaskPanel(){
    if(taskPanel)return taskPanel;
    taskPanel=el('section',{'class':'batch-card',style:'margin:16px 0;padding:16px;border:1px solid #dfe6f2;border-radius:16px;background:#fbfcff'},[el('div',{'class':'batch-header'},[el('strong',{text:'Download task manager'}),el('span',{'class':'badge',text:'Live status'})]),el('p',{'class':'muted',text:'Ready tasks do not use quota. Quota is recorded by the secure file endpoint when a download starts.'}),el('div',{id:'klypzaTaskList',style:'display:grid;gap:9px'})]);
    var anchor=els.kloter.parentNode; if(anchor)anchor.insertBefore(taskPanel,els.kloter); return taskPanel;
  }
  function setTaskStatus(task,status,detail){
    task.status=status;task.detail=detail||'';if(task.statusNode)task.statusNode.textContent=status+(detail?' · '+detail:'');
    if(task.cancelButton){var terminal=status==='Completed'||status==='Cancelled'||status==='Failed';task.cancelButton.disabled=terminal;task.cancelButton.hidden=terminal;task.cancelButton.textContent=status==='Downloading'?'Stop':'Cancel';}
  }
  function registerTask(it){
    if(!it.completionId)return null;
    if(taskRecords[it.completionId])return taskRecords[it.completionId];
    ensureTaskPanel();var row=el('div',{'class':'item-row',style:'display:flex;align-items:center;gap:12px;padding:10px;border:1px solid #e8edf5;border-radius:12px;background:#fff'});
    var title=el('strong',{text:('Video '+(it.quality||'Standard')+' · '+(it.ext||'mp4').toUpperCase()),style:'flex:1;min-width:0'});
    var status=el('span',{'class':'muted',text:'Ready',style:'font-size:.82rem'});
    var cancel=el('button',{type:'button','class':'btn-download',style:'background:#f1f3f8;color:#35415d;border:1px solid #e0e5ee;padding:8px 11px'},['Cancel']);
    var task={id:it.completionId,item:it,status:'Ready',statusNode:status,cancelButton:cancel,controller:null};taskRecords[task.id]=task;
    cancel.addEventListener('click',async function(){
      if(task.status==='Ready'){cancel.disabled=true;try{var r=await fetch('/api/download/cancel',{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',body:JSON.stringify({id:task.id})});var d=await r.json();if(!r.ok)throw new Error(d.message||'The task can no longer be cancelled.');setTaskStatus(task,'Cancelled','No quota used');}catch(e){cancel.disabled=false;status.textContent=task.status+' · '+(e.message||'Cancel failed');}}
      else if(task.status==='Downloading'&&task.controller){task.controller.abort();setTaskStatus(task,'Stopping','The server may already have recorded usage');}
    });
    row.append(title,status,cancel);$('klypzaTaskList').appendChild(row);return task;
  }
  async function fetchTask(entry,saveDirect){
    var it=entry.it||entry;var task=registerTask(it);if(!task)throw new Error('This download task is missing its secure ID. Process the link again.');
    if(task.status==='Cancelled')throw new Error('This task was cancelled. Process the link again.');
    var controller=new AbortController();task.controller=controller;setTaskStatus(task,'Downloading','Connecting to secure file service');
    try{var response=await fetch(it.file,{signal:controller.signal,credentials:'same-origin'});if(!response.ok){var body=null;try{body=await response.json()}catch(e){}throw new Error(body&&body.message||'The file could not be downloaded (HTTP '+response.status+').');}
      var blob=await response.blob();if(!blob||!blob.size)throw new Error('The downloaded file is empty.');
      setTaskStatus(task,'Completed','Transfer received by browser');window.dispatchEvent(new Event('klypza:download-complete'));if(saveDirect)triggerSave(blob,it.name);return blob;
    }catch(e){if(e.name==='AbortError'){try{var cancelResponse=await fetch('/api/download/cancel',{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',body:JSON.stringify({id:task.id})});var cancelData=await cancelResponse.json();if(cancelResponse.ok){setTaskStatus(task,'Cancelled','No quota used');}else{setTaskStatus(task,'Cancelled',cancelData&&cancelData.status==='completed'?'Quota used for the completed download':'The server may already have recorded usage');}}catch(cancelError){setTaskStatus(task,'Cancelled','Cancellation could not be confirmed; check your quota');}}else{setTaskStatus(task,'Failed',e.message||'Download failed');}throw e;}finally{task.controller=null;}
  }

  function itemRow(it) {
    var thumb;
    if (it.thumb) {
      thumb = el('img', { 'class': 'thumb', src: it.thumb, alt: '', loading: 'lazy', referrerpolicy: 'no-referrer' });
      thumb.addEventListener('error', function () {var ph=el('div',{'class':'thumb'},[icon('fa-solid fa-film')]);if(thumb.parentNode)thumb.parentNode.replaceChild(ph,thumb);});
    } else { thumb=el('div',{'class':'thumb'},[icon('fa-solid fa-film')]); }
    var label='Video'+(it.quality?' '+it.quality:'')+' · '+String(it.ext||'mp4').toUpperCase();
    var meta=el('div',{'class':'item-meta'},[el('strong',{text:label}),el('span',{'class':'badge '+(it.watermark?'warn':''),text:it.watermark?'Watermarked':'No watermark',style:'margin-left:0'})]);
    var task=registerTask(it);var a=el('button',{type:'button','class':'btn-download'},[icon('fa-solid fa-download'),' Download']);
    a.addEventListener('click',async function(){if(a.disabled)return;a.disabled=true;try{await fetchTask(it,true);}catch(err){alert(err.message||'Download failed.');}finally{a.disabled=false;}});
    return el('div',{'class':'item-row'},[thumb,meta,a]);
  }

  function renderKloters(flat) {
    if (!flat.length) return;
    var size = parseInt(els.size.value, 10) || 20;
    var byQuality = {};
    flat.forEach(function (entry) {
      var quality = String(entry.it.quality || 'Standard').trim() || 'Standard';
      var key = quality.toLowerCase();
      if (!byQuality[key]) byQuality[key] = { label: quality, items: [], sources: {} };
      var group = byQuality[key];
      // A source video can appear only once in a quality group, even if the provider returns duplicate URLs.
      var sourceKey = String(entry.source || entry.title || '') + '|' + key;
      if (group.sources[sourceKey]) return;
      group.sources[sourceKey] = true;
      group.items.push(entry);
    });
    var groups = Object.keys(byQuality).map(function (key) { return byQuality[key]; });
    groups.sort(function (a, b) {
      var qa = parseInt(a.label, 10), qb = parseInt(b.label, 10);
      if (!isNaN(qa) && !isNaN(qb)) return qb - qa;
      if (!isNaN(qa)) return -1;
      if (!isNaN(qb)) return 1;
      return a.label.localeCompare(b.label);
    });
    var batchNumber = 0;
    groups.forEach(function (group) {
      for (var i = 0; i < group.items.length; i += size) {
        (function (chunk, qualityLabel, thisBatch) {
          var btn = el('button', { type: 'button', 'class': 'btn-download' }, [icon('fa-solid fa-file-zipper'), 'Download ' + qualityLabel + ' ZIP ' + thisBatch]);
          var sub = el('p', { 'class': 'muted', text: chunk.length + ' video' + (chunk.length === 1 ? '' : 's') + ' · one file per source link' });
          btn.addEventListener('click', function () { downloadZip(chunk, thisBatch, btn, sub, qualityLabel); });
          els.kloter.appendChild(el('div', { 'class': 'batch-card', style: 'margin-top:0' }, [
            el('div', { 'class': 'batch-header', style: 'margin-bottom:0.25rem' }, [
              el('div', {}, [el('strong', { text: qualityLabel + ' · ZIP ' + thisBatch }), el('span', { 'class': 'badge', text: 'Same quality' })]),
              btn
            ]),
            sub
          ]));
        })(group.items.slice(i, i + size), group.label, ++batchNumber);
      }
    });
  }

  // ---------- ZIP ----------
  function triggerSave(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 30000);
  }

  var jsZipLoadPromise = null;
  function ensureJsZip() {
    if (window.JSZip) return Promise.resolve(window.JSZip);
    if (!jsZipLoadPromise) {
      jsZipLoadPromise = new Promise(function (resolve, reject) {
        var script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
        script.async = true;
        script.onload = function () { window.JSZip ? resolve(window.JSZip) : reject(new Error('The ZIP library could not be initialized.')); };
        script.onerror = function () { jsZipLoadPromise = null; reject(new Error('The ZIP library failed to load. Download videos one by one instead.')); };
        document.head.appendChild(script);
      });
    }
    return jsZipLoadPromise;
  }

  async function downloadZip(chunk, number, btn, sub, quality) {
    if (btn.disabled) return;
    btn.disabled = true;
    try {
      await ensureJsZip();
      if (typeof JSZip === 'undefined') throw new Error('The ZIP library failed to load. Download videos one by one instead.');
      var zip = new JSZip();
      var done = 0, failed = 0, next = 0;
      var used = {};
      async function worker() {
        while (next < chunk.length) {
          var c = chunk[next++];
          try {
            var blob = await fetchTask(c, false);
            var name = c.it.name;
            if (used[name]) name = (used[name]++) + '_' + name; else used[name] = 1;
            zip.file(name, blob);
          } catch (e) { failed++; }
          done++;
          sub.textContent = 'Downloading ' + done + ' of ' + chunk.length + '…';
        }
      }
      await Promise.all([worker(), worker(), worker()]);
      if (failed === chunk.length) throw new Error('All files failed to download. Process the links again and retry.');
      sub.textContent = 'Creating ZIP…';
      var out = await zip.generateAsync({ type: 'blob', compression: 'STORE' });
      var qualitySlug = String(quality || 'standard').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      triggerSave(out, 'Klypza_' + qualitySlug + '_batch_' + number + '.zip');
      sub.textContent = (chunk.length - failed) + ' videos downloaded' + (failed ? ', ' + failed + ' failed' : '') + '.';
    } catch (e) {
      sub.textContent = e.message || 'Could not create the ZIP file.';
    } finally {
      btn.disabled = false;
    }
  }

  updateCount();
  checkHealth();
})();

  // ---------- Klypza accounts ----------
  (function accountApp(){
    var $ = function(id){ return document.getElementById(id); };
    var path = location.pathname.endsWith('/') && location.pathname !== '/' ? location.pathname.slice(0,-1) : location.pathname;
    var panel = $('accountPanel'), authCard = $('authCard'), dash = $('dashboardCard'), plans = $('plansCard');
    if (!panel) return;
    var nav=document.querySelector('.nav-links');
    window.klypzaFetchAccountIfAuthenticated().then(function(d){
      if(!d||!d.user)return;
      if(nav){
        nav.querySelectorAll('.nav-login,.nav-cta').forEach(function(n){n.remove();});
        var dashboardLink=document.createElement('a');dashboardLink.href='/dashboard';dashboardLink.className='nav-login';dashboardLink.textContent='Dashboard';if(path==='/dashboard'){dashboardLink.classList.add('nav-home');var homeLink=nav.querySelector('a:first-child');if(homeLink)homeLink.classList.remove('nav-home');}
        var logoutLink=document.createElement('a');logoutLink.href='#logout';logoutLink.className='nav-cta';logoutLink.textContent='Log out';
        logoutLink.addEventListener('click',async function(ev){ev.preventDefault();await fetch('/api/auth/logout',{method:'POST'});location.href='/';});
        if(path==='/dashboard'){nav.append(dashboardLink);}else{nav.append(dashboardLink,logoutLink);}
      }
      if(view==='register'||view==='login')location.replace('/dashboard');
    }).catch(function(){});
    var view = path === '/register' ? 'register' : path === '/login' ? 'login' : path === '/dashboard' ? 'dashboard' : path === '/plans' ? 'plans' : 'home';
    if (view === 'home') { fetch('/api/public-stats').then(function(r){return r.ok?r.json():null;}).then(function(d){if(d){$('publicUsers').textContent=Number(d.users||0).toLocaleString();$('publicDownloads').textContent=Number(d.downloads||0).toLocaleString();}}).catch(function(){}); window.klypzaFetchAccountIfAuthenticated().then(function(d){if(!d)return;var q=Number(d.quota&&d.quota.dailyLimit);var p=String(d.plan||d.user&&d.user.plan||(q>=100?'premium':q>=60?'standard':'free')).toLowerCase();if(!['free','weekly','standard','premium'].includes(p))p=q>=100?'premium':q>=60?'standard':'free';if(window.klypzaSetPlanLimits)window.klypzaSetPlanLimits(p);document.body.classList.toggle('paid-account',p!=='free');}).catch(function(){}); return; }
    panel.style.display = 'block';
    document.querySelector('.hero').style.display = 'none';
    document.querySelector('main').style.display = 'none';
    if (view === 'plans') { document.title='Klypza Plans — 7-Day Trial, Weekly, Standard & Premium'; document.querySelector('link[rel=canonical]').href='https://klypza.web.id/plans'; authCard.style.display='none'; plans.style.display='block'; }
    else if (view === 'dashboard') { document.body.classList.add('klypza-dashboard-route'); document.title='Klypza Downloader — Your Account'; document.querySelector('meta[name=robots]').content='noindex,nofollow'; document.querySelector('.hero').style.display='none'; document.querySelector('main').style.display='none'; authCard.style.display='none'; dash.style.display='block'; var downloader=document.getElementById('video-tool'); if(downloader)dash.insertBefore(downloader,dash.querySelector('.dashboard-downloader-intro').nextSibling); }
    else { document.body.classList.add('klypza-auth-route'); var routeStyle=document.getElementById('klypza-auth-route-style'); if(!routeStyle){routeStyle=document.createElement('style');routeStyle.id='klypza-auth-route-style';routeStyle.textContent='body.klypza-auth-route #dashboardCard,body.klypza-auth-route #plansCard,body.klypza-auth-route #video-tool{display:none!important}body.klypza-auth-route #authCard{display:block!important}';document.head.appendChild(routeStyle);} document.querySelector('meta[name=robots]').content='noindex,nofollow'; document.title=(view==='register'?'Create account':'Log in')+' — Klypza'; authCard.style.setProperty('display','block','important'); if(dash)dash.style.setProperty('display','none','important'); if(plans)plans.style.setProperty('display','none','important'); setAuthMode(view); }
    function setAuthMode(mode){
      var isReg = mode === 'register';
      $('authTitle').textContent = isReg ? 'Create your account' : 'Welcome back';
      $('authIntro').textContent = isReg ? 'Create an account to get 10 free downloads per day and manage your activity.' : 'Log in to continue to your Klypza dashboard.';
      $('authSubmit').textContent = isReg ? 'Create account' : 'Log in';
      $('nameField').style.display = isReg ? 'block' : 'none';
      $('authName').required = isReg;
      $('authName').minLength = isReg ? 2 : 0;
      $('authPassword').autocomplete = isReg ? 'new-password' : 'current-password';
      $('authPassword').minLength = isReg ? 10 : 1;
      $('authConfirmField').hidden = !isReg;
      $('authConfirmPassword').required = isReg;
      $('authConfirmPassword').value = '';
      $('authSwitch').innerHTML = isReg ? 'Already have an account? <a href="/login">Log in</a>' : 'New to Klypza? <a href="/register">Create an account</a> · <a href="#" id="forgotPasswordLink">Forgot password?</a>';
      $('forgotPanel').hidden=true;$('forgotEmail').value=$('authEmail').value;
      $('forgotPasswordLink')?.addEventListener('click',function(e){e.preventDefault();$('forgotPanel').hidden=!$('forgotPanel').hidden;if(!$('forgotPanel').hidden)$('forgotEmail').focus();});
      $('togglePassword').onclick=function(){var x=$('authPassword'),b=$('togglePassword'),show=x.type==='password';x.type=show?'text':'password';b.textContent=show?'Hide':'Show';b.setAttribute('aria-label',show?'Hide password':'Show password');};
      $('authForm').onsubmit = async function(ev){
        ev.preventDefault(); $('authMessage').textContent='Please wait…'; $('authSubmit').disabled=true;
        try{
          var payload={email:$('authEmail').value.trim(),password:$('authPassword').value};
          if(isReg){payload.name=$('authName').value.trim();if(payload.name.length<2){throw new Error('Please enter your name (at least 2 characters).');}if(payload.password!==$('authConfirmPassword').value){throw new Error('The passwords do not match.');}}
          var res=await fetch('/api/auth/'+(isReg?'register':'login'),{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});
          var data=await res.json();
          if(!res.ok) throw new Error(data.message||'Unable to continue.');
          location.href='/dashboard';
        }catch(err){$('authMessage').textContent=err.message;$('authSubmit').disabled=false;}
      };
    }
    $('forgotForm').addEventListener('submit',async function(e){e.preventDefault();var b=$('forgotSubmit');b.disabled=true;$('forgotMessage').textContent='Sending…';try{var r=await fetch('/api/auth/forgot-password',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:$('forgotEmail').value.trim()})}),d=await r.json();if(!r.ok)throw Error(d.message||'Unable to request reset.');$('forgotMessage').textContent=d.message;}catch(x){$('forgotMessage').textContent=x.message;}finally{b.disabled=false;}});
    window.klypzaShowPanel=function(target){['overview','profile','plans'].forEach(function(name){var panel=document.getElementById(name==='overview'?'overviewPanel':name==='profile'?'profilePanel':'plansPanel');if(panel){panel.hidden=name!==target;panel.style.display=name===target?'block':'none';}});document.querySelectorAll('.profile-tab').forEach(function(x){x.classList.toggle('active',x.getAttribute('data-panel')===target);});};
    document.addEventListener('click',function(ev){var tab=ev.target.closest&&ev.target.closest('.profile-tab');if(!tab)return;ev.preventDefault();var target=tab.getAttribute('data-panel');['overview','profile','plans'].forEach(function(name){var panel=document.getElementById(name==='overview'?'overviewPanel':name==='profile'?'profilePanel':'plansPanel');if(panel){panel.hidden=name!==target;panel.style.display=name===target?'block':'none';}});document.querySelectorAll('.profile-tab').forEach(function(x){x.classList.toggle('active',x===tab);});});
    document.addEventListener('click',function(ev){var toggle=ev.target.closest('[data-toggle-password]');if(!toggle)return;var input=$(toggle.getAttribute('data-toggle-password'));if(!input)return;var visible=input.type==='password';input.type=visible?'text':'password';toggle.textContent=visible?'Hide':'Show';toggle.setAttribute('aria-pressed',visible?'true':'false');toggle.setAttribute('aria-label',(visible?'Hide':'Show')+' '+(input.id==='currentPassword'?'current password':input.id==='newPassword'?'new password':'password confirmation'));});
    $('changePasswordForm').addEventListener('submit',async function(ev){ev.preventDefault();var b=$('changePasswordButton'),m=$('changePasswordMessage'),p=$('newPassword').value,c=$('confirmPassword').value;if(p!==c){m.textContent='The new passwords do not match.';return;}b.disabled=true;m.textContent='Updating password…';try{var r=await fetch('/api/account/password',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({currentPassword:$('currentPassword').value,newPassword:p})}),d=await r.json();if(!r.ok)throw Error(d.message||'Unable to update password.');m.textContent=d.message;$('changePasswordForm').reset();}catch(e){m.textContent=e.message;}finally{b.disabled=false;}});
    async function loadDashboard(){
      
      try{
        var res=await fetch('/api/account',{cache:'no-store'});
        if(res.status===401){location.href='/login';return;}
        var d=await res.json(); if(!res.ok) throw new Error(d.message||'Unable to load account.');
        d.user=d.user||{}; var activeSub=d.subscription&&String(d.subscription.status||'').toLowerCase()==='active'?d.subscription:null; var quotaPlan=Number(d.quota&&d.quota.dailyLimit)>=100?'premium':Number(d.quota&&d.quota.dailyLimit)>=60?'standard':'free'; var effectivePlan=String((activeSub&&activeSub.plan)||d.plan||d.user.plan||quotaPlan||'free').toLowerCase(); if(['free','weekly','standard','premium'].indexOf(effectivePlan)<0)effectivePlan=quotaPlan; if(quotaPlan!=='free'&&effectivePlan==='free')effectivePlan=quotaPlan; d.user.plan=effectivePlan; d.plan=effectivePlan; document.body.classList.toggle('paid-account',effectivePlan!=='free');  var earlyName=String(d.user.name||d.user.display_name||'').trim()||String(d.user.email||'').split('@')[0]||'Klypza user'; var earlyIds={dashName:earlyName,dashEmail:d.user.email||'',dashPlan:effectivePlan.toUpperCase(),profileName:earlyName,profileEmail:d.user.email||'',profileLevel:effectivePlan.toUpperCase(),plansCurrentLevel:effectivePlan.toUpperCase(),membershipStatus:activeSub?'Active':'No paid subscription',membershipDaily:String(d.quota&&d.quota.dailyLimit!==undefined?d.quota.dailyLimit:(effectivePlan==='premium'?100:effectivePlan==='standard'?60:effectivePlan==='weekly'?25:0))+' videos per day',membershipBatch:String(d.quota&&d.quota.maxBatch!==undefined?d.quota.maxBatch:(effectivePlan==='premium'?25:effectivePlan==='standard'?15:effectivePlan==='weekly'?5:0))+' videos per batch'}; Object.keys(earlyIds).forEach(function(id){var node=document.getElementById(id);if(node)node.textContent=earlyIds[id];});var identityName=document.getElementById('profileIdentityName'),identityEmail=document.getElementById('profileIdentityEmail'),identityAvatar=document.getElementById('profileAvatar');if(identityName)identityName.textContent=earlyName;if(identityEmail)identityEmail.textContent=d.user.email||'Email not available';if(identityAvatar){var initials=earlyName.split(/\s+/).filter(Boolean).slice(0,2).map(function(part){return part.charAt(0).toUpperCase();}).join('');identityAvatar.textContent=initials||'K';} var planHeading=document.getElementById('dashPlan'); if(planHeading)planHeading.textContent=effectivePlan.toUpperCase(); var batchHeading=document.getElementById('dashBatchText'); if(batchHeading)batchHeading.textContent='Batch limit: '+(effectivePlan==='premium'?25:effectivePlan==='standard'?15:5)+' videos'; var subHeading=document.getElementById('dashSubStatus'); if(subHeading)subHeading.textContent=activeSub?'Subscription active':(d.trial&&d.trial.status==='active'?'7-day free trial · '+d.trial.daysRemaining+' days remaining':(d.trial&&d.trial.status==='expired'?'Free trial ended · Upgrade to continue':'No active paid subscription.')); var trialNotice=document.getElementById('trialNotice'),trialNoticeText=document.getElementById('trialNoticeText'); if(trialNotice&&trialNoticeText){if(d.trial&&d.trial.status==='active'){trialNotice.hidden=false;trialNoticeText.textContent='Your 7-day free trial is active. '+d.trial.daysRemaining+' day(s) remaining · 10 downloads/day · 5 videos/batch.';}else if(d.trial&&d.trial.status==='expired'){trialNotice.hidden=false;trialNoticeText.textContent='Your 7-day free trial has ended. Downloads are paused. Choose Weekly for $1/week or another subscription to continue.';trialNotice.classList.add('trial-expired');}else{trialNotice.hidden=true;}} if(d.trial&&d.trial.status==='expired'){var submit=document.getElementById('btnSubmit');if(submit){submit.disabled=true;submit.title='Your free trial has ended. Upgrade to continue.';}var input=document.getElementById('profileUrl');if(input)input.disabled=true;var batch=document.getElementById('batchSize');if(batch)batch.disabled=true;}
        var quotaPlan=String(d.user&&d.user.plan||'free').toLowerCase();var quotaDaily=Number(d.quota&&d.quota.dailyLimit);if(!Number.isFinite(quotaDaily)||quotaDaily<0)quotaDaily=quotaPlan==='premium'?100:quotaPlan==='standard'?60:quotaPlan==='weekly'?25:0;var quotaUsed=Number(d.quota&&d.quota.usedToday);if(!Number.isFinite(quotaUsed)||quotaUsed<0)quotaUsed=0;var quotaRemaining=Number(d.quota&&d.quota.remaining);if(!Number.isFinite(quotaRemaining)||quotaRemaining<0)quotaRemaining=Math.max(0,quotaDaily-quotaUsed);var trialExpired=!!(d.trial&&d.trial.status==='expired');var quotaValue=document.getElementById('dashCredits');if(quotaValue)quotaValue.textContent=trialExpired?'Trial ended':quotaRemaining+' / '+quotaDaily;var quotaCaption=document.getElementById('dashQuotaText');if(quotaCaption)quotaCaption.textContent=trialExpired?'Your free trial has ended. Choose a paid plan to resume downloads.':quotaRemaining+' downloads remaining · '+quotaUsed+' used today · Resets at 00:00 UTC.';var quotaCard=document.getElementById('dashCredits')&&document.getElementById('dashCredits').closest('.info-card');if(quotaCard){var pct=quotaDaily>0?Math.max(0,Math.min(100,Math.round(quotaUsed/quotaDaily*100))):0;var meter=quotaCard.querySelector('.quota-usage-meter');if(!meter){meter=document.createElement('div');meter.className='quota-usage-meter';meter.setAttribute('role','progressbar');meter.setAttribute('aria-label','Daily download quota used');meter.style.cssText='height:8px;border-radius:99px;background:#e9eef8;overflow:hidden;margin:14px 0 8px;width:100%;box-sizing:border-box';var fill=document.createElement('div');fill.className='quota-usage-fill';fill.style.cssText='height:100%;width:0;background:linear-gradient(90deg,#2d7bf0,#7134ce);border-radius:99px;transition:width .25s ease';meter.appendChild(fill);var note=document.createElement('small');note.className='quota-usage-note';note.style.cssText='display:block;color:#7b8496;font-size:12px';quotaCard.append(meter,note);}meter.setAttribute('aria-valuemin','0');meter.setAttribute('aria-valuemax','100');meter.setAttribute('aria-valuenow',String(pct));meter.firstElementChild.style.width=pct+'%';quotaCard.querySelector('.quota-usage-note').textContent=pct+'% of daily quota used';}
        var displayName=String(d.user.name||d.user.display_name||'').trim()||String(d.user.email||'').split('@')[0]||'Klypza user';$('dashName').textContent=displayName;$('dashEmail').textContent=d.user.email; var verifyNotice=$('emailVerifyNotice'); if(verifyNotice){verifyNotice.hidden=!!d.user.emailVerified; $('verifyEmailAddress').textContent=d.user.email;}
        if(window.klypzaSetPlanLimits)window.klypzaSetPlanLimits(d.user.plan);
        $('profileName').textContent=displayName;$('profileEmail').textContent=d.user.email;$('profileLevel').textContent=(d.user.plan||'free').toUpperCase();$('plansCurrentLevel').textContent=(d.user.plan||'free').toUpperCase();$('profileStatus').textContent=d.user.emailVerified?'Verified':'Email not verified';$('profileJoined').textContent=d.user.createdAt?new Date(d.user.createdAt).toLocaleDateString():'Not available';$('membershipDaily').textContent=d.quota.dailyLimit+' videos per day';$('membershipBatch').textContent=d.quota.maxBatch+' videos per batch';var sub=d.subscription||null;var active=!!(sub&&sub.status==='active');var portalBtn=document.getElementById('billingPortalButton'),cancelBtn=document.getElementById('cancelSubscriptionButton');if(portalBtn)portalBtn.hidden=!active;if(cancelBtn)cancelBtn.hidden=!active;$('membershipStatus').textContent=active?'Active':'No paid subscription';$('membershipEnd').textContent=sub&&sub.current_period_end?new Date(sub.current_period_end).toLocaleDateString():'Not applicable';$('membershipNotice').textContent=active?'Your paid subscription is active and synchronized with Paddle. You can review available plans; cancellation and billing-portal controls are not enabled yet.':'Your subscription status is synchronized with Paddle. Use the plans page to review available tiers. Subscription cancellation and billing-portal controls are not enabled yet.';
        var activeSubscription=d.subscription&&String(d.subscription.status||'').toLowerCase()==='active'?d.subscription:null;var displayPlan=String((activeSubscription&&activeSubscription.plan)||d.plan||d.user.plan||'free').toLowerCase();if(['free','weekly','standard','premium'].indexOf(displayPlan)<0)displayPlan='free';d.user.plan=displayPlan;var fallbackDaily=displayPlan==='premium'?100:displayPlan==='standard'?60:displayPlan==='weekly'?25:0;var fallbackBatch=displayPlan==='premium'?25:displayPlan==='standard'?15:displayPlan==='weekly'?5:0;var dailyLimit=d.quota&&d.quota.dailyLimit!==undefined?Number(d.quota.dailyLimit):fallbackDaily;var maxBatch=d.quota&&d.quota.maxBatch!==undefined?Number(d.quota.maxBatch):fallbackBatch;var usedToday=Number(d.quota&&d.quota.usedToday)||0;var remaining=d.quota&&d.quota.remaining!==undefined?Number(d.quota.remaining):Math.max(0,dailyLimit-usedToday);var trialExpired=!!(d.trial&&d.trial.status==='expired');$('dashCredits').textContent=trialExpired?'Trial ended':remaining+' / '+dailyLimit;$('dashQuotaText').textContent=trialExpired?'Your free trial has ended. Choose a paid plan to resume downloads.':remaining+' downloads remaining · '+usedToday+' used today · Resets at 00:00 UTC.';$('dashPlan').textContent=displayPlan.toUpperCase();$('profileLevel').textContent=displayPlan.toUpperCase();$('plansCurrentLevel').textContent=displayPlan.toUpperCase();$('dashBatchText').textContent='Batch limit: '+maxBatch+' videos';$('dashSubStatus').textContent=activeSubscription?'Subscription active':'No active paid subscription.';var cancellationScheduled=!!(activeSubscription&&activeSubscription.scheduled_change_action==='cancel');$('membershipStatus').textContent=cancellationScheduled?'Cancellation scheduled':activeSubscription?'Active':'No paid subscription';$('membershipDaily').textContent=dailyLimit+' videos per day';$('membershipBatch').textContent=maxBatch+' videos per batch';$('membershipEnd').textContent=cancellationScheduled&&activeSubscription.scheduled_change_effective_at?new Date(activeSubscription.scheduled_change_effective_at).toLocaleString():activeSubscription&&activeSubscription.current_period_end?new Date(activeSubscription.current_period_end).toLocaleDateString():'Not applicable';var billingPortalBtn=document.getElementById('billingPortalButton'),updatePaymentMethodBtn=document.getElementById('updatePaymentMethodButton'),cancelSubscriptionBtn=document.getElementById('cancelSubscriptionButton');if(billingPortalBtn)billingPortalBtn.hidden=!activeSubscription;if(updatePaymentMethodBtn)updatePaymentMethodBtn.hidden=!activeSubscription;if(cancelSubscriptionBtn)cancelSubscriptionBtn.hidden=!activeSubscription||cancellationScheduled;$('membershipNotice').textContent=cancellationScheduled?'Your subscription cancellation is scheduled. Your '+displayPlan.toUpperCase()+' access remains active until '+new Date(activeSubscription.scheduled_change_effective_at||activeSubscription.current_period_end).toLocaleString()+'. You can use the billing portal if you want to reverse the cancellation.':activeSubscription?'Your paid subscription is active and synchronized with Paddle. Use Open billing portal to manage billing details, or Cancel subscription to review cancellation in Paddle.':d.trial&&d.trial.status==='active'?'Your free trial has '+d.trial.daysRemaining+' day(s) remaining. We recommend choosing Weekly, Standard or Premium before it ends so your downloads continue without interruption.':d.trial&&d.trial.status==='expired'?'Your free trial has ended. Choose Weekly, Standard or Premium to restore downloads.':'Choose a subscription below to continue using Klypza.';
        var activity=$('activityList'); activity.textContent='';
        (d.downloads||[]).forEach(function(item){var row=document.createElement('div');row.className='info-card';var title=document.createElement('strong');title.textContent=item.title||item.platform+' video';var meta=document.createElement('p');meta.textContent=item.platform+' · '+item.credits_used+' credit · '+new Date(item.created_at+'Z').toLocaleString();row.append(title,meta);activity.appendChild(row);});
        if(!activity.children.length) activity.textContent='No downloads yet.';
        var history=$('creditHistory');history.textContent='';
        (d.transactions||[]).forEach(function(item){var row=document.createElement('div');row.className='item-row';var desc=document.createElement('span');desc.textContent=item.reason.replace(/_/g,' ');var amount=document.createElement('strong');amount.textContent=(item.amount>0?'+':'')+item.amount+' credits';row.append(desc,amount);history.appendChild(row);});
        if(!history.children.length) history.textContent='No credit transactions yet.';
      }catch(err){var q=document.getElementById('dashCredits');if(q&&q.textContent==='—')q.textContent='Unavailable';var qc=document.getElementById('dashQuotaText');if(qc)qc.textContent='Unable to load quota: '+(err&&err.message?err.message:'Please refresh and try again.');$('activityList').textContent=err.message;}
    }
    if(view==='dashboard') loadDashboard();
    window.addEventListener('klypza:download-complete',loadDashboard);
    $('resendVerifyButton').addEventListener('click',async function(){var btn=$('resendVerifyButton');btn.disabled=true;$('resendVerifyMessage').textContent='Sending…';try{var r=await fetch('/api/auth/resend-verification',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:$('dashEmail').textContent})});var d=await r.json();if(!r.ok)throw new Error(d.message||'Unable to send email.');$('resendVerifyMessage').textContent=d.message||'If verification is still needed, a new link has been sent.';}catch(e){$('resendVerifyMessage').textContent=e.message;}finally{btn.disabled=false;}});
    $('logoutButton').addEventListener('click',async function(){await fetch('/api/auth/logout',{method:'POST'});location.href='/';});
  })();

</script>
<script>
(function(){
 if(window.__klypzaLogoutHandlerInstalled)return;
 window.__klypzaLogoutHandlerInstalled=true;
 document.addEventListener('click',async function(event){
  var target=event.target;
  var button=target&&target.closest?target.closest('#logoutButton,.account-logout-button,.account-logout-nav'):null;
  if(!button)return;
  event.preventDefault();event.stopPropagation();
  if(event.stopImmediatePropagation)event.stopImmediatePropagation();
  if(button.dataset.logoutPending==='true')return;
  button.dataset.logoutPending='true';
  var originalText=button.textContent;
  button.disabled=true;button.setAttribute('aria-busy','true');button.textContent='Signing out…';
  try{
   var response=await fetch('/api/auth/logout',{method:'POST',credentials:'same-origin',headers:{'Accept':'application/json'}});
   if(!response.ok)throw new Error('Sign out failed ('+response.status+'). Please try again.');
   var result=await response.json().catch(function(){return {ok:true};});
   if(result&&result.ok===false)throw new Error(result.message||'Sign out failed. Please try again.');
   window.location.replace('/');
  }catch(error){
   button.disabled=false;button.removeAttribute('aria-busy');button.dataset.logoutPending='false';button.textContent=originalText;
   var status=document.getElementById('logoutStatusMessage');
   if(!status){status=document.createElement('p');status.id='logoutStatusMessage';status.setAttribute('role','alert');status.style.cssText='margin:8px 0;color:#b42332;font-size:.85rem;line-height:1.45';button.insertAdjacentElement('afterend',status);}
   status.textContent=error&&error.message?error.message:'Unable to sign out. Please check your connection and try again.';
  }
 },true);
})();
</script>
<script src="https://cdn.paddle.com/paddle/v2/paddle.js"></script>
<script>
(function(){
 var token="";
 var initialized=false;
 async function initPaddle(){if(initialized)return true;if(!window.Paddle)return false;try{var cfg=await fetch('/api/billing/config',{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('Billing configuration unavailable');return r.json();});if(!cfg.clientToken)return false;window.Paddle.Environment.set(cfg.environment || 'production');window.Paddle.Initialize({token:cfg.clientToken});initialized=true;return true;}catch(e){console.error('Paddle initialization failed',e);return false;}}
 document.addEventListener('click',async function(ev){var button=ev.target.closest('[data-paddle-plan]');if(!button)return;ev.preventDefault();var plan=button.getAttribute('data-paddle-plan');if(!['weekly','standard','premium'].includes(plan))return;var old=button.textContent;button.disabled=true;button.textContent='Preparing secure checkout…';try{var response=await fetch('/api/billing/checkout',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json','accept':'application/json'},body:JSON.stringify({plan:plan})});var data=await response.json();if(response.status===401){location.href='/login?next=%2Fplans';return;}if(!response.ok)throw new Error(data.message||'Unable to start checkout.');if(!await initPaddle())throw new Error('Paddle Checkout could not be initialized. Please refresh and try again.');window.Paddle.Checkout.open({transactionId:data.transactionId,customer:{email:data.email},settings:{displayMode:'overlay',theme:'light',locale:'en',allowLogout:false,successUrl:'https://klypza.web.id/dashboard?payment=processing'}});}catch(err){alert(err.message||'Checkout could not be opened.');}finally{button.disabled=false;button.textContent=old;} });
})();
</script><script>document.addEventListener('click',async function(e){var b=e.target.closest('[data-billing-action]');if(!b)return;var action=b.getAttribute('data-billing-action'),notice=document.getElementById('membershipNotice');b.disabled=true;var label=b.textContent;b.textContent=action==='cancel'?'Opening cancellation…':action==='payment_method'?'Opening payment method settings…':'Opening billing portal…';try{var r=await fetch('/api/billing/portal',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:action})});var d=await r.json();if(!r.ok||!d.url)throw new Error(d.message||'Billing portal is temporarily unavailable.');window.location.assign(d.url);}catch(err){if(notice)notice.textContent=err.message||'Unable to open Paddle billing portal.';b.disabled=false;b.textContent=label;}});</script><style id="klypza-history-polish">
#activityList,#creditHistory{display:grid;gap:10px}
#activityList .history-entry{border:1px solid #e8ebf2;border-radius:16px;padding:15px 17px;background:#fff;box-shadow:0 5px 18px rgba(20,35,75,.035)}
#activityList .history-entry strong{display:block;color:#17213b;font-size:15px;line-height:1.45;font-weight:700}
#activityList .history-entry p{margin:5px 0 0;color:#778093;font-size:13px;line-height:1.45}
#creditHistory .credit-entry{display:flex;align-items:center;justify-content:space-between;gap:14px;border:1px solid #e8ebf2;border-radius:13px;padding:12px 14px;background:#fff}
#creditHistory .credit-entry span{color:#505a6e;font-size:14px;text-transform:capitalize}
#creditHistory .credit-entry strong{white-space:nowrap;font-size:14px;color:#17213b}
#creditHistory .credit-entry strong.credit-positive{color:#16836e}
.history-more{margin-top:12px;border:1px solid #d9e3f4;border-radius:11px;padding:9px 15px;background:#f1f6ff;color:#2863b8;font-weight:700;cursor:pointer}
.history-count{color:#8790a1;font-size:12px;font-weight:500;margin-left:6px}

#dashboardCard .steps-grid .info-card{min-width:0;border:1px solid #e8ebf3;border-radius:18px;box-shadow:0 8px 24px rgba(23,35,70,.045)}

/* Paid dashboard accounts must never see free-tier ad placeholders. */
/* Klypza dashboard workspace: structured desktop rail and focused responsive content. */
/* CSS template line-break escaping validated for Worker build. */
/* Production deployment handoff: this revision contains the responsive dashboard panel placement correction. */
/* Dashboard grid fix: keep Overview, Profile and Plans panels aligned with the same navigation rail. */
#dashboardCard{display:grid!important;grid-template-columns:minmax(0,1fr) 224px!important;grid-template-rows:auto auto minmax(0,1fr)!important;grid-auto-flow:row!important;align-items:start!important;gap:18px 20px!important;width:min(1280px,calc(100% - 40px))!important;max-width:1280px!important;margin:28px auto 56px!important;padding:20px!important;box-sizing:border-box!important;border:1px solid #e8ebf3!important;border-radius:28px!important;background:linear-gradient(180deg,#fff 0%,#fcfdff 100%)!important;box-shadow:0 22px 60px rgba(22,35,75,.075)!important}
#dashboardCard>.dashboard-welcome{grid-column:1/-1!important;grid-row:1!important;display:flex!important;justify-content:space-between!important;align-items:center!important;gap:22px!important;width:100%!important;min-width:0!important;max-width:none!important;min-height:176px!important;padding:clamp(24px,3.2vw,42px)!important;box-sizing:border-box!important;border:1px solid rgba(255,255,255,.13)!important;border-radius:22px!important;background:radial-gradient(circle at 88% 12%,rgba(143,122,255,.34),transparent 30%),radial-gradient(circle at 70% 120%,rgba(55,112,230,.25),transparent 38%),linear-gradient(112deg,#101b43 0%,#1b3478 58%,#4d2bbd 100%)!important;color:#fff!important;box-shadow:0 16px 38px rgba(19,32,79,.16)!important}
#dashboardCard>.dashboard-welcome .section-kicker{color:#bdcbff!important;letter-spacing:.16em!important;font-size:.72rem!important;font-weight:800!important}
#dashboardCard>.dashboard-welcome h1{color:#fff!important;font-family:Manrope,sans-serif!important;font-size:clamp(1.65rem,3vw,2.25rem)!important;letter-spacing:-.045em!important;line-height:1.15!important;margin:8px 0!important}
#dashboardCard>.dashboard-welcome p{max-width:620px!important;color:#e2e9ff!important;font-size:1rem!important;line-height:1.6!important}
#dashboardCard .dashboard-live-pill{display:inline-flex!important;align-items:center!important;gap:8px!important;padding:10px 14px!important;border:1px solid rgba(255,255,255,.22)!important;border-radius:999px!important;background:rgba(255,255,255,.12)!important;color:#f5f7ff!important;white-space:nowrap!important;font-size:.82rem!important;font-weight:700!important;backdrop-filter:blur(8px)!important}
#dashboardCard .dashboard-live-pill i{color:#70e0b2!important}
#dashboardCard>#emailVerifyNotice{grid-column:1/-1!important;grid-row:2!important;width:100%!important;min-width:0!important;box-sizing:border-box!important;margin:0!important;border-radius:16px!important}
#dashboardCard>.dashboard-side-menu{grid-column:2!important;grid-row:3!important;align-self:start!important;position:sticky!important;top:22px!important;width:100%!important;max-width:none!important;min-width:0!important;margin:0!important;padding:10px!important;border:1px solid #e8eaf4!important;border-radius:18px!important;background:#f7f8fd!important;box-shadow:0 8px 24px rgba(24,37,78,.045)!important}
#dashboardCard .dashboard-side-menu>.account-menu-toggle{min-height:48px!important;padding:12px 13px!important;border:1px solid #e9eaf3!important;border-radius:12px!important;background:#fff!important;color:#273354!important;font-weight:750!important;box-shadow:0 2px 8px rgba(20,35,70,.035)!important}
#dashboardCard .dashboard-side-menu .account-menu-toggle>i:first-child{color:#7352d8!important}
#dashboardCard .dashboard-side-menu .account-menu-chevron{color:#8790a5!important}
#dashboardCard .dashboard-side-menu .account-menu-content{gap:6px!important;margin-top:9px!important}
#dashboardCard .dashboard-side-menu .profile-tab{min-height:43px!important;padding:10px 12px!important;border-radius:10px!important;color:#56617a!important;font-weight:650!important}
#dashboardCard .dashboard-side-menu .profile-tab.active{background:#eeefff!important;color:#4d3cbd!important;box-shadow:inset 0 0 0 1px #e2e0ff!important}
#dashboardCard .dashboard-side-menu .profile-tab.account-logout-nav{margin-top:8px!important;padding-top:13px!important;border-top:1px solid #e5e8f1!important}
#dashboardCard>.dashboard-main-content,#dashboardCard>#overviewPanel,#dashboardCard>.profile-panel{grid-column:1!important;grid-row:3!important;width:100%!important;min-width:0!important;max-width:none!important;box-sizing:border-box!important}
#dashboardCard #overviewPanel{min-width:0!important}
#dashboardCard #overviewPanel .steps-grid{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:13px!important;width:100%!important;margin:0 0 22px!important}
#dashboardCard #overviewPanel .steps-grid .info-card{min-width:0!important;width:auto!important;max-width:none!important;min-height:142px!important;padding:20px!important;overflow-wrap:anywhere!important;border:1px solid #e8ebf3!important;border-radius:18px!important;background:#fff!important;box-shadow:0 8px 24px rgba(23,35,70,.045)!important}
#dashboardCard #overviewPanel .steps-grid .info-card:first-child{background:linear-gradient(145deg,#f1f2ff 0%,#fafaff 100%)!important;border-color:#e4e5fb!important}
#dashboardCard #overviewPanel .steps-grid .info-card .section-kicker{font-size:.68rem!important;letter-spacing:.14em!important;color:#4772b3!important;font-weight:800!important}
#dashboardCard #overviewPanel .steps-grid .info-card h2{font-family:Manrope,sans-serif!important;letter-spacing:-.04em!important;color:#17213f!important}
#dashboardCard #overviewPanel .steps-grid .info-card p{color:#778196!important;font-size:.88rem!important;line-height:1.55!important}
#dashboardCard .dashboard-downloader-intro{margin:6px 0 14px!important}
#dashboardCard .dashboard-downloader-intro h2{font-family:Manrope,sans-serif!important;font-size:1.55rem!important;letter-spacing:-.04em!important;color:#17213f!important}
#dashboardCard .dashboard-downloader-intro>p{color:#6c778d!important}
#dashboardCard #video-tool{width:100%!important;max-width:none!important;padding:clamp(18px,2.5vw,28px)!important;border:1px solid #e8ebf3!important;border-radius:20px!important;background:#fff!important;box-shadow:0 10px 30px rgba(23,35,70,.045)!important}
#dashboardCard #video-tool .tool-heading{margin-bottom:22px!important}
#dashboardCard #video-tool .tool-heading h2{font-family:Manrope,sans-serif!important;letter-spacing:-.04em!important}
#dashboardCard>#profilePanel,#dashboardCard>#plansPanel{grid-column:1!important;grid-row:3!important;width:100%!important;min-width:0!important;max-width:none!important;box-sizing:border-box!important;justify-self:stretch!important}
#dashboardCard>.dashboard-side-menu{grid-column:2!important;grid-row:3!important;justify-self:stretch!important}
@media(max-width:1100px){#dashboardCard>#profilePanel,#dashboardCard>#plansPanel,#dashboardCard>.dashboard-side-menu{grid-column:1!important;grid-row:auto!important;width:100%!important;max-width:none!important;justify-self:stretch!important}#dashboardCard>.dashboard-side-menu{order:0!important}#dashboardCard>#profilePanel,#dashboardCard>#plansPanel{order:1!important}}
#dashboardCard .profile-panel{padding:clamp(20px,2.6vw,32px)!important;border:1px solid #e6eaf2!important;border-radius:20px!important;background:#fff!important;box-shadow:0 10px 30px rgba(20,34,82,.045)!important}
@media(max-width:1100px){#dashboardCard{grid-template-columns:minmax(0,1fr)!important;grid-template-rows:auto!important;width:calc(100% - 28px)!important;max-width:100%!important;margin:18px auto 38px!important;padding:16px!important;gap:13px!important}#dashboardCard>.dashboard-welcome,#dashboardCard>#emailVerifyNotice,#dashboardCard>.dashboard-side-menu,#dashboardCard>.dashboard-main-content,#dashboardCard>#overviewPanel,#dashboardCard>.profile-panel{grid-column:1!important;grid-row:auto!important;width:100%!important;min-width:0!important;max-width:none!important;position:relative!important;top:auto!important;box-sizing:border-box!important}#dashboardCard>.dashboard-side-menu{order:0!important;position:relative!important;top:auto!important;align-self:start!important}#dashboardCard>.dashboard-main-content,#dashboardCard>#overviewPanel,#dashboardCard>.profile-panel{order:1!important}#dashboardCard #overviewPanel .steps-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important}#dashboardCard .dashboard-side-menu{max-width:100%!important}#dashboardCard .dashboard-side-menu .account-menu-content{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:7px!important}#dashboardCard .dashboard-side-menu .profile-tab{justify-content:center!important;text-align:center!important}#dashboardCard .dashboard-side-menu .profile-tab.account-logout-nav{margin-top:0!important;padding-top:10px!important;border-top:0!important}}
@media(max-width:700px){#dashboardCard{width:calc(100% - 16px)!important;margin:12px auto 28px!important;padding:11px!important;gap:10px!important;border-radius:22px!important}#dashboardCard>.dashboard-welcome{min-height:0!important;padding:21px!important;align-items:flex-start!important;flex-direction:column!important;gap:14px!important;border-radius:18px!important}#dashboardCard>.dashboard-welcome p{font-size:.92rem!important}#dashboardCard .dashboard-live-pill{font-size:.76rem!important;padding:8px 11px!important}#dashboardCard #overviewPanel .steps-grid{grid-template-columns:minmax(0,1fr)!important;gap:10px!important;margin-bottom:18px!important}#dashboardCard #overviewPanel .steps-grid .info-card{min-height:0!important;padding:16px!important}#dashboardCard #video-tool{padding:16px!important;border-radius:17px!important}#dashboardCard .profile-panel{padding:16px!important}}
/* Active Dashboard stylesheet: final production navigation and route visibility override */
#dashboardCard{display:none!important;grid-template-columns:minmax(0,1fr)!important;grid-template-rows:auto!important;grid-auto-flow:row!important;align-items:stretch!important;gap:16px!important;width:min(1320px,calc(100% - 40px))!important;max-width:1320px!important;margin:28px auto 60px!important;padding:clamp(18px,3vw,32px)!important;box-sizing:border-box!important}
body.klypza-dashboard-route #dashboardCard{display:grid!important}
#dashboardCard>.dashboard-welcome,#dashboardCard>#emailVerifyNotice,#dashboardCard>.dashboard-side-menu,#dashboardCard>.dashboard-main-content,#dashboardCard>#overviewPanel,#dashboardCard>#profilePanel,#dashboardCard>#plansPanel,#dashboardCard>.profile-panel{grid-column:1/-1!important;grid-row:auto!important;justify-self:stretch!important;align-self:stretch!important;width:100%!important;max-width:none!important;min-width:0!important;position:relative!important;inset:auto!important;box-sizing:border-box!important}
#dashboardCard>.dashboard-side-menu{display:block!important;justify-self:stretch!important;align-self:stretch!important;width:100%!important;max-width:none!important;margin:0!important;padding:10px!important;position:relative!important;top:auto!important;left:auto!important;right:auto!important}
#dashboardCard>.dashboard-side-menu>.account-menu-toggle{display:flex!important;width:100%!important;min-height:50px!important}
#dashboardCard>.dashboard-side-menu .account-menu-content{position:static!important;inset:auto!important;width:100%!important;max-width:none!important;display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:9px!important;margin:9px 0 0!important;padding:8px!important;box-sizing:border-box!important}
#dashboardCard>.dashboard-side-menu .account-menu-content[hidden]{display:none!important}
#dashboardCard>.dashboard-side-menu .account-menu-content .profile-tab{width:100%!important;min-width:0!important;min-height:48px!important;display:flex!important;align-items:center!important;justify-content:center!important;text-align:center!important;white-space:normal!important;overflow-wrap:anywhere!important;margin:0!important}
#dashboardCard>.dashboard-side-menu .account-menu-content .profile-tab.account-logout-nav{margin:0!important;border-top:0!important}
#dashboardCard>#overviewPanel,#dashboardCard>#profilePanel,#dashboardCard>#plansPanel,#dashboardCard>.profile-panel{min-width:0!important}
@media(min-width:621px) and (max-width:900px){#dashboardCard{width:calc(100% - 32px)!important;grid-template-columns:minmax(0,1fr)!important;gap:15px!important}#dashboardCard>.dashboard-side-menu .account-menu-content{grid-template-columns:repeat(4,minmax(0,1fr))!important}}
@media(max-width:620px){body.klypza-dashboard-route #dashboardCard{display:block!important}#dashboardCard{width:calc(100% - 20px)!important;margin:18px auto 36px!important;padding:14px!important}#dashboardCard>.dashboard-welcome,#dashboardCard>#emailVerifyNotice,#dashboardCard>.dashboard-side-menu,#dashboardCard>#overviewPanel,#dashboardCard>#profilePanel,#dashboardCard>#plansPanel,#dashboardCard>.profile-panel{width:100%!important;max-width:none!important;margin-left:0!important;margin-right:0!important}#dashboardCard>.dashboard-side-menu{margin:0 0 16px!important}#dashboardCard>.dashboard-side-menu .account-menu-content{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:7px!important}}

/* Explicit final styling for the copyright reminder inside the dashboard downloader. */
#dashboardCard #video-tool > p.legal{display:block!important;width:100%!important;max-width:560px!important;margin:10px auto 0!important;padding:0 8px!important;text-align:center!important;font-size:.74rem!important;line-height:1.45!important;color:#7b8496!important;text-wrap:balance!important}
</style>
<script>
(function(){
  var PAGE_SIZE=6,activityExpanded=false,creditsExpanded=false;
  function dateLabel(value){
    if(!value)return 'Date unavailable';
    var raw=String(value).trim();
    var parsed=new Date(raw.includes('T')?raw:raw.replace(' ','T')+'Z');
    if(Number.isNaN(parsed.getTime()))return raw;
    return new Intl.DateTimeFormat(undefined,{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(parsed);
  }
  function addMoreButton(container,total,expanded,onToggle){
    if(total<=PAGE_SIZE)return;
    var button=document.createElement('button');button.type='button';button.className='history-more';
    button.textContent=expanded?'Show less':'View all ('+total+')';
    button.addEventListener('click',onToggle);container.appendChild(button);
  }
  async function refreshAccountHistory(){
    if(!/\/dashboard\/?$/.test(location.pathname))return;
    var activity=document.getElementById('activityList'),credits=document.getElementById('creditHistory');
    if(!activity||!credits)return;
    try{
      var response=await fetch('/api/account',{cache:'no-store',credentials:'same-origin',headers:{'Accept':'application/json'}});
      if(response.status===401){activity.textContent='Please log in to view download activity.';credits.textContent='Please log in to view credit history.';return;}
      var data=await response.json();
      if(!response.ok)throw new Error(data.message||('Account request failed (HTTP '+response.status+').'));
      activity.replaceChildren();
      var downloads=Array.isArray(data.downloads)?data.downloads:[];
      downloads.slice(0,activityExpanded?downloads.length:PAGE_SIZE).forEach(function(item){
        var row=document.createElement('div');row.className='history-entry';
        var title=document.createElement('strong');title.textContent=item.title||((item.platform||'Video')+' download');
        var meta=document.createElement('p'),used=Number(item.credits_used||0);
        meta.textContent=(item.platform||'Unknown platform')+' · '+used+' '+(Math.abs(used)===1?'credit':'credits')+' · '+dateLabel(item.created_at)+(item.isPreviousDay?' · Last retained activity':'');
        row.append(title,meta);activity.appendChild(row);
      });
      if(!downloads.length)activity.textContent='No downloads yet.';
      addMoreButton(activity,downloads.length,activityExpanded,function(){activityExpanded=!activityExpanded;refreshAccountHistory();});
      credits.replaceChildren();
      var transactions=Array.isArray(data.transactions)?data.transactions:[];
      transactions.slice(0,creditsExpanded?transactions.length:PAGE_SIZE).forEach(function(item){
        var row=document.createElement('div');row.className='credit-entry';
        var info=document.createElement('div'),desc=document.createElement('span');desc.textContent=String(item.reason||'Credit transaction').replace(/_/g,' ');
        var stamp=document.createElement('small');stamp.textContent=dateLabel(item.created_at)+(item.isPreviousDay?' · Last retained record':'');stamp.style.cssText='display:block;margin-top:4px;color:#8790a1;font-size:12px';info.append(desc,stamp);
        var amount=document.createElement('strong'),value=Number(item.amount||0),unit=Math.abs(value)===1?'credit':'credits';
        amount.textContent=(value>0?'+':'')+value+' '+unit;
        if(value>0)amount.className='credit-positive';
        row.append(info,amount);credits.appendChild(row);
      });
      if(!transactions.length)credits.textContent='No credit transactions yet.';
      addMoreButton(credits,transactions.length,creditsExpanded,function(){creditsExpanded=!creditsExpanded;refreshAccountHistory();});
    }catch(error){
      activity.textContent='Unable to load activity: '+(error&&error.message?error.message:'Please refresh and try again.');
      credits.textContent='Unable to load credit history.';console.error('KLYPZA_DASHBOARD_HISTORY',error);
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refreshAccountHistory,{once:true});else refreshAccountHistory();
  window.addEventListener('klypza:download-complete',refreshAccountHistory);
})();
</script>
<script>
(function(){
 if(window.__klypzaAuthSubmitFallback)return;
 window.__klypzaAuthSubmitFallback=true;
 var path=window.location.pathname;
 if(path!=='/login'&&path!=='/register')return;
 var isRegister=path==='/register';
 var byId=function(id){return document.getElementById(id);};
 var form=byId('authForm'),name=byId('authName'),nameField=byId('nameField'),email=byId('authEmail'),password=byId('authPassword'),button=byId('authSubmit'),message=byId('authMessage');
 if(!form||!name||!nameField||!email||!password||!button||!message)return;
 var title=byId('authTitle'),intro=byId('authIntro'),switcher=byId('authSwitch');
 if(title)title.textContent=isRegister?'Create your account':'Welcome back';
 if(intro)intro.textContent=isRegister?'Create an account to get 10 free downloads per day and manage your activity.':'Log in to continue to your Klypza dashboard.';
 nameField.style.display=isRegister?'block':'none';name.required=isRegister;name.minLength=isRegister?2:0;
 password.autocomplete=isRegister?'new-password':'current-password';password.minLength=isRegister?10:1;var confirmField=byId('authConfirmField'),confirmPassword=byId('authConfirmPassword');if(confirmField)confirmField.hidden=!isRegister;if(confirmPassword){confirmPassword.required=isRegister;confirmPassword.value='';}
 button.textContent=isRegister?'Create account':'Log in';button.disabled=false;
 if(switcher)switcher.innerHTML=isRegister?'Already have an account? <a href="/login">Log in</a>':'New to Klypza? <a href="/register">Create an account</a> · <a href="#" id="forgotPasswordLink">Forgot password?</a>';
 var toggle=byId('togglePassword');
 if(toggle)toggle.onclick=function(){var visible=password.type==='password';password.type=visible?'text':'password';toggle.textContent=visible?'Hide':'Show';toggle.setAttribute('aria-label',visible?'Hide password':'Show password');};
 if(!isRegister&&new URLSearchParams(window.location.search).get('reset')==='success')message.textContent='Your password has been updated. Please log in with your new password.';
 var forgotLink=byId('forgotPasswordLink'),forgotPanel=byId('forgotPanel');
 if(forgotLink&&forgotPanel)forgotLink.onclick=function(e){e.preventDefault();forgotPanel.hidden=!forgotPanel.hidden;var fi=byId('forgotEmail');if(fi){fi.value=email.value;if(!forgotPanel.hidden)fi.focus();}};
 form.onsubmit=async function(ev){
  ev.preventDefault();if(button.disabled)return;
  var payload={email:email.value.trim(),password:password.value};
  if(isRegister){payload.name=name.value.trim();if(payload.name.length<2){message.textContent='Please enter your name (at least 2 characters).';name.focus();return;}if(!confirmPassword||payload.password!==confirmPassword.value){message.textContent='The passwords do not match.';confirmPassword&&confirmPassword.focus();return;}}
  if(!payload.email||!payload.password){message.textContent='Enter your email and password.';return;}
  button.disabled=true;button.textContent=isRegister?'Creating account…':'Signing in…';message.textContent='Please wait…';
  try{
   var response=await fetch('/api/auth/'+(isRegister?'register':'login'),{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json','Accept':'application/json'},body:JSON.stringify(payload)});
   var data=await response.json().catch(function(){return {};});
   if(!response.ok)throw new Error(data.message||'Unable to sign in. Please try again.');
   if(!data.ok)throw new Error(data.message||'The server did not confirm sign-in.');
   message.textContent='Signed in successfully. Opening your dashboard…';window.location.assign('/dashboard');
  }catch(error){message.textContent=error&&error.message?error.message:'Connection error. Please try again.';button.disabled=false;button.textContent=isRegister?'Create account':'Log in';}
 };
})();
</script>
</body>
</html>`;
