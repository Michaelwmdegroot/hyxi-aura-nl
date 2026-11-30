/**
 * Twelve-package editorial HTML builder for public discovery and test staging.
 * Seven newly proposed installations remain explicitly contingent on technical review.
 */
import {readFile,writeFile} from 'node:fs/promises';
import {PACKAGE_CANDIDATES} from '../src/assortment-registry.mjs';
import {priceForSku,euro} from '../src/assortment-prices.mjs';

const filePaths=[
  'index.html',
  'modellen/index.html',
  'offerte/index.html',
  'kennis/uitbreiden/index.html',
  'kennis/garantie/index.html',
  'kennis/hoeveel-kwh-nodig/index.html',
  'kennis/1-fase-of-3-fasen/index.html'
];
const choices='9, 18, 27, 36, 45 en 54 kWh';
const threePhase='1 fase met 5 kW of 3 fasen met 10 kW, beide '+choices;
const stagedNote='Voor zeven nieuwe systeemconfiguraties is technische toetsing vereist vóór een definitieve offerte. Alle twaalf goedgekeurde pakketprijzen omvatten 21% btw en standaardinstallatie; eventuele afwijkende werkzaamheden worden vooraf besproken.';

function safeTextReplace(text,a,b){
 return text.includes(a)?text.replaceAll(a,b):text;
}

