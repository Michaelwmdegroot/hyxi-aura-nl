import test from 'node:test';
import assert from 'node:assert/strict';
import { probeProduction } from '../scripts/probe-production.mjs';
import { IVO_CANDIDATES } from '../src/ivo-assortment-review.mjs';
import { euro } from '../src/assortment-prices.mjs';

const good = {
  '/index.html': [308, ''],
  '/': [200, '<link rel="icon" type="image/png" sizes="48x48" href="/favicon.png"><link rel="manifest" href="/site.webmanifest"><img class="tbt-wordmark" src="/assets/thuisbatterijteam-logo.svg" width="804" height="106" alt="Thuisbatterij Team"><link rel="canonical" href="https://hyxi-aura.nl/"><title>HYXI AURA thuisbatterij</title><header class="presenter-brand"><nav id="launch-mobile-nav"><a href="#voordelen">Voordelen</a><a href="#team">Thuisbatterij Team</a></nav><span class="presenter-subline"><span class="presenter-verb">presenteert</span><span class="presenter-product">HYXI AURA</span></span></header><script defer src="/vendor/gsap.min.js"></script><div data-product-gallery><div id="hero-product-stage" data-aura-zone-viewer><div id="hero-product-pivot"></div></div><span id="aura-viewer-help">Kijkhoeken</span><div id="backup-usp">Automatische ATS-omschakeling</div><h3>Back-up is ingebouwd.</h3><a href="/kennis/noodstroom/">Techniek</a><a href="/kennis/salderingsregeling-2027/">SEO gids</a><a href="/kennis/btw-subsidie/">SEO gids</a><a href="/kennis/dynamisch-energiecontract/">SEO gids</a><a href="/kennis/uitbreiden/">SEO gids</a><a href="/kennis/buiten-plaatsen/">SEO gids</a><a href="/vergelijken/">Informatiegids</a><a href="/hyxi-power/">Informatiegids</a><a href="/kennis/hoeveel-kwh-nodig/">Informatiegids</a><a href="/kennis/app-monitoring/">Informatiegids</a><section id="ervaringen"><p>Jan Molema van der veen</p><p>Lydia Wagenborg</p><p></p><p>niet specifiek een beoordeling van het HYXI AURA-product</p><a href="https://www.trustpilot.com/review/thuisbatterijteam.nl">Trustpilot</a></section><footer class="footer-presenter">Thuisbatterij Team</footer></div>'],
  '/favicon.png': [200, 'PNG binary payload fixture - this is a public static icon, never user data, 48x48 pixels'],
  '/apple-touch-icon.png': [200, 'PNG binary payload fixture - this is a public static icon, never user data, 192x192 pixels'],
  '/icons/brand-192.png': [200, 'PNG binary payload fixture - this is a public static icon, never user data, 192x192 pixels'],
  '/assets/thuisbatterijteam-logo.svg': [200, '<svg><path fill="#000000"/><path fill="#5A5A5A"/><path fill="#00EC54"/></svg>'],
  '/icons/brand-512.png': [200, 'PNG binary payload fixture - this is a public static icon, never user data, 512x512 pixels'],
  '/site.webmanifest': [200, JSON.stringify({ name: 'HYXI AURA — Thuisbatterij Team', icons: [{sizes:'192x192'}, {sizes:'512x512'}] })],
  '/api/health': [200, JSON.stringify({ok:true,leadEnabled:true})],
  '/api/config': [200, JSON.stringify({leadEnabled:true,csrfToken:'DO-NOT-LOG'})],
  '/privacy/': [200, 'Privacyverklaring · versie 7 december 2026; straatnaam en het huisnummer van de beoogde installatie; versleuteld op in een beveiligde database; Odoo CRM'],
  '/bronnen/': [200, '<link rel="canonical" href="https://hyxi-aura.nl/bronnen/"><p>Bronnen gecontroleerd op 16 november 2026</p><a class="secondary-presenter" href="/">Thuisbatterij Team</a><p>De HTA2-datasheet vermeldt onterecht HSA2 en 160000 W</p><a href="/kennis/1-fase-of-3-fasen/">Faseuitleg</a>'],
  '/offerte/': [200, '<link rel="canonical" href="https://hyxi-aura.nl/offerte/"><form id="quoteForm"></form>'],
  '/kennis/bat-q7-vs-bat-q9/': [301, ''],
  '/kennis/noodstroom/': [200, '<link rel="canonical" href="https://hyxi-aura.nl/kennis/noodstroom/"><title>HYXI AURA bij stroomuitval</title><a href="/offerte/">'],
  '/kennis/installatiecheck/': [200, '<link rel="canonical" href="https://hyxi-aura.nl/kennis/installatiecheck/"><title>HYXI AURA installatiecheck</title><form id="installation-check-form" action="/offerte/" method="get">'],
  '/modellen/': [200, '<link rel="canonical" href="https://hyxi-aura.nl/modellen/"><title>HYXI AURA modellen</title><p>HSA2 BAT-Q9</p><a href="/datasheet/">PDF</a><a href="/offerte/">Offerte</a>'],
  '/datasheet/': [200, '<link rel="canonical" href="https://hyxi-aura.nl/datasheet/"><title>HYXI AURA datasheet</title><p>Preliminary HTA2 HSA2 160000 W</p><a href="/downloads/hyxi-aura-1-fase-datasheet.pdf">HSA2 PDF</a><a href="/downloads/hyxi-aura-3-fasen-datasheet.pdf">HTA2 PDF</a>'],
  '/kennis/prijs-en-installatie/': [200, '<link rel="canonical" href="https://hyxi-aura.nl/kennis/prijs-en-installatie/"><title>HYXI AURA prijs</title><p>geen onbevestigde vanafprijs</p><a href="/offerte/">Offerte</a>'],
  '/kennis/bestaande-zonnepanelen/': [200, '<link rel="canonical" href="https://hyxi-aura.nl/kennis/bestaande-zonnepanelen/"><title>HYXI AURA bij bestaande zonnepanelen</title><p>micro-omvormers</p><a href="/offerte/">Offerte</a>'],
  '/kennis/salderingsregeling-2027/': [200, '<link rel="canonical" href="https://hyxi-aura.nl/kennis/salderingsregeling-2027/"><title>HYXI AURA na salderen in 2027</title><h1>Salderen stopt in 2027.</h1><p>1 januari 2027</p><a href="/kennis/bestaande-zonnepanelen/">Further</a><a href="/offerte/">Offerte</a>'],
  '/kennis/btw-subsidie/': [200, '<link rel="canonical" href="https://hyxi-aura.nl/kennis/btw-subsidie/"><title>HYXI AURA btw terugvragen</title><p>Belastingdienst</p><a href="/kennis/prijs-en-installatie/">Further</a><a href="/offerte/">Offerte</a>'],
  '/kennis/dynamisch-energiecontract/': [200, '<link rel="canonical" href="https://hyxi-aura.nl/kennis/dynamisch-energiecontract/"><title>HYXI AURA met dynamisch energiecontract</title><p>EMS</p><a href="/kennis/noodstroom/">Further</a><a href="/offerte/">Offerte</a>'],
  '/kennis/uitbreiden/': [200, '<link rel="canonical" href="https://hyxi-aura.nl/kennis/uitbreiden/"><title>HYXI AURA uitbreiden</title><p>BAT-Q9</p><a href="/kennis/garantie/">Further</a><a href="/offerte/">Offerte</a>'],
  '/vergelijken/': [200, "<link rel=\"canonical\" href=\"https://hyxi-aura.nl/vergelijken/\"><title>Thuisbatterijen vergelijken</title><p>SigenStor</p><a href=\"/offerte/\">Offerte</a><a href=\"/vergelijken/hyxi-aura-vs-sigenergy/\">Vergelijk</a><a href=\"/vergelijken/hyxi-aura-vs-alphaess/\">Vergelijk</a><a href=\"/vergelijken/hyxi-aura-vs-tesla-powerwall/\">Vergelijk</a><a href=\"/vergelijken/hyxi-aura-vs-enphase/\">Vergelijk</a><a href=\"/vergelijken/hyxi-aura-vs-huawei/\">Vergelijk</a><a href=\"/vergelijken/hyxi-aura-vs-byd/\">Vergelijk</a><a href=\"/vergelijken/hyxi-aura-vs-solaredge/\">Vergelijk</a><a href=\"/vergelijken/hyxi-aura-vs-ecoflow/\">Vergelijk</a><a href=\"/vergelijken/hyxi-aura-vs-sessy/\">Vergelijk</a>"],
  '/hyxi-power/': [200, "<link rel=\"canonical\" href=\"https://hyxi-aura.nl/hyxi-power/\"><title>HYXI POWER</title><p>HYXI Halo</p><a href=\"/offerte/\">Offerte</a>"],
  '/kennis/hoeveel-kwh-nodig/': [200, "<link rel=\"canonical\" href=\"https://hyxi-aura.nl/kennis/hoeveel-kwh-nodig/\"><title>Hoeveel kWh HYXI AURA</title><p>8,6 kWh</p><a href=\"/offerte/\">Offerte</a>"],
  '/kennis/app-monitoring/': [200, "<link rel=\"canonical\" href=\"https://hyxi-aura.nl/kennis/app-monitoring/\"><title>HYXI AURA app</title><p>HYXI Cloud</p><a href=\"/offerte/\">Offerte</a>"],
  '/vergelijken/hyxi-aura-vs-sigenergy/': [200, "<link rel=\"canonical\" href=\"https://hyxi-aura.nl/vergelijken/hyxi-aura-vs-sigenergy/\"><title>HYXI AURA vs</title><p>HYXI AURA</p><a href=\"/offerte/\">Offerte</a>"],
  '/vergelijken/hyxi-aura-vs-alphaess/': [200, "<link rel=\"canonical\" href=\"https://hyxi-aura.nl/vergelijken/hyxi-aura-vs-alphaess/\"><title>HYXI AURA vs</title><p>HYXI AURA</p><a href=\"/offerte/\">Offerte</a>"],
  '/vergelijken/hyxi-aura-vs-tesla-powerwall/': [200, "<link rel=\"canonical\" href=\"https://hyxi-aura.nl/vergelijken/hyxi-aura-vs-tesla-powerwall/\"><title>HYXI AURA vs</title><p>HYXI AURA</p><a href=\"/offerte/\">Offerte</a>"],
  '/vergelijken/hyxi-aura-vs-enphase/': [200, "<link rel=\"canonical\" href=\"https://hyxi-aura.nl/vergelijken/hyxi-aura-vs-enphase/\"><title>HYXI AURA vs</title><p>HYXI AURA</p><a href=\"/offerte/\">Offerte</a>"],
  '/vergelijken/hyxi-aura-vs-huawei/': [200, "<link rel=\"canonical\" href=\"https://hyxi-aura.nl/vergelijken/hyxi-aura-vs-huawei/\"><title>HYXI AURA vs</title><p>HYXI AURA</p><a href=\"/offerte/\">Offerte</a>"],
  '/vergelijken/hyxi-aura-vs-byd/': [200, "<link rel=\"canonical\" href=\"https://hyxi-aura.nl/vergelijken/hyxi-aura-vs-byd/\"><title>HYXI AURA vs</title><p>HYXI AURA</p><a href=\"/offerte/\">Offerte</a>"],
  '/vergelijken/hyxi-aura-vs-solaredge/': [200, "<link rel=\"canonical\" href=\"https://hyxi-aura.nl/vergelijken/hyxi-aura-vs-solaredge/\"><title>HYXI AURA vs</title><p>HYXI AURA</p><a href=\"/offerte/\">Offerte</a>"],
  '/vergelijken/hyxi-aura-vs-ecoflow/': [200, "<link rel=\"canonical\" href=\"https://hyxi-aura.nl/vergelijken/hyxi-aura-vs-ecoflow/\"><title>HYXI AURA vs</title><p>HYXI AURA</p><a href=\"/offerte/\">Offerte</a>"],
  '/vergelijken/hyxi-aura-vs-sessy/': [200, "<link rel=\"canonical\" href=\"https://hyxi-aura.nl/vergelijken/hyxi-aura-vs-sessy/\"><title>HYXI AURA vs</title><p>HYXI AURA</p><a href=\"/offerte/\">Offerte</a>"],
  '/kennis/buiten-plaatsen/': [200, '<link rel="canonical" href="https://hyxi-aura.nl/kennis/buiten-plaatsen/"><title>HYXI AURA buiten plaatsen</title><p>IP66</p><a href="/kennis/garantie/">Further</a><a href="/offerte/">Offerte</a>'],
  '/kennis/garantie/': [200, '<link rel="canonical" href="https://hyxi-aura.nl/kennis/garantie/"><title>HYXI AURA garantie</title><p>BAT-Q7 BAT-Q9 50,7 MWh</p><a href="/downloads/hyxi-eu-garantievoorwaarden.pdf">Garantie PDF</a>'],
  '/kennis/1-fase-of-3-fasen/': [200, '<link rel="canonical" href="https://hyxi-aura.nl/kennis/1-fase-of-3-fasen/"><title>HYXI AURA 1 fase of 3 fasen</title><a href="/offerte/">'],
  '/sitemap.xml': [200, '<?xml-stylesheet type="text/css" href="/sitemap.css"?>' + "<loc>https://hyxi-aura.nl/</loc><loc>https://hyxi-aura.nl/modellen/</loc><loc>https://hyxi-aura.nl/datasheet/</loc><loc>https://hyxi-aura.nl/kennis/prijs-en-installatie/</loc><loc>https://hyxi-aura.nl/kennis/bestaande-zonnepanelen/</loc><loc>https://hyxi-aura.nl/kennis/garantie/</loc><loc>https://hyxi-aura.nl/bronnen/</loc><loc>https://hyxi-aura.nl/offerte/</loc><loc>https://hyxi-aura.nl/kennis/noodstroom/</loc><loc>https://hyxi-aura.nl/kennis/installatiecheck/</loc><loc>https://hyxi-aura.nl/kennis/1-fase-of-3-fasen/</loc><loc>https://hyxi-aura.nl/privacy/</loc><loc>https://hyxi-aura.nl/kennis/salderingsregeling-2027/</loc><loc>https://hyxi-aura.nl/kennis/btw-subsidie/</loc><loc>https://hyxi-aura.nl/kennis/dynamisch-energiecontract/</loc><loc>https://hyxi-aura.nl/kennis/uitbreiden/</loc><loc>https://hyxi-aura.nl/kennis/buiten-plaatsen/</loc><loc>https://hyxi-aura.nl/vergelijken/</loc><loc>https://hyxi-aura.nl/hyxi-power/</loc><loc>https://hyxi-aura.nl/kennis/hoeveel-kwh-nodig/</loc><loc>https://hyxi-aura.nl/kennis/app-monitoring/</loc><loc>https://hyxi-aura.nl/vergelijken/hyxi-aura-vs-sigenergy/</loc><loc>https://hyxi-aura.nl/vergelijken/hyxi-aura-vs-alphaess/</loc><loc>https://hyxi-aura.nl/vergelijken/hyxi-aura-vs-tesla-powerwall/</loc><loc>https://hyxi-aura.nl/vergelijken/hyxi-aura-vs-enphase/</loc><loc>https://hyxi-aura.nl/vergelijken/hyxi-aura-vs-huawei/</loc><loc>https://hyxi-aura.nl/vergelijken/hyxi-aura-vs-byd/</loc><loc>https://hyxi-aura.nl/vergelijken/hyxi-aura-vs-solaredge/</loc><loc>https://hyxi-aura.nl/vergelijken/hyxi-aura-vs-ecoflow/</loc><loc>https://hyxi-aura.nl/vergelijken/hyxi-aura-vs-sessy/</loc>"],
  '/sitemap.css': [200, '@namespace "http://www.sitemaps.org/schemas/sitemap/0.9"; urlset::before {content:"XML-sitemap"} loc {display:block}'],
  '/robots.txt': [200, 'Sitemap: https://hyxi-aura.nl/sitemap.xml'],
  '/api/beheer/leads': [401, '{}'],
};
// Release #71: the passing fixture must include the actual public twelve-SKU
// discovery surface. Requests remain read-only and use entirely synthetic HTML.
good['/kennis/prijs-en-installatie/'][1] += ' 48 BAT-Q9-configuraties De 48 pakketprijzen zijn gepubliceerd';
good['/kennis/hoeveel-kwh-nodig/'][1] += ' 48 aangeboden BAT-Q9-configuraties';
good['/vergelijken/'][1] += ' 48 HYXI AURA-configuraties';
good['/'][1] += IVO_CANDIDATES.map(p =>
  '<button class="package-option" data-phase="'+p.phase+'" data-count="'+p.count+
  '" data-sku="'+p.sku+'">'+p.inverterModelReference+' '+euro(p.incVatCents)+
  ' Technische controle vereist</button>').join('')+' standaardinstallatie';
