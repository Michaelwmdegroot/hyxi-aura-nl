// Standalone quote intake. Personal data stays in form memory; never in URL/storage/analytics.
import '../src/ads-consent.mjs';
import {configuration} from '../src/configurator-model.mjs';
import {suggestCapacity} from '../src/capacity-suggestion.mjs';
import {priceForSku,euro} from '../src/assortment-prices.mjs';
import {IVO_CANDIDATES,findIvoSku} from '../src/ivo-assortment-review.mjs';
// All twelve SKUs may be requested for non-binding advice; final installation suitability is checked first.
import { IVO_PUBLIC_CATALOG } from '../src/catalog-release.mjs';
import { IVO_MASTER_ID } from '../src/ivo-assortment-review.mjs';
const previewIvo=IVO_PUBLIC_CATALOG || import.meta.env.VITE_AURA_IVO_FOURTEEN === 'true';
const previewTwelve=!previewIvo;
import { getCampaignAttribution } from '../src/campaign-attribution.mjs';
import { createConversionReference, publishAcceptedLeadSignal } from '../src/lead-conversion-signal.mjs';
const $ = id => document.getElementById(id);
const form = $('quoteForm'),button=$('submitQuote');
let config=null,configPromise=null,submitting=false,complete=false,key=null,conversionRef=null;
let ivoSelected=null;
let ivoInverterSelect=null;
let capacityChosen=false;
function selection(){
  if(previewIvo){renderIvoSelection();return;}
  const offeredPhase=$('phase').value==='three'?'three':'single';
  const countField=$('moduleCount');
  for(const option of countField.options){
    const count=Number(option.value);
    option.disabled=!previewTwelve && count===3 && offeredPhase!=='three';
    if(count>3) option.disabled=!previewTwelve;
  }
  if(countField.selectedOptions[0]?.disabled) countField.value='2';
  const count=Number(countField.value);
  $('offerPhase').value=offeredPhase;
  const phaseName=offeredPhase==='three'?'3 fasen':'1 fase';
  const inverter=offeredPhase==='three'?'10 kW':'5 kW';
  const packageChoice=configuration(offeredPhase,count,{includePending:previewTwelve});
  const nominal=packageChoice.nominal.toLocaleString('nl-NL',{minimumFractionDigits:2,maximumFractionDigits:2});
  const phaseUnknown=$('phase').value==='unknown';
  $('selectionLabel').textContent=(phaseUnknown?'Voorlopige keuze, aansluiting nog controleren · ':'')+phaseName+' · '+inverter+' omvormer · '+nominal+' kWh · '+count+' × BAT-Q9 · '+packageChoice.sku+' · back-up inbegrepen'+(packageChoice.assortmentStatus==='new_candidate'?' · technische vrijgave vereist':'');
  if(previewTwelve){
    let priceDetail=$('selectionPrice');
    if(!priceDetail){
      priceDetail=document.createElement('p');
      priceDetail.id='selectionPrice';
      priceDetail.className='selection-price';
      priceDetail.setAttribute('aria-live','polite');
      $('selectionLabel').after(priceDetail);
    }
    priceDetail.textContent='Prijs inclusief 21% btw en standaardinstallatie: '+euro(priceForSku(packageChoice.sku).incVatCents)+'. Eventueel meerwerk na schouw in overleg.';
  }
}
function renderIvoSelection(){
  const phase=$('phase').value;
  const count=Number($('moduleCount').value);
  const phaseKey=phase==='single'||phase==='three'?phase:null;
  if($('offerPhase'))$('offerPhase').value=phaseKey||'single';
  const matches=IVO_CANDIDATES.filter(p=>p.phase===phaseKey&&p.count===count);
  ivoSelected=matches.find(p=>p.sku===ivoInverterSelect?.value)||null;
  const label=$('selectionLabel');
  if(label)label.textContent=ivoSelected?
    ivoSelected.phaseLabel+' · '+ivoSelected.advertisedKwh+' kWh · '+ivoSelected.inverterModelReference+' · '+ivoSelected.sku+(IVO_PUBLIC_CATALOG?' · technische controle vereist':' · TECHNISCHE HOLD'):
    'Selecteer fase, capaciteit én exact omvormermodel voor de juiste productprijs.';
  let price=$('selectionPrice');
  if(!price){
    price=document.createElement('p');price.id='selectionPrice';
    price.className='selection-price';price.setAttribute('aria-live','polite');
    label?.after(price);
  }
  price.textContent=ivoSelected?'Prijs inclusief 21% btw en standaardinstallatie: '+euro(ivoSelected.incVatCents)+'. Technische geschiktheid moet nog worden bevestigd.':
    'Nog geen prijs geselecteerd; er is geen automatische standaardomvormer.';
}
function refreshIvoOptions(resetCount=false){
  if(!previewIvo)return;
  const phase=$('phase').value;
  const options=IVO_CANDIDATES.filter(p=>p.phase===phase);
  const countSelect=$('moduleCount');
  const current=resetCount?'':countSelect.value;
  countSelect.replaceChildren(new Option(phase==='single'||phase==='three'?'Kies opslagcapaciteit':'Selecteer eerst 1 of 3 fasen',''));
  const counts=[...new Set(options.map(p=>p.count))].sort((a,b)=>a-b);
  for(const n of counts)countSelect.add(new Option(n*9+' kWh · '+n+' BAT-Q9',String(n)));
  countSelect.disabled=counts.length===0;
  countSelect.value=counts.includes(Number(current))?current:'';
  const inverters=options.filter(p=>String(p.count)===countSelect.value);
  ivoInverterSelect.replaceChildren(new Option('Kies een exact omvormermodel',''));
  for(const p of inverters)ivoInverterSelect.add(new Option(p.inverterKw+' kW · '+p.inverterModelReference,p.sku));
  ivoInverterSelect.disabled=inverters.length===0;
  if(IVO_PUBLIC_CATALOG&&inverters.length===1)ivoInverterSelect.value=inverters[0].sku;
  renderIvoSelection();
}
function mountIvoQuoteReview(){
  const control=document.createElement('div');control.className='field';
  const label=document.createElement('label');label.htmlFor='ivoInverter';label.textContent='Omvormer · exact model';
  ivoInverterSelect=document.createElement('select');ivoInverterSelect.id='ivoInverter';
  ivoInverterSelect.name='ivoInverter';ivoInverterSelect.required=true;
  control.append(label,ivoInverterSelect);
  $('moduleCount').closest('.field')?.after(control);
  const warning=document.createElement('p');warning.className='selection-price';
  warning.textContent=IVO_PUBLIC_CATALOG?'Vrijblijvende aanvraag: technische geschiktheid en leverbaarheid worden gecontroleerd. Eventueel meerwerk na schouw.':'INTERNE REVIEW: 14 producten en bedragen inclusief standaardinstallatie. Geen definitieve offertes of aanvragen mogelijk zolang technische vrijgave en SKU/Odoo-mapping HOLD zijn.';
  $('selectionLabel').before(warning);
  if(!IVO_PUBLIC_CATALOG){
    $('submitQuote').disabled=true;
    $('submitQuote').setAttribute('aria-disabled','true');
    $('submitQuote').title='Nieuwe catalogus in review: aanvragen niet vrijgegeven';
  }
  $('phase').addEventListener('change',()=>refreshIvoOptions(true));
  $('moduleCount').addEventListener('change',()=>refreshIvoOptions(false));
  ivoInverterSelect.addEventListener('change',renderIvoSelection);
  refreshIvoOptions(true);
}
function error(message,withFallback=false){
  $('quoteError').textContent=message;$('quoteError').hidden=false;
  $('quoteFallback').hidden=!withFallback;
}
function clearError(){$('quoteError').textContent='';$('quoteError').hidden=true;$('quoteFallback').hidden=true;}
function setBusy(value){
  submitting=value;button.disabled=value;
  button.setAttribute('aria-busy',String(value));
  button.firstChild.textContent=value?'Aanvraag wordt verwerkt… ':'Verstuur mijn vrijblijvende aanvraag ';
}
async function loadConfig(force=false){
  if(configPromise&&!force)return configPromise;
  configPromise=fetch('/api/config',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(10000)})
    .then(async response=>{
      if(!response.ok)throw new Error('Configuration unavailable');
      const result=await response.json();
      if(typeof result?.csrfToken!=='string'||typeof result?.leadEnabled!=='boolean')throw new Error('Invalid configuration');
      config=result;return config;
    })
    .catch(()=>{config=null;return null;})
    .finally(()=>{configPromise=null;});
  return configPromise;
}
function payload(){
  const data=new FormData(form);
  const usage=data.get('annualUsage')?.toString().trim()||'';
  const attribution=getCampaignAttribution(window);
  const body={
    intent:'quote',
    fullName:String(data.get('fullName')||'').trim(),
    email:String(data.get('email')||'').trim(),
    phone:String(data.get('phone')||'').trim(),
    city:String(data.get('city')||'').trim(),
    ...(data.has('streetAddress')?{streetAddress:String(data.get('streetAddress')||'').trim()}:{}),
    postcode:String(data.get('postcode')||'').trim(),
    consent:$('consent').checked,
    website:String(data.get('website')||''),
    profile:{
      solar:String(data.get('solar')||''),
      annualUsage:usage?Number(usage):null,
      goal:String(data.get('goal')||''),
      phase:String(data.get('phase')||''),
      moduleType:9,
      moduleCount:Number(data.get('moduleCount')),
      offerPhase:$('offerPhase').value,
      ...(previewIvo && ivoSelected?{
        ...(IVO_PUBLIC_CATALOG?{catalogVersion:IVO_MASTER_ID}:{}),
        selectedSku:ivoSelected.sku,inverterKw:ivoSelected.inverterKw,
        inverterModelReference:ivoSelected.inverterModelReference,
      }:{}),
    },
  };
  const details=String(data.get('projectDetails')||'').trim();
  if(details)body.projectDetails=details;
  if(Object.keys(attribution).length)body.attribution=attribution;
  return body;
}
form.addEventListener('input',()=>{if(!submitting){key=null;conversionRef=null;clearError();}});
if(previewIvo){
  mountIvoQuoteReview();
}
if(previewTwelve){
  const select=$('moduleCount');
  for(let count=4;count<=6;count++){
    if(select.querySelector('option[value="'+count+'"]'))continue;
    const option=document.createElement('option');
    option.value=String(count);
    option.textContent=(count*9)+' kWh · '+count+' modules · technische controle vereist';
    select.append(option);
  }
  const hint=document.querySelector('.field-hint');
  if(hint)hint.textContent='Kies uit zes opslagcapaciteiten per fase. Voor zeven nieuwe combinaties bevestigt de installateur de technische uitvoerbaarheid voordat een definitieve offerte wordt aangeboden. Alle prijzen zijn inclusief 21% btw en standaardinstallatie; eventuele extra werkzaamheden worden na een installatiecheck besproken.';
}
const preset=new URLSearchParams(location.search);
// Legacy BAT-Q7 and 4-6-module URLs are deliberately not accepted as offers.
// Only anonymous, allowlisted installation-check answers may be prefilled.
let prefilled=false;
for(const [field,allowed] of Object.entries({solar:['yes','planned','no'],phase:['single','three','unknown'],goal:['solar','prices','backup','unsure']})){
  const value=preset.get(field);
  if(value!==null && allowed.includes(value)){$(field).value=value;prefilled=true;}
}
// Build the phase-specific options before applying a validated old deep-link capacity.
// A select cannot accept a value for an option that has not been mounted yet.
if(previewIvo)refreshIvoOptions(false);
if(preset.get('moduleType')==='9' && ((previewTwelve||IVO_PUBLIC_CATALOG)?/^[1-6]$/:/^[1-3]$/).test(preset.get('moduleCount')||'')){
  const count=Number(preset.get('moduleCount'));
  if(previewTwelve || IVO_PUBLIC_CATALOG || count<=2 || $('phase').value==='three')$('moduleCount').value=String(count);
}
if(previewIvo)refreshIvoOptions(false);
if(IVO_PUBLIC_CATALOG&&preset.has('sku')){
 const product=findIvoSku(preset.get('sku'));
 if(product){
  $('phase').value=product.phase;refreshIvoOptions(true);
  $('moduleCount').value=String(product.count);refreshIvoOptions(false);
  ivoInverterSelect.value=product.sku;renderIvoSelection();prefilled=true;
 }
}
if(prefilled)$('check-prefill-note').hidden=false;
// Preserve explicit package selections from a link and from the visitor.
capacityChosen = (preset.get('moduleType')==='9' && /^[1-6]$/.test(preset.get('moduleCount')||'')) ||
  (IVO_PUBLIC_CATALOG && Boolean(findIvoSku(preset.get('sku'))));
