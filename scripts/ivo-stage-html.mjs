/**
 * Isolated 14-SKU HTML render only for VITE_AURA_IVO_FOURTEEN=true
 * AND NODE_ENV=test. This is never deployed or indexed by Hostinger.
 * Source static pages and their public 12-SKU build remain unchanged.
 */
import {readFile,writeFile} from 'node:fs/promises';
import {IVO_CANDIDATES} from '../src/ivo-assortment-review.mjs';
import {euro} from '../src/assortment-prices.mjs';

const paths=['index.html','modellen/index.html','offerte/index.html',
 'kennis/hoeveel-kwh-nodig/index.html','kennis/uitbreiden/index.html',
 'kennis/garantie/index.html','kennis/1-fase-of-3-fasen/index.html'];
const scope='Veertien geprijsde BAT-Q9-/omvormercombinaties, 9 tot circa 54 kWh. Alle consumentenprijzen inclusief 21% btw en standaardinstallatie. Technische uitvoering, beschikbaarheid en Odoo-SKU-koppeling staan op HOLD.';
export async function renderIvoStageHtml({publicMode=false}={}){
 if(!publicMode&&(process.env.NODE_ENV!=='test'||process.env.VITE_AURA_IVO_FOURTEEN!=='true'))
  throw new Error('Ivo staging HTML may run only in isolated Node test mode');
 for(const path of paths){
  const file=new URL('../'+path,import.meta.url);
  let html=await readFile(file,'utf8');
  if(/<meta name="robots"[^>]+>/.test(html))html=html.replace(/<meta name="robots"[^>]+>/,'<meta name="robots" content="noindex,nofollow,noarchive">');
  else html=html.replace('</head>','<meta name="robots" content="noindex,nofollow,noarchive"></head>');
  html=html.replace(/<meta name="description" content="[^"]*">/,
   '<meta name="description" content="'+scope+'">');
  html=html.replace(/<meta property="og:description" content="[^"]*">/,
   '<meta property="og:description" content="'+scope+'">');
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
  const faq=[
    {question:'Welke HYXI AURA-pakketten biedt Thuisbatterij Team aan?',answer:'Veertien geprijsde BAT-Q9-/omvormerconfiguraties: twee voor 1 fase met 5 kW en twaalf voor 3 fasen met 5 tot 30 kW. De capaciteit loopt per beschikbare combinatie van 9 tot circa 54 kWh. Alle nieuwe installatievarianten vereisen technische bevestiging.'},
    {question:'Zijn de HYXI AURA-prijzen inclusief installatie?',answer:'Ja. De veertien door Ivo aangeleverde consumentenprijzen zijn inclusief 21% btw en standaardinstallatie. Afwijkend meerwerk wordt na de installatiecheck afzonderlijk besproken. Prijzen zijn geen automatisch bindende offerte.'},
    {question:'Kan ik elke omvormer met zes BAT-Q9-modules combineren?',answer:'Nee, dat is niet bevestigd. Alleen de veertien geselecteerde combinatiekandidaten hebben een prijs; technische compatibiliteit, voorraad en de back-upgroepen moeten per exacte modelcode worden getoetst.'}
  ];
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
    '<div class="package-options" role="group" aria-label="14 BAT-Q9-configuraties">'+cards+'</div>');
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
   html=html.replace(anchor,block+anchor);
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
      html=html.replace(/<p class="field-hint">[\s\S]*?<\/p>/,'<p class="field-hint">Kies 1 fase (9 of 18 kWh) of 3 fasen (9–54 kWh) en het exacte omvormermodel. Weet je je aansluiting niet? Neem contact op voor advies. Technische geschiktheid en leverbaarheid worden vooraf gecontroleerd.</p>');
    }
  }
  await writeFile(file,html);
 }
 console.log('Isolated Ivo 14-SKU noindex staging HTML prepared. Public 12-SKU build unchanged.');
}