good['/modellen/'][1] += '<section id="ivo-fourteen-comparison">'+
  IVO_CANDIDATES.map(p => '<tr data-sku="'+p.sku+'"><td>'+p.inverterModelReference+
    '</td><td>'+euro(p.incVatCents)+'</td></tr>').join('')+
  ' standaardinstallatie Technische controle vereist</section>';
good['/offerte/'][1] += '<select><option value="6">54 kWh</option></select>'+
  ' standaardinstallatie Technische geschiktheid wordt vooraf beoordeeld';

const orderedContactFields = ["fullName","city","streetAddress","postcode","phone","email"].map(id=>'<input id="'+id+'" name="'+id+'">').join('');
good['/'][1] += orderedContactFields;
good['/offerte/'][1] += orderedContactFields;

const mock = (data) => async url => {
  const path = new URL(url).pathname;
  const [status,body] = data[path] ?? [404,''];
  return {status,text:async()=>body,headers:{get:name=>name.toLowerCase()==='location' ? (path==='/index.html' ? 'https://hyxi-aura.nl/' : path==='/kennis/bat-q7-vs-bat-q9/' ? '/modellen/' : null) : null}};
};

test('productieprobe leest uitsluitend publieke metadata en rapporteert alle P0-beveiligingschecks',async()=>{
  const result=await probeProduction(mock(good));
  assert.deepEqual(Object.entries(result.checks).filter(([,ok])=>!ok).map(([key])=>key),[], 'all 47 public readiness gates need a passing fixture');
  assert.equal(result.ok,true);
  assert.equal(Object.keys(result.checks).length,47);
  assert.doesNotMatch(JSON.stringify(result),/DO-NOT-LOG/);
});

