/**
 * 14-SKU guarded preview. No HTML pricing/selection is inferred from count alone.
 * This module is only imported by the explicitly flagged isolated CI build.
 */
import {IVO_CANDIDATES,findIvoSku,findIvoVariants} from './ivo-assortment-review.mjs';
import {euro} from './assortment-prices.mjs';

export function initIvoConfigurator({onChange,publicMode=false}){
 const $=s=>document.querySelector(s);
 const $$=s=>[...document.querySelectorAll(s)];
 document.documentElement.classList.add('aura-ivo-preview','aura-twelve-preview');
 const overview=$('.package-options'),slider=$('#module-count');
 const phaseButtons=$$('input[name="offer-phase"]');
 const control=document.createElement('div');
 control.className='ivo-inverter-picker';
 control.innerHTML='<label for="ivo-inverter-select">3. Kies het exacte omvormermodel</label><select id="ivo-inverter-select" aria-describedby="ivo-inverter-help"><option value="">Selecteer je omvormer</option></select><p id="ivo-inverter-help">Het vermogen (kW) bepaalt niet de opslag (kWh). Verschillende omvormers kunnen een andere pakketprijs hebben.</p>';
 $('.count-control')?.after(control);
 const phaseLabels=$('.module-option em');
 if(phaseLabels[0])phaseLabels[0].textContent='5 kW · HSA2';
 if(phaseLabels[1])phaseLabels[1].textContent='5–30 kW · HTA2';
 const helper=$('#module-help');
 if(helper)helper.textContent='1 fase: 9 of 18 kWh bij 5 kW. 3 fasen: 9 tot 54 kWh met meerdere exacte omvormervermogens. Elk systeem vereist technische controle.';
 const cta=$('.config-cta[data-open-lead]');
 if(cta&&!publicMode){cta.textContent='Preview · aanvragen nog uitgeschakeld';cta.classList.add('ivo-review-disabled-cta');}
 const inverterSelect=$('#ivo-inverter-select');
 const price=document.createElement('p');
 price.id='selected-system-price';price.className='staged-price-detail';
 price.setAttribute('aria-live','polite');
 $('.config-preview .capacity-result')?.after(price);
 const hero=$('.hero-description');
 if(hero)hero.textContent='HYXI AURA met BAT-Q9-opslag van 9 tot circa 54 kWh. Kies fase, capaciteit én omvormervermogen. Veertien consumentenprijzen zijn inclusief 21% btw en standaardinstallatie. Technische geschiktheid wordt per opstelling bevestigd.';
 const heading=$('#package-overview-title');
 if(heading)heading.textContent='14 systeemvarianten. Kies de omvormer die bij je past.';
 const overviewText=$('.package-overview-head>p');
 if(overviewText)overviewText.textContent='Veertien BAT-Q9-pakketten met een eigen omvormerkeuze en inclusief standaardinstallatie. Wij controleren de technische geschiktheid tijdens het advies.';
 const snap=$('.hero-snapshot');
 if(snap){const spans=snap.querySelectorAll('span');if(spans[0])spans[0].textContent='14 geprijsde varianten';if(spans[1])spans[1].textContent='9–54 kWh';}
 if(overview){
  overview.setAttribute('aria-label','Veertien BAT-Q9 pakketten met exacte omvormer en prijs');
  overview.replaceChildren();
  for(const phase of ['single','three']){
   const head=document.createElement('h4');head.className='package-phase-heading';
   head.textContent=phase==='single'?'1 fase · HSA2':'3 fasen · HTA2';
   overview.append(head);
   for(const p of IVO_CANDIDATES.filter(p=>p.phase===phase)){
    const card=document.createElement('button');card.type='button';
    card.className='package-option';card.dataset.sku=p.sku;
    card.dataset.phase=p.phase;card.dataset.count=String(p.count);
    card.dataset.inverterKw=String(p.inverterKw);
    card.setAttribute('aria-pressed','false');
    const label=document.createElement('span');label.textContent=p.phaseLabel;
    const capacity=document.createElement('strong');capacity.textContent=p.advertisedKwh+' kWh';
    const details=document.createElement('small');details.textContent=p.inverterKw+' kW · '+p.inverterModelReference+' · '+p.count+'× BAT-Q9';
    const amount=document.createElement('small');amount.className='package-list-price';
    amount.textContent=euro(p.incVatCents)+' incl. 21% btw + standaardinstallatie';
    card.append(label,capacity,details,amount);
    card.addEventListener('click',()=>{
     const radio=phaseButtons.find(el=>el.value===p.phase);
     if(radio)radio.checked=true;
     slider.value=String(p.count);
     updateOptions(p.sku);
     render();
    });
    overview.append(card);
   }
  }
 }
 let selected=null;
 const phaseValue=()=>phaseButtons.find(el=>el.checked)?.value||'single';
 const selectedCount=()=>Number(slider.value);
 function updateOptions(preferredSku=''){
  const phase=phaseValue();
  slider.max=phase==='single'?'2':'6';
  if(Number(slider.value)>Number(slider.max))slider.value=slider.max;
  const count=selectedCount();
  const options=findIvoVariants(phase,count);
  inverterSelect.replaceChildren(new Option('Kies een exact omvormermodel',''));
  for(const p of options)inverterSelect.add(new Option(p.inverterKw+' kW · '+p.inverterModelReference,p.sku));
  // Do not auto-select the first inverter: two products may share kWh.
  inverterSelect.value=options.some(p=>p.sku===preferredSku)?preferredSku:'';
 }
 function render(){
  const phase=phaseValue(),count=selectedCount();
  selected=inverterSelect.value?findIvoSku(inverterSelect.value):null;
  if(selected && (selected.phase!==phase||selected.count!==count))selected=null;
  const txt=count*9+' kWh · '+count+(count===1?' module':' modules');
  $('#module-count-label').textContent=txt;
  slider.setAttribute('aria-valuetext',txt);
  slider.style.setProperty('--range-progress',((count-1)*100/Math.max(1,Number(slider.max)-1))+'%');
  $('#offer-capacity-ticks')?.replaceChildren(...Array.from({length:Number(slider.max)},(_,i)=>{
   const tick=document.createElement('span');tick.textContent=(i+1)*9+' kWh';return tick;
  }));
  $('#nominal-capacity').textContent=(9.04*count).toLocaleString('nl-NL',{maximumFractionDigits:2});
  $('#usable-capacity').textContent=(8.6*count).toLocaleString('nl-NL',{maximumFractionDigits:1})+' kWh';
  $('#stack-count').textContent=count+'× BAT-Q9';
  $('#offer-preview-label').textContent=(phase==='single'?'1 fase':'3 fasen')+(selected?' · '+selected.inverterKw+' kW':' · omvormer kiezen');
  $('#offer-inverter').textContent=selected?selected.inverterModelReference+' · '+selected.inverterKw+' kW · technische controle vereist':'Kies een omvormer voor de exacte pakketprijs';
  const stack=$('#stack-modules');
  while(stack.children.length>count)stack.lastElementChild.remove();
  while(stack.children.length<count){const module=document.createElement('div');module.className='stack-module';stack.append(module);}
  price.textContent=selected?'Pakketprijs: '+euro(selected.incVatCents)+' incl. 21% btw en standaardinstallatie. '+selected.sku+(publicMode?' · Technische controle en leverbaarheid worden vooraf bevestigd.':' · TECHNISCHE HOLD.') : 'Kies het exacte omvormermodel om de bijbehorende pakketprijs te bekijken.';
  $('#form-configuration').textContent=selected?selected.phaseLabel+' · '+selected.advertisedKwh+' kWh · '+selected.inverterKw+' kW · '+selected.sku:'Selecteer eerst je omvormermodel';
  for(const item of $$('.package-option'))item.setAttribute('aria-pressed',String(item.dataset.sku===selected?.sku));
  const buttons=$$('[data-open-lead]');
  // Product review is not an allowed public lead submission.
  for(const button of buttons){
    if(publicMode)continue;
    button.setAttribute('aria-disabled','true');
    button.setAttribute('title','14-pakkettenreview: geen aanvragen tot technische en Odoo-vrijgave');
  }
  onChange(selected);
 }
 phaseButtons.forEach(radio=>radio.addEventListener('change',()=>{updateOptions();render();}));
 slider.addEventListener('input',()=>{updateOptions();render();});
 inverterSelect.addEventListener('change',render);
 updateOptions();
 render();
 return {current:()=>selected};
}
