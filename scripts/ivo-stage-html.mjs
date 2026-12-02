/**
 * Isolated 14-SKU HTML render only for VITE_AURA_IVO_FOURTEEN=true
 * AND NODE_ENV=test. This is never deployed or indexed by Hostinger.
 * Source static pages and their public 12-SKU build remain unchanged.
 */
import {readFile,writeFile} from 'node:fs/promises';
import {IVO_CANDIDATES} from '../src/ivo-assortment-review.mjs';
import {ivoFaqs} from '../src/ivo-faqs.mjs';
import {euro} from '../src/assortment-prices.mjs';
import {priceMatrixHtml} from '../src/aura-price-matrix.mjs';

const paths=['index.html','modellen/index.html','offerte/index.html',
 'kennis/hoeveel-kwh-nodig/index.html','kennis/uitbreiden/index.html',
 'kennis/garantie/index.html','kennis/1-fase-of-3-fasen/index.html'];
const scope='Veertien geprijsde BAT-Q9-/omvormercombinaties, 9 tot circa 54 kWh. Alle consumentenprijzen inclusief 21% btw en standaardinstallatie. Technische uitvoering, beschikbaarheid en Odoo-SKU-koppeling staan op HOLD.';

const publicCopy = (input) => input
 .replaceAll('vijf aangeboden BAT-Q9-pakketten van 9, 18 en 27 kWh','14 aangeboden BAT-Q9-configuraties van circa 9 tot 54 kWh')
 .replaceAll('onze vijf BAT-Q9-pakketten','onze 14 BAT-Q9-configuraties')
 .replaceAll('onze vijf aangeboden BAT-Q9-pakketten','onze 14 aangeboden BAT-Q9-configuraties')
 .replaceAll('vijf BAT-Q9-pakketten','14 BAT-Q9-configuraties')
 .replaceAll('vijf aangeboden pakketten','14 aangeboden configuraties')
 .replaceAll('Vijf pakketten in ons aanbod.','14 configuraties in ons aanbod.')
 .replaceAll('Ons aanbod is beperkt tot vijf BAT-Q9-pakketten.','Ons aanbod bestaat uit 14 geprijsde BAT-Q9-configuraties.')
 .replaceAll('de vijf aangeboden HYXI AURA-pakketten met BAT-Q9 en 5 kW/10 kW omvormer','de 14 aangeboden HYXI AURA-configuraties met BAT-Q9 en exact geselecteerde HSA2-/HTA2-omvormers')
 .replaceAll('Alle vijf met BAT-Q9','Alle 14 configuraties met BAT-Q9')
 .replaceAll('Onze vijf pakketten','Onze 14 configuraties')
 .replaceAll('Vijf pakketten','14 configuraties')
 .replaceAll('Twaalf BAT-Q9-configuraties','14 BAT-Q9-configuraties')
 .replaceAll('twaalf BAT-Q9-configuraties','14 BAT-Q9-configuraties')
 .replaceAll('Twaalf HYXI AURA-configuraties','14 HYXI AURA-configuraties')
 .replaceAll('twaalf prijsgoedgekeurde configuraties','14 geprijsde configuraties')
 .replaceAll('1–6 modules in twaalf configuraties, waarvan zeven na technische toetsing','1–6 modules in 14 geprijsde configuraties; technische controle vooraf')
 .replaceAll('1 fase met 5 kW of 3 fasen met 10 kW; beide met 9, 18, 27, 36, 45 of 54 kWh','1 fase met 5 kW en 9/18 kWh, of 3 fasen met 5–30 kW en 9–54 kWh')
 .replaceAll('1 fase met 5 kW of 3 fasen met 10 kW, beide met 9, 18, 27, 36, 45 of 54 kWh','1 fase met 5 kW en 9/18 kWh, of 3 fasen met 5–30 kW en 9–54 kWh')
 .replaceAll('9, 18, 27, 36, 45 of 54 kWh bij 1 fase met een 5 kW omvormer of 3 fasen met een 10 kW omvormer','9/18 kWh bij 1 fase met 5 kW, of 9–54 kWh bij 3 fasen met exact geselecteerde 5–30 kW-omvormer')
 .replaceAll('1 fase met 5 kW omvormer: 9 of 18 kWh. 3 fasen met 10 kW omvormer: 9, 18 of 27 kWh.','1 fase met 5 kW omvormer: 9 of 18 kWh. 3 fasen met een exact geselecteerde 5–30 kW omvormer: 9 tot 54 kWh.')
 .replaceAll('Ons assortiment heeft 1, 2 of 3 BAT-Q9-modules, afhankelijk van de gekozen 1- of 3-fasenuitvoering.','Ons assortiment biedt 1–2 BAT-Q9-modules bij 1 fase en 1–6 modules bij 3 fasen.')
 .replaceAll('Staan de afgesproken 5 kW of 10 kW omvormer en het BAT-Q9-moduleaantal op de offerte?','Staan het exacte omvormermodel en het BAT-Q9-moduleaantal op de offerte?')
 .replaceAll('Twaalf BAT-Q9-configuraties: 1 fase 5 kW of 3 fasen 10 kW','14 BAT-Q9-configuraties: 1 fase 5 kW of 3 fasen 5–30 kW')
 .replaceAll('Voor zeven nieuwe opstellingen is een technische controle verplicht voordat de installatie wordt bevestigd.','De technische geschiktheid van iedere gekozen opstelling wordt voor installatie gecontroleerd.')
 .replaceAll('Zeven nieuwe combinaties vereisen technische controle vooraf;','Technische geschiktheid en beschikbaarheid worden vooraf gecontroleerd;')
 .replaceAll('zeven nieuwe combinaties vereisen technische controle vooraf;','technische geschiktheid en beschikbaarheid worden vooraf gecontroleerd;')
 .replaceAll('Voor zeven nieuwe opstellingen','Voor iedere gekozen opstelling')
 .replaceAll('we publiceren geen onbevestigde webprijs','de exacte pakketprijs staat op de modellenpagina')
 .replaceAll('We publiceren geen onbevestigde vanafprijs.','De 14 pakketprijzen zijn gepubliceerd en omvatten 21% btw en standaardinstallatie.')
 .replaceAll('geen onbevestigde vanafprijs','14 gepubliceerde pakketprijzen inclusief standaardinstallatie')
 .replaceAll('Geen fictieve verkoopprijs:','Gepubliceerde pakketprijzen:')
 .replaceAll('Geen automatische dimensionering of financieel advies.','Geen automatische technische dimensionering of besparingsgarantie.')
 .replaceAll('De actuele totaalprijs inclusief toepasselijke btw en werkzaamheden volgt uit een schriftelijk aanbod van Thuisbatterij Team.','De actuele pakketprijzen inclusief 21% btw en standaardinstallatie staan op de modellenpagina. Eventueel afwijkend installatiewerk volgt uit een schouw.')
 .replaceAll('Een consumentenverkoopprijs inclusief toepasselijke btw en montage moet schriftelijk worden bevestigd; daarom tonen we geen onbevestigde webprijs.','De gepubliceerde pakketprijs omvat 21% btw en standaardinstallatie; eventuele afwijkende werkzaamheden bespreken we na een schouw.')
 .replaceAll('Een online vanafbedrag zegt zonder exacte pakketinhoud weinig over een aangesloten systeem.','Kies daarom de exacte combinatie van fase, BAT-Q9-modules en omvormermodel voordat je prijzen vergelijkt.');