test('productieprobe faalt gesloten leadintake zonder details van cookies te tonen',async()=>{
  const result=await probeProduction(mock({
    ...good,
    '/api/health':[200,JSON.stringify({ok:true,leadEnabled:false})],
  }));
  assert.equal(result.ok,false);
  assert.equal(result.checks.healthReachable,true);
  assert.equal(result.checks.publicIntakeEnabled,false);
});

test('productieprobe detecteert ontbrekende publieke offertepagina',async()=>{
  const result=await probeProduction(mock({...good,'/offerte/':[404,'']}));
  assert.equal(result.checks.quotePageReady,false);
  assert.equal(result.ok,false);
});

test('public readiness detects missing or mismatched live knowledge content', async () => {
  const missing = await probeProduction(mock({...good,'/kennis/noodstroom/':[404,'']}));
  assert.equal(missing.checks.backupGuideDeployed,false);
  assert.equal(missing.ok,false);
  const wrong = await probeProduction(mock({...good,'/kennis/bat-q7-vs-bat-q9/':[200,good['/offerte/'][1]]}));
  assert.equal(wrong.checks.retiredQ7GuideRedirects,false);
  assert.equal(wrong.ok,false);
});
test('public readiness checks that both distinct guide URLs occur in live sitemap', async () => {
  const old = await probeProduction(mock({...good,'/sitemap.xml':[200,'<loc>https://hyxi-aura.nl/offerte/</loc>']}));
  assert.equal(old.checks.sitemapPresent,false);
  assert.equal(old.ok,false);
});

