/**
 * Offline review artifact for Ivo's 14 proposed SKUs. Never included in
 * the public Vite build or linked from the live website.
 * Run: node scripts/ivo-build-review.mjs
 */
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {IVO_CANDIDATES} from '../src/ivo-assortment-2026-11-30.mjs';
import {IVO_ALL_POTENTIAL_COMBINATIONS} from '../src/ivo-price-gap-matrix.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
export const REVIEW_FILE=resolve(root,'test-results/ivo-assortment-review/index.html');
const eur=c=>new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR'}).format(c/100);
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function ivoReviewHtml(){
 const rows=IVO_CANDIDATES.map(v=>'<tr data-sku="'+esc(v.sku)+'"><td>'+esc(v.phaseLabel)+
   '</td><td>'+v.advertisedKwh+' kWh</td><td>'+esc(v.inverterModelReference)+' · '+v.inverterKw+
   ' kW</td><td>'+v.count+' × BAT-Q9</td><td><code>'+v.sku+
   '</code></td><td><strong>'+eur(v.incVatCents)+'</strong></td><td>HOLD</td></tr>').join('\n');
 const allCandidateRows=IVO_ALL_POTENTIAL_COMBINATIONS.map(v=>
   '<tr data-candidate="'+esc(v.suggestedKey)+'" data-priced="'+(v.priced?'yes':'no')+'">'+
   '<td>'+(v.phase==='single'?'1 fase':'3 fasen')+'</td>'+
   '<td>'+v.advertisedKwh+' kWh</td><td>'+esc(v.inverterModelReference)+'</td>'+
   '<td>'+v.count+' × BAT-Q9</td><td>'+(v.priced?'<strong>'+eur(v.incVatCents)+'</strong>':'<span class="missing">Prijs ontbreekt</span>')+'</td>'+
   '<td>'+ (v.priced?'Prijs bekend; techniek HOLD':'Niet geprijsd; techniek HOLD') +'</td></tr>'
 ).join('\n');
 const data=IVO_CANDIDATES.map(v=>({
   sku:v.sku,phase:v.phase,count:v.count,power:v.inverterKw,
   model:v.inverterModelReference,incVatCents:v.incVatCents,
   nominal:v.nominal,usable:v.usable
 }));
 return '<!doctype html><html lang="nl"><head><meta charset="utf-8">'+
 '<meta name="viewport" content="width=device-width, initial-scale=1">'+
 '<meta name="robots" content="noindex,nofollow,noarchive">'+
 '<title>HYXI AURA — Ivo 14-productenreview · Niet gepubliceerd</title>'+
 '<style>:root{font:15px -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#213128;background:#f7f9f7}'+
 '*{box-sizing:border-box}main{max-width:1180px;margin:auto;padding:48px 25px}h1{font-size:clamp(34px,4vw,50px);letter-spacing:-.05em;line-height:1.12}'+
 'h2{font-size:20px;letter-spacing:-.03em}p{line-height:1.7;color:#627167}.label{font-size:12px;font-weight:700;letter-spacing:.13em;text-transform:uppercase;color:#386b4d}'+
 '.card{background:white;border:1px solid #e4e9e4;border-radius:20px;padding:27px;margin:20px 0;box-shadow:0 12px 30px #15271c07}'+
 '.form{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:15px}.field{display:flex;flex-direction:column;gap:8px;font-size:12px;font-weight:700}'+
 'select{font:inherit;font-size:14px;padding:14px;width:100%;border:1px solid #b9cbbd;background:#fcfdfc;border-radius:11px;color:#213128}'+
 'select:focus-visible{outline:2px solid #357251;outline-offset:2px}.total{font-size:40px;font-weight:700;letter-spacing:-.04em;margin-top:22px}'+
 '.warn{color:#985322;background:#fdf2e9;border-radius:12px;padding:12px;font-size:13px;font-weight:650}'+
 '.table-wrap{overflow:auto;max-width:100%;border:1px solid #e5e9e5;border-radius:12px}table{width:100%;min-width:860px;border-collapse:collapse;text-align:left}'+
 'th,td{font-size:12px;border-bottom:1px solid #e8eee8;padding:14px;white-space:nowrap}th{background:#f5f8f5;color:#51675a}'+
 'td code{font-size:11px}@media(max-width:650px){main{padding:24px 12px}.card{padding:18px}.form{grid-template-columns:1fr}.total{font-size:34px}}'+
 '</style></head><body><main><p class="label">Thuisbatterij Team · Interne review</p>'+
 '<h1>14 configuraties.<br>De juiste prijs bij de juiste omvormer.</h1>'+
 '<p>Privé-voorbeeld op basis van Ivo’s consumentenprijslijst. Het publieke assortiment blijft op de oude master tot vrijgave. '+ 
 'Bij gelijke batterijcapaciteit kan het omvormervermogen en de prijs verschillen.</p>'+
 '<p class="warn">Alle 14: technische HOLD · standaardinstallatie inbegrepen in alle 14 prijzen · Odoo-SKU nog niet gekoppeld · geen checkout of aanvraag</p>'+
 '<section class="card"><h2>Controleer één exacte variant</h2><div class="form">'+
 '<label class="field">1. Fase<select id="phase"><option value="">Selecteer fase</option><option value="single">1 fase</option><option value="three">3 fasen</option></select></label>'+
 '<label class="field">2. BAT-Q9-capaciteit<select id="capacity" disabled><option value="">Selecteer eerst fase</option></select></label>'+
 '<label class="field">3. Omvormer<select id="power" disabled><option value="">Selecteer eerst capaciteit</option></select></label>'+
 '</div><div class="total" id="amount" aria-live="polite">—</div>'+
 '<p id="selection" aria-live="polite">Selecteer alle drie de kenmerken voor een exacte prijs.</p>'+
 '<p class="warn">Getoond bedrag incl. 21% btw. Standaardinstallatie inbegrepen. Technische leverbaarheid moet nog worden bevestigd.</p></section>'+
 '<section class="card"><h2>Alle veertien omvormer- en batterijcombinaties</h2>'+
 '<div class="table-wrap" role="region" aria-label="Ivo SKU-prijsmatrix" tabindex="0">'+
 '<table><thead><tr><th>Fase</th><th>Opslag</th><th>Exact omvormermodel</th><th>Modules</th><th>SKU-voorstel</th><th>Consumentenprijs incl. btw</th><th>Techniek</th></tr></thead>'+
 '<tbody>'+rows+'</tbody></table></div>'+
 '<p>Geen inkoopprijzen, winstmarges of vertrouwelijke leverancierskosten in deze review.</p></section>'+
 '<section class="card"><h2>Volledige combinatiematrix · 126 kandidaten</h2>'+
 '<p>14 combinaties met Ivo-prijs inclusief btw en standaardinstallatie. 112 combinaties zonder bekende prijs; geen enkele combinatie is hiermee technisch goedgekeurd.</p>'+
 '<div class="table-wrap" role="region" aria-label="Alle mogelijke combinaties en bekende bedragen" tabindex="0">'+
 '<table><thead><tr><th>Fase</th><th>Opslag</th><th>Omvormer</th><th>Modules</th><th>Bruto consumentenprijs</th><th>Status</th></tr></thead>'+
 '<tbody>'+allCandidateRows+'</tbody></table></div></section>'+
 '</main><script>'+
 '(function(){const rows='+JSON.stringify(data).replaceAll('<','\\u003c')+';'+
 'const phase=document.getElementById("phase"),capacity=document.getElementById("capacity"),power=document.getElementById("power");'+
 'const amount=document.getElementById("amount"),summary=document.getElementById("selection");'+
 'const money=n=>new Intl.NumberFormat("nl-NL",{style:"currency",currency:"EUR"}).format(n/100);'+
 'const setOptions=(node,placeholder,items)=>{node.replaceChildren(new Option(placeholder,""));items.forEach(x=>node.add(new Option(x.label,x.value)));};'+
 'const reset=()=>{amount.textContent="—";summary.textContent="Selecteer alle drie de kenmerken voor een exacte prijs.";};'+
 'phase.addEventListener("change",()=>{reset();const counts=[...new Set(rows.filter(r=>r.phase===phase.value).map(r=>r.count))].sort((a,b)=>a-b);'+
 'setOptions(capacity,"Selecteer capaciteit",counts.map(n=>({label:n*9+" kWh · "+n+" BAT-Q9",value:String(n)})));capacity.disabled=!phase.value;'+
 'setOptions(power,"Selecteer eerst capaciteit",[]);power.disabled=true;});'+
 'capacity.addEventListener("change",()=>{reset();const options=rows.filter(r=>r.phase===phase.value&&String(r.count)===capacity.value);'+
 'setOptions(power,"Kies exact omvormermodel",options.map(r=>({label:r.power+" kW · "+r.model,value:r.sku})));power.disabled=!capacity.value;});'+
 'power.addEventListener("change",()=>{const p=rows.find(r=>r.sku===power.value);if(!p){reset();return;}'+
 'amount.textContent=money(p.incVatCents);summary.textContent=p.sku+" · "+p.model+" · "+p.nominal.toLocaleString("nl-NL")+'+
 '" kWh nominaal · "+p.usable.toLocaleString("nl-NL")+" kWh bruikbaar";});'+
 '})();</script></body></html>';
}
if(process.argv[1] && fileURLToPath(import.meta.url)===process.argv[1]){
 await mkdir(resolve(root,'test-results/ivo-assortment-review'),{recursive:true});
 await writeFile(REVIEW_FILE,ivoReviewHtml(),'utf8');
 console.log('Private noindex Ivo 14-SKU review written under test-results; public site untouched.');
}