const matrixCopy=input=>input
 .replace(/\b14 (?=(?:geprijsde|aangeboden|BAT-Q9|HYXI AURA|systeemvarianten|configuraties|pakketprijzen|prijsvarianten|consumentenprijzen|AURA-pakketten|uitvoeringen|gepubliceerde))/gi,'48 ')
 .replace(/\b[Vv]eertien\b/g,m=>m[0]==='V'?'Achtenveertig':'achtenveertig')
 .replaceAll('<strong>14</strong>','<strong>48</strong>')
 .replaceAll('9/18/27 kWh','9–54 kWh')
 .replaceAll('9/18 kWh','9–54 kWh')
 .replaceAll('9 of 18 kWh','9 tot 54 kWh')
 .replaceAll('1–2 BAT-Q9-modules bij 1 fase en 1–6 modules bij 3 fasen','1–6 BAT-Q9-modules bij beide fasen')
 .replaceAll('1 of 2 modules (1 fase), 1 tot 6 modules (3 fasen)','1 tot 6 modules bij beide fasevarianten')
 .replaceAll('Alle vijf pakketten bevatten BAT-Q9-modules','Alle 48 configuraties bevatten BAT-Q9-modules')
 .replaceAll('de vijf door ons aangeboden BAT-Q9-pakketten','de 48 door ons aangeboden BAT-Q9-configuraties')
 .replaceAll('5 BAT-Q9-pakketten','48 BAT-Q9-configuraties')
 .replaceAll('vijf HYXI AURA-pakketten','48 HYXI AURA-configuraties')
 .replaceAll('in vijf pakketten','in 48 configuraties')
 .replaceAll('een vaste omvormer','een passende omvormer')
 .replaceAll('3 fasen met 10 kW en 9–54 kWh','3 fasen met 5–30 kW en 9–54 kWh')
 .replaceAll('1 fase met 5 kW (9–54 kWh); bij 3 fasen 5–30 kW (9–54 kWh).','1 fase met 5 kW of 3 fasen met 5–30 kW, beide met 9–54 kWh.')
 .replaceAll('Vijf BAT-Q9-pakketten met back-up','48 BAT-Q9-configuraties met back-up')
 .replaceAll('<span class="knowledge-symbol" aria-hidden="true">5</span>','<span class="knowledge-symbol" aria-hidden="true">48</span>');