test('public installation check must be deployed, canonical and in sitemap',async()=>{
  const unavailable=await probeProduction(mock({...good,'/kennis/installatiecheck/':[404,'']}));
  assert.equal(unavailable.checks.installationCheckDeployed,false);
  assert.equal(unavailable.ok,false);
  const oldSitemap=await probeProduction(mock({...good,'/sitemap.xml':[200,'<loc>https://hyxi-aura.nl/offerte/</loc><loc>https://hyxi-aura.nl/kennis/noodstroom/</loc>']}));
  assert.equal(oldSitemap.checks.sitemapPresent,false);
});

test('public production readiness verifies the TBT-first hero actually deployed without requesting private data', async () => {
  const ok = await probeProduction(mock(good));
  assert.equal(ok.checks.heroTbtShowroomDeployed,true);
  const oldHero=await probeProduction(mock({...good,'/':[200,'<title>HYXI AURA thuisbatterij</title><h1>HYXI AURA</h1>']}));
  assert.equal(oldHero.checks.heroTbtShowroomDeployed,false);
  assert.equal(oldHero.ok,false);
  const missing=await probeProduction(mock({...good,'/':[404,'']}));
  assert.equal(missing.checks.heroTbtShowroomDeployed,false);
  assert.equal(missing.ok,false);
});