function updateCapacitySuggestion(){
  const hint=$('capacitySuggestion');
  if(!hint || !IVO_PUBLIC_CATALOG)return;
  const phase=$('phase').value;
  const annual=Number($('annualUsage').value);
  const suggestion=suggestCapacity(annual,phase,IVO_CANDIDATES);
  hint.hidden=!suggestion;
  if(!suggestion){hint.textContent='';return;}
  hint.textContent='Voorlopige richting: '+suggestion.capacity+' kWh. Gemiddeld dagverbruik: '+
    suggestion.daily.toLocaleString('nl-NL',{minimumFractionDigits:1,maximumFractionDigits:1})+
    ' kWh. Dit is een grove vergelijking; opwek, verbruiksprofiel en installatie bepalen de uiteindelijke keuze.';
  const count=String(suggestion.count);
  if(!capacityChosen && $('moduleCount').value!==count){
    $('moduleCount').value=count;
    refreshIvoOptions(false);
  }
}
$('annualUsage').addEventListener('input',updateCapacitySuggestion);
$('phase').addEventListener('change',updateCapacitySuggestion);
$('moduleCount').addEventListener('change',()=>{capacityChosen=true;});
ivoInverterSelect?.addEventListener('change',()=>{capacityChosen=true;});
updateCapacitySuggestion();
$('phase').addEventListener('change',selection);
$('moduleCount').addEventListener('change',selection);
selection();
form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(submitting||complete)return;
  if(previewIvo&&!IVO_PUBLIC_CATALOG){error('Dit is een afgeschermde productreview; echte aanvragen zijn nog niet vrijgegeven.');return;}
  if(IVO_PUBLIC_CATALOG&&!ivoSelected){error('Kies eerst fase, opslag en exact omvormermodel.');return;}
  clearError();
  if(!form.checkValidity()){form.reportValidity();return;}
  const active=await loadConfig();
  if(!active?.leadEnabled){
    error('Online aanvragen is momenteel niet beschikbaar. Neem rechtstreeks contact op met Thuisbatterij Team.',true);
    return;
  }
  key ||= crypto.randomUUID().replaceAll('-','');
  conversionRef ||= createConversionReference(window);
  setBusy(true);
  try{
    const response=await fetch('/api/leads',{
      method:'POST',credentials:'same-origin',cache:'no-store',
      signal:AbortSignal.timeout(25000),
      headers:{
        'Accept':'application/json','Content-Type':'application/json',
        'X-CSRF-Token':active.csrfToken,'Idempotency-Key':key,
      },
      body:JSON.stringify(payload()),
    });
    let data;
    try{data=await response.json();}catch{data=null;}
    if((response.status===200||response.status===201)&&data?.ok&&/^AURA-[a-f0-9-]{36}$/.test(data.requestId||'')){
      complete=true;
      $('quoteReceipt').textContent=data.requestId;
      publishAcceptedLeadSignal('quote', window, conversionRef);
      form.hidden=true;
      $('quoteResult').hidden=false;
      $('quoteResult').scrollIntoView({behavior:'smooth',block:'start'});
      $('quoteResult').setAttribute('tabindex','-1');
      $('quoteResult').focus({preventScroll:true});
      return;
    }
    if(data?.code==='SESSION_EXPIRED')await loadConfig(true);
    if(data?.code==='REQUEST_CHANGED'){key=null;conversionRef=null;}
    error(data?.message||'Je aanvraag kon niet worden opgeslagen. Probeer opnieuw of neem direct contact op.',[429,503].includes(response.status));
  }catch{
    error('We konden de ontvangst niet bevestigen. Probeer het opnieuw met dezelfde gegevens of neem contact met ons op.',true);
  }finally{setBusy(false);}
});
if(!previewIvo||IVO_PUBLIC_CATALOG)loadConfig().then(ready=>{
  if(ready && !ready.leadEnabled)error('Online aanvragen is tijdelijk niet beschikbaar. Gebruik de contactmogelijkheden hieronder.',true);
});