function patchHome(s){
 const transforms=[
  ['modulaire BAT-Q9-opslag in vijf pakketten','modulaire BAT-Q9-opslag tot 54 kWh in twaalf configuraties'],
  ['Vergelijk vijf BAT-Q9-pakketten','Vergelijk twaalf BAT-Q9-configuraties'],
  ['Kies uit vijf BAT-Q9-pakketten','Bekijk twaalf BAT-Q9-configuraties'],
  ['<strong>5</strong> vaste pakketten','<strong>12</strong> configuraties in het overzicht'],
  ['<span>9–27 kWh</span>','<span>9–54 kWh</span>'],
  ['Vijf BAT-Q9-pakketten met back-up','BAT-Q9: zes capaciteiten per fase'],
  ['Kies uit vijf zorgvuldig samengestelde AURA-pakketten.','Vergelijk twaalf AURA-configuraties. Zeven nieuwe combinaties wachten nog op technische bevestiging.'],
  ['Vijf pakketten. Helder naast elkaar.','Twaalf configuraties. Helder naast elkaar.'],
  ['Alle vijf bevatten BAT-Q9-modules','Alle twaalf bevatten BAT-Q9-modules'],
  ['Kies een van de vijf aangeboden HYXI AURA-pakketten','Vergelijk twaalf HYXI AURA-configuraties'],
  ['Alle vijf pakketten bevatten BAT-Q9-modules','Alle twaalf configuraties bevatten BAT-Q9-modules'],
  ['BAT-Q9-module in onze vijf AURA-pakketten','BAT-Q9-module in de twaalf configuraties'],
  ['Onze vijf uitvoeringen','Twaalf configuraties'],
  ['Van 9 tot 27 kWh.','Van 9 tot 54 kWh.'],
  ['Vijf duidelijke pakketten.','Zes capaciteiten per fase.'],
  ['de voorwaarden voor onze vijf pakketten','garantievoorwaarden per voorgestelde opstelling'],
  ['De fabrikant beschrijft ook andere modules; wij bieden vijf BAT-Q9-pakketten.','We vergelijken uitsluitend BAT-Q9-configuraties; zeven nieuwe combinaties vereisen vooraf een technische beoordeling.'],
  ['de fabrikant beschrijft ook andere modules, maar die maken geen deel uit van ons standaardaanbod','andere configuraties buiten zes BAT-Q9-modules maken geen deel uit van dit assortiment']
 ];
 for(const [a,b] of transforms)s=safeTextReplace(s,a,b);
 // Static fallback: all twelve visible in the HTML itself, even before JS starts.
 // The client enhances this markup rather than duplicating products.
 const groups=['single','three'].map(phase=>{
   const title=phase==='single'?'1 fase · 5 kW omvormer':'3 fasen · 10 kW omvormer';
   const cards=PACKAGE_CANDIDATES.filter(p=>p.phase===phase).map(p=>{
     const status=p.assortmentStatus==='new_candidate'?' · technische vrijgave vereist':'';
     return '<button class="package-option" type="button" data-phase="'+p.phase+'" data-count="'+p.count+'" aria-pressed="false">'+
       '<span>'+p.phaseLabel+'</span><strong>'+p.advertisedKwh+' kWh</strong>'+
       '<small>'+p.inverterKw+' kW · '+p.count+'× BAT-Q9'+status+'</small>'+
       '<small class="package-list-price">'+euro(priceForSku(p.sku).incVatCents)+' incl. btw en standaardinstallatie</small></button>';
   }).join('\n');
   return '<h4 class="package-phase-heading">'+title+'</h4>'+cards;
 }).join('\n');
 const cardsOpen=/<div class="package-options"[^>]*>[\s\S]*?<\/div>/;
 if(!cardsOpen.test(s))throw new Error('Homepage package grid template not found');
 s=s.replace(cardsOpen,'<div class="package-options" role="group" aria-label="Twaalf BAT-Q9-configuraties, zeven in technische beoordeling">'+groups+'</div>');
 s=s.replace('<html lang="nl">','<html lang="nl" class="aura-twelve-preview">');
 s=s.replace('id="module-count" type="range" min="1" max="2"','id="module-count" type="range" min="1" max="6"');
 s=s.replace('<span>9 kWh</span><span>18 kWh</span></div>\n              <p id="module-help">','<span>9 kWh</span><span>18 kWh</span><span>27 kWh</span><span>36 kWh</span><span>45 kWh</span><span>54 kWh</span></div>\n              <p id="module-help">');
 s=s.replace('id="module-help">1 fase: 9 of 18 kWh. 3 fasen: 9, 18 of 27 kWh. Altijd BAT-Q9-modules.','id="module-help">Zes capaciteiten per fase: 9, 18, 27, 36, 45 of 54 kWh. Zeven nieuwe configuraties wachten op technische vrijgave.');
 // Keep review score and all five-star reviews intact; they are not assortment counts.
 return s;
}
function patchModels(s){
 const old='Bekijk de vijf HYXI AURA-pakketten: 1 fase met 5 kW en 9/18 kWh of 3 fasen met 10 kW en 9/18/27 kWh. Altijd BAT-Q9 met geïntegreerde back-up.';
 s=safeTextReplace(s,old,'Vergelijk twaalf BAT-Q9-configuraties met 9 tot 54 kWh: 1 fase 5 kW of 3 fasen 10 kW, met geïntegreerde back-up. Nieuwe combinaties onder technische beoordeling.');
 s=safeTextReplace(s,'HYXI AURA modellen: 5 BAT-Q9-pakketten','HYXI AURA modellen: 12 BAT-Q9-configuraties');
 const match=s.match(/<div class="topic-notice"><strong>Ons assortiment: uitsluitend vijf BAT-Q9-pakketten.<\/strong><p>[\s\S]*?<\/p><\/div>/);
 if(match)s=s.replace(match[0],'<div class="topic-notice"><strong>Twaalf BAT-Q9-configuraties vergelijken.</strong><p>'+threePhase+'. De vijf bestaande pakketten zijn onderdeel van het aanbod; bij zeven nieuwe configuraties is een technische controle verplicht voordat de installatie wordt bevestigd. BAT-Q7 is geen verkoopoptie. <a href="/#samenstellen">Vergelijk de opstellingen</a>.</p></div>');
 const phrases=[
  ['Thuisbatterij Team biedt vijf HYXI AURA-pakketten met BAT-Q9 aan. Kies 1 fase met 5 kW en 9 of 18 kWh, of 3 fasen met 10 kW en 9, 18 of 27 kWh.','Thuisbatterij Team vergelijkt twaalf HYXI AURA-configuraties met BAT-Q9. '+threePhase+'. De zeven nieuwe configuraties wachten nog op technische installatievrijgave.'],
  ['Thuisbatterij Team levert op deze website alleen vijf BAT-Q9-configuraties (1 fase: 9/18 kWh bij 5 kW; 3 fasen: 9/18/27 kWh bij 10 kW)','Wij vergelijken twaalf BAT-Q9-configuraties (zes capaciteiten per fase bij 5 kW of 10 kW)'],
  ['BAT-Q9 in onze vijf pakketten; andere typen alleen fabrikantinformatie','BAT-Q9 in de twaalf configuraties; andere typen alleen fabrikantinformatie'],
  ['uitsluitend de vijf door ons aangeboden BAT-Q9-pakketten','de twaalf BAT-Q9-configuraties'],
  ['De bovenstaande bredere moduleberekeningen beschrijven alleen de productfamilie van de fabrikant en zijn geen extra koopopties.','Zeven nieuwe opstellingen vereisen eerst een technische beoordeling; leverbaarheid wordt na die toetsing bevestigd.']
 ];
 for(const [a,b] of phrases)s=safeTextReplace(s,a,b);
 // The comparison is part of the static document: no JavaScript is needed
 // to inspect all twelve SKU/price/capacity rows or their technical status.
 const headings=['SKU','Fase','Omvormer','Modules','Nominaal','Bruikbaar','Batterijgewicht','Prijs incl. btw + standaardinstallatie','Status'];
 const cells=headings.map(x=>'<th scope="col">'+x+'</th>').join('');
 const rows=PACKAGE_CANDIDATES.map(p=>{
   const values=[p.sku,p.phaseLabel,p.inverterKw+' kW',p.count+' × BAT-Q9',
     p.nominal.toLocaleString('nl-NL')+' kWh',p.usable.toLocaleString('nl-NL')+' kWh',
     p.moduleWeightKg+' kg',euro(priceForSku(p.sku).incVatCents),
     p.assortmentStatus==='new_candidate'?'Technische vrijgave vereist':'Bestaande referentie'];
   return '<tr>'+values.map(value=>'<td>'+value+'</td>').join('')+'</tr>';
 }).join('');
 const block='<section class="section topic-anchor" id="staging-twaalf-pakketten" aria-labelledby="staging-models-title">'+
   '<h2 id="staging-models-title">Twaalf BAT-Q9-configuraties naast elkaar</h2>'+
   '<p>Technische controle vooraf: de vijf bestaande pakketten zijn onderdeel van het aanbod; zeven grotere configuraties zijn nog niet als standaardinstallatie vrijgegeven. De getoonde prijzen omvatten 21% btw en standaardinstallatie. Afwijkend werk wordt na de installatiecheck besproken.</p>'+
   '<div class="table-wrap" role="region" aria-label="Twaalf HYXI AURA-pakketten en prijzen" tabindex="0">'+
   '<table class="compare-table"><caption>BAT-Q9: 1–6 modules per fase, V2.1 voorlopige batterijgegevens</caption>'+
   '<thead><tr>'+cells+'</tr></thead><tbody>'+rows+'</tbody></table></div></section>';
 const opening='<div class="topic-notice"><strong>Twaalf BAT-Q9-configuraties vergelijken.';
 const anchor=s.indexOf(opening);
 if(anchor<0)throw new Error('Model-overview staging insertion anchor missing');
 const end=s.indexOf('</div>',anchor);
 if(end<0)throw new Error('Model-overview notice has no end');
 s=s.slice(0,end+6)+block+s.slice(end+6);
 return s;
}
function patchGuides(s,path){
 const replacements=[
  ['onze vijf BAT-Q9-pakketten','de twaalf BAT-Q9-configuraties'],
  ['vijf aangeboden BAT-Q9-pakketten','twaalf BAT-Q9-configuraties'],
  ['de vijf aangeboden HYXI AURA-pakketten','de twaalf HYXI AURA-configuraties'],
  ['van 9, 18 en 27 kWh','van 9 tot 54 kWh'],
  ['Ons aanbod is beperkt tot vijf BAT-Q9-pakketten.','Twaalf BAT-Q9-configuraties in het overzicht.'],
  ['Bekijk de vijf aangeboden pakketten','Vergelijk de twaalf configuraties'],
  ['Vijf pakketten in ons aanbod.','Twaalf BAT-Q9-configuraties.'],
  ['Alle vijf met BAT-Q9','Alle twaalf met BAT-Q9'],
  ['9/18 kWh BAT-Q9-opslag','9/18/27/36/45/54 kWh BAT-Q9-opslag'],
  ['9/18/27 kWh BAT-Q9-opslag','9/18/27/36/45/54 kWh BAT-Q9-opslag'],
  ['de vijf bij de woning','een van de twaalf bij de woning'],
  ['>Vijf pakketten</a>','>Twaalf configuraties</a>'],
  ['de vijf aangeboden HYXI AURA-pakketten','de twaalf HYXI AURA-configuraties'],
 ];
 for(const [a,b] of replacements)s=safeTextReplace(s,a,b);
 if(path==='kennis/hoeveel-kwh-nodig/index.html'){
   s=s.replace(/<div class="topic-notice"><strong>Twaalf BAT-Q9-configuraties.<\/strong><p>[\s\S]*?<\/p><\/div>/,
    '<div class="topic-notice"><strong>Twaalf BAT-Q9-configuraties in het overzicht.</strong><p>'+threePhase+'. De vijf bestaande pakketten zijn beschikbaar onder de huidige voorwaarden. Zeven nieuwe pakketten vereisen nog technische vrijgave en een installatiecheck; BAT-Q7 is geen afzonderlijke verkoopoptie.</p></div>');
 }
 if(path==='kennis/uitbreiden/index.html'){
   const old='De fabrikantdocumentatie hieronder beschrijft ook BAT-Q7 en maximaal zes modules als technische mogelijkheden; die zijn geen standaardverkoopopties van Thuisbatterij Team.';
   s=safeTextReplace(s,old,'De BAT-Q9-keuze omvat één tot zes modules per fase, onder voorbehoud van de installatiecheck. De zeven nieuwe combinaties moeten nog technisch worden vrijgegeven; BAT-Q7 is geen verkoopoptie.');
 }
 return s;
}
export async function renderTwelvePackagePreviewContent(){
 for(const path of filePaths){
  const url=new URL('../'+path,import.meta.url);
  let s=await readFile(url,'utf8');
  if(path==='index.html')s=patchHome(s);
  else if(path==='modellen/index.html')s=patchModels(s);
  else if(path==='offerte/index.html'){
    s=safeTextReplace(s,'Thuisbatterij Team biedt uitsluitend vijf BAT-Q9-pakketten aan. Bij 1 fase hoort 5 kW (9/18 kWh); bij 3 fasen 10 kW (9/18/27 kWh).','De uitgebreide selectie heeft twaalf BAT-Q9-configuraties: '+threePhase+'. De technische geschiktheid van zeven nieuwe opstellingen wordt vóór definitieve offerteverlening gecontroleerd.');
    s=safeTextReplace(s,'<p class="selection" id="selectionLabel" aria-live="polite">',
      '<p class="quote-scope-note">Alle getoonde pakketprijzen zijn inclusief 21% btw en standaardinstallatie. Voor zeven nieuwe opstellingen geldt eerst een technische installatiecheck.</p><p class="selection" id="selectionLabel" aria-live="polite">');
    // Pre-render the complete select: screen readers/no-JS source can inspect
    // all six capacities, while JS still verifies the chosen combination.
    s=safeTextReplace(s,
      '<option value="3" disabled>27 kWh · 3 modules (alleen 3 fasen)</option></select>',
      '<option value="3">27 kWh · 3 modules</option>'+
      '<option value="4">36 kWh · 4 modules</option>'+
      '<option value="5">45 kWh · 5 modules</option>'+
      '<option value="6">54 kWh · 6 modules</option></select>');
  } else s=patchGuides(s,path);
  // CI preview stays noindex. The normal production build is indexable.
  if(process.env.NODE_ENV === 'test'){
    if(/<meta name="robots"[^>]*>/.test(s))s=s.replace(/<meta name="robots"[^>]*>/,'<meta name="robots" content="noindex,nofollow">');
    else s=s.replace('</head>','<meta name="robots" content="noindex,nofollow">\n</head>');
  }else{
    if(/<meta name="robots"[^>]*>/.test(s))s=s.replace(/<meta name="robots"[^>]*>/,'<meta name="robots" content="index, follow, max-image-preview:large">');
    else s=s.replace('</head>','<meta name="robots" content="index, follow, max-image-preview:large">\n</head>');
  }
  await writeFile(url,s);
 }
 console.log('Prepared seven editorial routes with twelve-SKU discovery, approved prices and technical-review caveats.');
}