test('production readiness rejects V3 when locally hosted GSAP V4 markup is not deployed',async()=>{
  const previous=good['/'][1].replace('presenter-subline','old-three-line-brand').replace('id="hero-product-pivot"','id="old-photos"').replace('src="/vendor/gsap.min.js"','src="/legacy/gallery.js"');
  const stale=await probeProduction(mock({...good,'/':[200,previous]}));
  assert.equal(stale.checks.heroTbtShowroomDeployed,false);
  assert.equal(stale.ok,false);
});

test('V5 public readiness rejects the old left floating angle selector and missing product zone',async()=>{
  const previous=good['/'][1].replace('data-aura-zone-viewer','data-old-gallery').replace('<span id="aura-viewer-help">Kijkhoeken</span>','<div class="hero-view-switcher">Voorzijde / Schuin / Andere hoek</div>');
  const stale=await probeProduction(mock({...good,'/':[200,previous]}));
  assert.equal(stale.checks.heroTbtShowroomDeployed,false);
  assert.equal(stale.ok,false);
});

test('read-only public probe detects editorial regression, old corporate footer and missing ATS',async()=>{
  const v5=good['/'][1].replace('footer-presenter','old-hyxi-footer').replace('id="backup-usp"','id="old-card"');
  const result=await probeProduction(mock({...good,'/':[200,v5]}));
  assert.equal(result.checks.editorialBrandAndBackupDeployed,false);
  assert.equal(result.ok,false);
  assert.equal(result.checks.heroTbtShowroomDeployed,true);
  const generic=good['/'][1].replace('id="backup-usp"','id="backup-usp" class="hero-eyebrow"');
  const oldEyebrow=await probeProduction(mock({...good,'/':[200,generic]}));
  assert.equal(oldEyebrow.checks.editorialBrandAndBackupDeployed,false);
});