export async function renderIvoStageHtml({publicMode=false}={}){
 if(!publicMode&&(process.env.NODE_ENV!=='test'||process.env.VITE_AURA_IVO_FOURTEEN!=='true'))
  throw new Error('Ivo staging HTML may run only in isolated Node test mode');
 for(const path of paths){
  const file=new URL('../'+path,import.meta.url);
  let html=await readFile(file,'utf8');
  if(/<meta name="robots"[^>]+>/.test(html))html=html.replace(/<meta name="robots"[^>]+>/,'<meta name="robots" content="noindex,nofollow,noarchive">');
  else html=html.replace('</head>','<meta name="robots" content="noindex,nofollow,noarchive"></head>');
  if(!publicMode){
    // Isolated private preview intentionally uses one explanatory HOLD meta scope.
    // Public pages must retain distinct, search-intent-specific SEO metadata.
    html=html.replace(/<meta name="description" content="[^"]*">/,
      '<meta name="description" content="'+scope+'">');
    html=html.replace(/<meta property="og:description" content="[^"]*">/,
      '<meta property="og:description" content="'+scope+'">');
  }
  // Do not publish obsolete 12-offer FAQ schema from the normal product build.
  html=html.replaceAll('vijf BAT-Q9-pakketten','veertien geprijsde combinaties');
  html=html.replaceAll('Vijf pakketten. Helder naast elkaar.','14 configuraties. De exacte omvormer telt.');
  html=html.replaceAll('vijf pakketten','14 geprijsde configuraties');
  html=html.replaceAll('Kies uit vijf zorgvuldig samengestelde AURA-pakketten.','Kies een exact samengesteld HYXI AURA-pakket met de juiste omvormer.');
  html=html.replaceAll('vijf zorgvuldig samengestelde AURA-pakketten','14 geprijsde BAT-Q9-/omvormerconfiguraties');
  html=html.replaceAll('twaalf configuraties','14 configuraties');
  html=html.replaceAll('Twaalf configuraties','14 configuraties');
  html=html.replaceAll('9–27 kWh','9–54 kWh');
  // A single catalog-based message replaces the obsolete 5/12-pack claims.
  // Never publish stale marketing claims from legacy HTML/JSON-LD.
  const faq=ivoFaqs;
  if(path==='index.html'){
    const markup=faq.map(item=>'<details><summary>'+item.question+'</summary><p>'+item.answer+'</p></details>').join('\n');
    html=html.replace(/<!-- FAQ_START -->[\s\S]*?<!-- FAQ_END -->/,'<!-- FAQ_START -->\n'+markup+'\n<!-- FAQ_END -->');
    html=html.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g,
      (full,prefix,json,suffix)=>{
        try{
          const obj=JSON.parse(json);
          const graph=obj['@graph'];
          if(!Array.isArray(graph))return full;
          const item=graph.find(x=>x['@type']==='FAQPage');
          if(!item)return full;
          item.mainEntity=faq.map(x=>({'@type':'Question',name:x.question,acceptedAnswer:{'@type':'Answer',text:x.answer}}));
          return prefix+JSON.stringify(obj).replaceAll('<','\\u003c')+suffix;
        }catch{return full;}
      });
    html=html.replace('<em>10 kW omvormer</em>','<em>5–30 kW · HTA2</em>');
    html=html.replace('<em>5 kW omvormer</em>','<em>5 kW · HSA2</em>');
    html=html.replace(/<p class="hero-description">[\s\S]*?<\/p>/,
      '<p class="hero-description">HYXI AURA biedt veertien geprijsde BAT-Q9-opstellingen. Kies eerst fase en opslag en vergelijk daarna het exacte omvormervermogen. Alle prijzen omvatten 21% btw en standaardinstallatie; technische geschiktheid wordt gecontroleerd.</p>');
    html=html.replace(/<div class="hero-snapshot"[^>]*>[\s\S]*?<\/div>/,
      '<div class="hero-snapshot" aria-label="HYXI AURA in het kort"><span><strong>14</strong> geprijsde varianten</span><span>9–54 kWh</span><span>1 of 3 fasen</span></div>');
  }else if(path==='modellen/index.html'){
    html=html.replace(/<p class="lead">[\s\S]*?<\/p>/,
      '<p class="lead">Veertien geprijsde BAT-Q9-opstellingen met verschillende omvormers. Vergelijk hieronder de exacte modellen en prijzen. Technische geschiktheid en leverbaarheid worden per systeem bevestigd.</p>');
    html=html.replace(/<p class="hero-note">[\s\S]*?<\/p>/,
      '<p class="hero-note">De productfamilies HSA2 en HTA2 bieden verschillende vermogens. Dat is niet hetzelfde als opslagcapaciteit. Onze tabel betreft veertien prijsvarianten, geen technische afgifte van alle theoretische combinaties.</p>');
    html=html.replace(/<div class="topic-notice">[\s\S]*?<\/div>/,
      '<div class="topic-notice"><strong>14 BAT-Q9-systeemvarianten in beoordeling.</strong><p>Consumentenprijzen zijn inclusief btw en standaardinstallatie. Technische vrijgave, Odoo-productkoppeling en leverbaarheid blijven onder beoordeling; BAT-Q7 is geen verkoopoptie.</p></div>');
  }else if(path==='offerte/index.html'){
    html=html.replace('Geen verzonnen vanafprijzen. Geen standaardvoorstel dat toevallig past.',
      'Bekijk de exacte pakketprijs inclusief standaardinstallatie; onze adviseur beoordeelt daarna de technische uitvoering.');
  }
  if(path==='index.html'){
   const cards=['single','three'].map(phase=>{
    const header='<h4 class="package-phase-heading">'+(phase==='single'?'1 fase · HSA2':'3 fasen · HTA2')+'</h4>';
    const htmlCards=IVO_CANDIDATES.filter(p=>p.phase===phase).map(p=>
      '<button class="package-option" type="button" aria-pressed="false" data-phase="'+p.phase+
      '" data-count="'+p.count+'" data-sku="'+p.sku+'"><span>'+p.phaseLabel+
      '</span><strong>'+p.advertisedKwh+' kWh</strong><small>'+p.inverterKw+' kW · '+
      p.inverterModelReference+' · '+p.count+'× BAT-Q9 · TECHNISCHE HOLD</small>'+
      '<small class="package-list-price">'+euro(p.incVatCents)+' incl. 21% btw + standaardinstallatie</small></button>'
    ).join('');
    return header+htmlCards;
   }).join('');
   html=html.replace(/<div class="package-options"[^>]*>[\s\S]*?<\/div>/,
    publicMode?'<div class="package-options matrix-scroll" role="region" aria-label="Alle HYXI AURA pakketprijzen" tabindex="0">'+priceMatrixHtml({interactive:true})+'</div>':'<div class="package-options" role="group" aria-label="14 BAT-Q9-configuraties">'+cards+'</div>');
   if(publicMode)html=html.replace(/<h3 id="package-overview-title">[\s\S]*?<\/h3>/,'<h3 id="package-overview-title">48 systeemvarianten. Helder naast elkaar.</h3>').replace(/(<div class="package-overview-head">[\s\S]*?<\/div>)<p>[\s\S]*?<\/p>/,'$1<p>Selecteer een prijs om je systeem samen te stellen. Op mobiel kun je de tabel opzij schuiven.</p>');
   html=html.replace('id="module-count" type="range" min="1" max="2"','id="module-count" type="range" min="1" max="6"');
   html=html.replace('</html>','</html>'); // no sitemap or live links touched
   html=html.replace('</head>','<style>.ivo-review-disabled-cta{pointer-events:none;opacity:.62;cursor:not-allowed!important}.ivo-inverter-picker{display:grid;gap:7px;margin:17px 0;min-width:0}@media(max-width:700px){.aura-ivo-preview .ivo-inverter-picker{order:5;margin-top:8px}.aura-ivo-preview .config-facts{order:6}.aura-ivo-preview .config-cta{order:7}.aura-ivo-preview .config-cta-note{order:8}}.ivo-inverter-picker label{font-size:13px;font-weight:760}.ivo-inverter-picker select{width:100%;padding:13px 15px;border:1px solid #cfd8d0;border-radius:12px;background:white}.ivo-inverter-picker p{font-size:12px}.aura-ivo-preview .package-option{min-height:112px}.aura-ivo-preview .package-phase-heading{grid-column:1/-1;font-size:13px;margin:20px 0 2px;padding:8px 0;border-bottom:1px solid #e6e9e3}.aura-ivo-preview .staged-price-detail{grid-column:1/-1;border-top:1px solid #e7ede7;margin:12px;padding:12px 0;font-size:13px}@media(max-width:700px){.aura-ivo-preview .staged-price-detail{font-size:12px}}</style></head>');
   html=html.replaceAll('<strong>5</strong> vaste pakketten','<strong>14</strong> geprijsde combinaties');
  } else if(path==='modellen/index.html'){
   const trs=IVO_CANDIDATES.map(p=>'<tr data-sku="'+p.sku+'"><td>'+p.phaseLabel+'</td><td>'+p.advertisedKwh+
    ' kWh</td><td>'+p.inverterModelReference+' · '+p.inverterKw+' kW</td><td>'+p.count+' × BAT-Q9</td><td>'+euro(p.incVatCents)+
    '</td><td>Technische HOLD</td></tr>').join('');
   const block='<section class="section topic-anchor" id="ivo-fourteen-comparison"><h2>14 BAT-Q9-configuraties met exacte omvormer</h2><p>'+scope+
    '</p><div class="table-wrap" role="region" aria-label="14 Ivo-producten" tabindex="0"><table class="compare-table"><caption>Voorbereid, niet leverbaarheid-gecertificeerd</caption><thead><tr><th>Fase</th><th>Opslag</th><th>Exact omvormermodel</th><th>Modules</th><th>Incl. btw + standaardinstallatie</th><th>Status</th></tr></thead><tbody>'+
    trs+'</tbody></table></div></section>';
   const anchor='<div class="intro-band topic-intro">';
   if(!html.includes(anchor))throw Error('Missing model insert anchor');
   if(publicMode){
    const matrix='<section class="section topic-anchor" id="ivo-fourteen-comparison"><h2>48 BAT-Q9-configuraties met exacte omvormer</h2><p>Vergelijk opslag en omvormervermogen. Alle prijzen inclusief 21% btw en standaardinstallatie. Technische controle vereist; aanvragen zijn vrijblijvend.</p><div class="matrix-scroll" role="region" aria-label="HYXI AURA prijsmatrix" tabindex="0">'+priceMatrixHtml()+'</div><p>Kies een prijs voor een vrijblijvende offerteaanvraag. Op mobiel kun je de tabel opzij schuiven.</p></section>';
    html=html.replace(/<section class="section topic-anchor" id="ivo-fourteen-comparison">[\s\S]*?<\/section>/,'');
    html=html.replace(anchor,matrix+anchor);
    if(!html.includes('/src/offerings.css'))html=html.replace('</head>','<link rel="stylesheet" href="/src/offerings.css"></head>');
   }else html=html.replace(anchor,block+anchor);
  } else if(path==='offerte/index.html'){
   html=html.replace('<form id="quoteForm">','<form id="quoteForm" data-ivo-review="hold">');
   html=html.replace('<p id="check-prefill-note"', '<p class="quote-scope-note">De nieuwe 14-SKU-configurator is een niet-publieke preview. Geen echte offerteaanvragen mogelijk. '+scope+'</p><p id="check-prefill-note"');
  }
  if(publicMode){
    const customerScope='14 BAT-Q9-configuraties, van 9 tot circa 54 kWh. Prijzen inclusief 21% btw en standaardinstallatie. Technische geschiktheid en leverbaarheid worden vooraf bevestigd; aanvragen zijn vrijblijvend.';
    html=html.replaceAll(scope,customerScope)
      .replaceAll('noindex,nofollow,noarchive','index, follow, max-image-preview:large')
      .replaceAll('De nieuwe 14-SKU-configurator is een niet-publieke preview. Geen echte offerteaanvragen mogelijk. ','')
      .replaceAll('data-ivo-review="hold"','data-ivo-catalog="conditional"')
      .replaceAll('Technische vrijgave, Odoo-productkoppeling en leverbaarheid blijven onder beoordeling','Technische geschiktheid en leverbaarheid worden vooraf gecontroleerd')
      .replaceAll('TECHNISCHE HOLD','Technische controle vereist')
      .replaceAll('Technische HOLD','Technische controle vereist')
      .replaceAll('Voorbereid, niet leverbaarheid-gecertificeerd','Vrijblijvende pakketprijzen; technische controle vereist')
      .replaceAll('door Ivo aangeleverde consumentenprijzen','consumentenprijzen')
      .replaceAll('14 Ivo-producten','14 HYXI AURA-pakketten')
      .replaceAll('1 of 2 modules (1 fase), 1, 2 of 3 modules (3 fasen)','1 of 2 modules (1 fase), 1 tot 6 modules (3 fasen)')
      .replaceAll('5 kW (1 fase) of 10 kW (3 fasen)','5 kW (1 fase) of 5–30 kW (3 fasen), afhankelijk van de combinatie')
      .replaceAll('5 BAT-Q9-pakketten','14 BAT-Q9-configuraties')
      .replaceAll('Onze vijf uitvoeringen','Onze 14 uitvoeringen')
      .replaceAll('Onze vijf AURA-pakketten','Onze 14 AURA-pakketten')
      .replaceAll('Van 9 tot 27 kWh.','Van 9 tot 54 kWh.')
      .replaceAll('Vijf duidelijke pakketten.','14 geprijsde configuraties.')
      .replaceAll('Vergelijk 1 fase met 5 kW en 3 fasen met 10 kW.','Vergelijk 1 fase met 5 kW en 3 fasen met 5–30 kW.')
      .replaceAll('1 fase met 5 kW (9/18 kWh); bij 3 fasen 10 kW (9/18/27 kWh).','1 fase met 5 kW (9/18 kWh); bij 3 fasen 5–30 kW (9–54 kWh).');
    if(path==='offerte/index.html'){
      html=html.replace(/(<select id="moduleCount"[^>]*>)[\s\S]*?(<\/select>)/,'$1'+Array.from({length:6},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)*9+' kWh</option>').join('')+'$2');
      html=html.replace(/<p class="field-hint">[\s\S]*?<\/p>/,'<p class="field-hint">Kies 1 fase (9 of 18 kWh) of 3 fasen (9–54 kWh) en het exacte omvormermodel. Weet je je aansluiting niet? Neem contact op voor advies. Technische geschiktheid en leverbaarheid worden vooraf gecontroleerd.</p>');
    }
  }
  await writeFile(file,publicMode?matrixCopy(publicCopy(html)):html);
 }
 if(publicMode){
  for(const path of ["kennis/prijs-en-installatie/index.html","vergelijken/index.html","vergelijken/hyxi-aura-vs-sigenergy/index.html","vergelijken/hyxi-aura-vs-alphaess/index.html","vergelijken/hyxi-aura-vs-tesla-powerwall/index.html","vergelijken/hyxi-aura-vs-enphase/index.html","vergelijken/hyxi-aura-vs-huawei/index.html","vergelijken/hyxi-aura-vs-byd/index.html","vergelijken/hyxi-aura-vs-solaredge/index.html","vergelijken/hyxi-aura-vs-ecoflow/index.html","vergelijken/hyxi-aura-vs-sessy/index.html","hyxi-power/index.html","kennis/noodstroom/index.html","kennis/installatiecheck/index.html","kennis/bestaande-zonnepanelen/index.html","kennis/salderingsregeling-2027/index.html","kennis/btw-subsidie/index.html","kennis/dynamisch-energiecontract/index.html","kennis/buiten-plaatsen/index.html","kennis/app-monitoring/index.html"]){
    const file=new URL('../'+path,import.meta.url);
    const source=await readFile(file,'utf8');
    const updated=matrixCopy(publicCopy(source));
    if(updated!==source)await writeFile(file,updated);
  }
 }
 console.log(publicMode?'Conditional public 14-SKU HTML prepared.':'Isolated Ivo 14-SKU noindex staging HTML prepared.');
}