test('the source-backed one-/three-phase guide is live and in the sitemap',async()=>{
  const missing=await probeProduction(mock({...good,'/kennis/1-fase-of-3-fasen/':[404,'']}));
  assert.equal(missing.checks.phaseComparisonDeployed,false);
  assert.equal(missing.ok,false);
  const oldMap=await probeProduction(mock({...good,'/sitemap.xml':[200,good['/sitemap.xml'][1].replace('<loc>https://hyxi-aura.nl/kennis/1-fase-of-3-fasen/</loc>','')]}));
  assert.equal(oldMap.checks.sitemapPresent,false);
  assert.equal(oldMap.ok,false);
});
test('public privacy page must name the actual Odoo CRM email-import processor',async()=>{
  const stale=await probeProduction(mock({...good,'/privacy/':[200,'Privacyverklaring · versie 26 november 2026; versleuteld op in een beveiligde database']}));
  assert.equal(stale.checks.privacyDeployed,false);
});

test('manufacturer source page is public, canonical and transparent about Preliminary HTA2 errors',async()=>{
  const missing=await probeProduction(mock({...good,'/bronnen/':[404,'']}));
  assert.equal(missing.checks.sourceDocumentationDeployed,false);
  assert.equal(missing.ok,false);
  const old=await probeProduction(mock({...good,'/bronnen/':[200,good['/bronnen/'][1].replace('160000 W','fabrikantspecificatie')]}));
  assert.equal(old.checks.sourceDocumentationDeployed,false);
  assert.equal(old.ok,false);
  const wrongBrand=await probeProduction(mock({...good,'/bronnen/':[200,good['/bronnen/'][1].replace('secondary-presenter','legacy-hyxi')] }));
  assert.equal(wrongBrand.checks.sourceDocumentationDeployed,false);
});

test('public readiness detects incomplete or stale HYXI AURA favicon/PWA installation',async()=>{
  const missing = await probeProduction(mock({...good,'/favicon.png':[404,'']}));
  assert.equal(missing.checks.brandAssetsDeployed,false);
  assert.equal(missing.ok,false);
  const partial = await probeProduction(mock({...good,'/site.webmanifest':[200,'{"name":"Old orange A"}']}));
  assert.equal(partial.checks.brandAssetsDeployed,false);
  assert.equal(partial.ok,false);
  const oldHome = await probeProduction(mock({...good,'/':[200,good['/'][1].replace('href="/favicon.png"','href="/favicon.svg"')]}));
  const noWordmark=await probeProduction(mock({...good,'/':[200,good['/'][1].replace('src="/assets/thuisbatterijteam-logo.svg"','src="/icons/old.svg')]}));
  assert.equal(noWordmark.checks.brandAssetsDeployed,false);
  assert.equal(noWordmark.ok,false);
  assert.equal(oldHome.checks.brandAssetsDeployed,false);
  assert.equal(oldHome.ok,false);
});

test('five topic-cluster pages must be live, canonical, source-aware and covered by the sitemap',async()=>{
  const checks=[
    ['/modellen/','modelsGuideDeployed'],
    ['/datasheet/','datasheetGuideDeployed'],
    ['/kennis/prijs-en-installatie/','priceGuideDeployed'],
    ['/kennis/bestaande-zonnepanelen/','solarGuideDeployed'],
    ['/kennis/garantie/','warrantyGuideDeployed']
  ];
  for(const [url,key] of checks){
    const noPage=await probeProduction(mock({...good,[url]:[404,'']}));
    assert.equal(noPage.checks[key],false,key+' must fail on absent page');
    assert.equal(noPage.ok,false,key+' prevents false release acceptance');
    const map=good['/sitemap.xml'][1].replace('<loc>https://hyxi-aura.nl'+url+'</loc>','');
    const noSitemap=await probeProduction(mock({...good,'/sitemap.xml':[200,map]}));
    assert.equal(noSitemap.checks.sitemapPresent,false,'Missing '+url+' in sitemap');
  }
  const stale=await probeProduction(mock({...good,
    '/kennis/garantie/':[200,good['/kennis/garantie/'][1].replace('50,7 MWh','onbeperkte cycli')]
  }));
  assert.equal(stale.checks.warrantyGuideDeployed,false);
  const typo=await probeProduction(mock({...good,
    '/datasheet/':[200,good['/datasheet/'][1].replace('160000 W','corrected 16000W')]
  }));
  assert.equal(typo.checks.datasheetGuideDeployed,false);
});

test('canonical HTML alias must permanently redirect to the preferred home URL',async()=>{
  const aliasNotFound=await probeProduction(mock({...good,'/index.html':[404,'']}));
  assert.equal(aliasNotFound.checks.canonicalHtmlAliasRedirected,false);
  assert.equal(aliasNotFound.ok,false);
  const duplicate=await probeProduction(mock({...good,'/index.html':[200,'<title>Duplicate homepage</title>']}));
  assert.equal(duplicate.checks.canonicalHtmlAliasRedirected,false);
  assert.equal(duplicate.ok,false);
});

test('styled sitemap deployment gate rejects missing XML PI and missing browser CSS', async()=>{
  const missingCss=await probeProduction(mock({...good,'/sitemap.css':[404,'']}));
  assert.equal(missingCss.checks.styledSitemapDeployed,false);
  assert.equal(missingCss.ok,false);
  const noStylePI=await probeProduction(mock({...good,
    '/sitemap.xml':[200,good['/sitemap.xml'][1].replace('<?xml-stylesheet type="text/css" href="/sitemap.css"?>','')]
  }));
  assert.equal(noStylePI.checks.styledSitemapDeployed,false);
  assert.equal(noStylePI.ok,false);
  const wrongNamespace=await probeProduction(mock({...good,
    '/sitemap.css':[200,'@namespace "https://wrong.example"; urlset::before { } loc { }']
  }));
  assert.equal(wrongNamespace.checks.styledSitemapDeployed,false);
});

test('five longtail guides are required in the actual live release',async()=>{
  const targets=[
    ['/kennis/salderingsregeling-2027/','salderen2027GuideDeployed'],
    ['/kennis/btw-subsidie/','btwSubsidyGuideDeployed'],
    ['/kennis/dynamisch-energiecontract/','dynamicContractGuideDeployed'],
    ['/kennis/uitbreiden/','batteryExpansionGuideDeployed'],
    ['/kennis/buiten-plaatsen/','outdoorPlacementGuideDeployed']
  ];
  for(const [route,key] of targets){
    const notDeployed=await probeProduction(mock({...good,[route]:[404,'']}));
    assert.equal(notDeployed.checks[key],false,key+' absent');
    assert.equal(notDeployed.ok,false,key+' must block release');
    const noIndex=await probeProduction(mock({...good,
      '/sitemap.xml':[200,good['/sitemap.xml'][1].replace('<loc>https://hyxi-aura.nl'+route+'</loc>','')]
    }));
    assert.equal(noIndex.checks.sitemapPresent,false,route+' sitemap missing');
  }
});

test('comprehensive HYXI/market comparison release requires every new public page',async()=>{
  const paths=["/vergelijken/","/hyxi-power/","/kennis/hoeveel-kwh-nodig/","/kennis/app-monitoring/","/vergelijken/hyxi-aura-vs-sigenergy/","/vergelijken/hyxi-aura-vs-alphaess/","/vergelijken/hyxi-aura-vs-tesla-powerwall/","/vergelijken/hyxi-aura-vs-enphase/","/vergelijken/hyxi-aura-vs-huawei/","/vergelijken/hyxi-aura-vs-byd/","/vergelijken/hyxi-aura-vs-solaredge/","/vergelijken/hyxi-aura-vs-ecoflow/","/vergelijken/hyxi-aura-vs-sessy/"];
  const names=["marketHubDeployed","hyxiPowerGuideDeployed","capacitySizingGuideDeployed","hyxiAppGuideDeployed","compare1GuideDeployed","compare2GuideDeployed","compare3GuideDeployed","compare4GuideDeployed","compare5GuideDeployed","compare6GuideDeployed","compare7GuideDeployed","compare8GuideDeployed","compare9GuideDeployed"];
  for(let i=0;i<paths.length;i++){
    const route=paths[i], key=names[i];
    const missing=await probeProduction(mock({...good,[route]:[404,'']}));
    assert.equal(missing.checks[key],false,'Missing '+route);
    assert.equal(missing.ok,false);
    const absentInSitemap=await probeProduction(mock({...good,
      '/sitemap.xml':[200,good['/sitemap.xml'][1].replace('<loc>https://hyxi-aura.nl'+route+'</loc>','')]
    }));
    assert.equal(absentInSitemap.checks.sitemapPresent,false,'Missing sitemap loc '+route);
  }
});

test('live release blocks a stale homepage missing real TBT customer reviews',async()=>{
  const old=good['/'][1].replace('id="ervaringen"','id="oude-klantverhalen"');
  const result=await probeProduction(mock({...good,'/':[200,old]}));
  assert.equal(result.checks.customerReviewsDeployed,false);
  assert.equal(result.ok,false);
  const wrongBrand=good['/'][1].replace('https://www.trustpilot.com/review/thuisbatterijteam.nl','https://www.trustpilot.com/review/thuisbatterij.nl');
  const wrong=await probeProduction(mock({...good,'/':[200,wrongBrand]}));
  assert.equal(wrong.checks.customerReviewsDeployed,false);
  assert.equal(wrong.ok,false);
});


test('public readiness requires the exact contact field order on both forms', async()=>{
  const swapped = ['fullName','city','postcode','streetAddress','phone','email'].map(id=>'<input id="'+id+'" name="'+id+'">').join('');
  const old=await probeProduction(mock({...good,'/':[200,good['/'][1].replace(orderedContactFields,swapped)],'/offerte/':[200,good['/offerte/'][1].replace(orderedContactFields,swapped)]}));
  assert.equal(old.checks.adviceContactOrderDeployed,false);
  assert.equal(old.checks.quoteContactOrderDeployed,false);
  assert.equal(old.ok,false);
});
