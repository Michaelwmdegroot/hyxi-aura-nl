/** Public portfolio comparison, preserving explicit technical-review status of seven candidates. */
import {PACKAGE_CANDIDATES} from './assortment-registry.mjs';
import { IVO_PUBLIC_CATALOG } from './catalog-release.mjs';
import {priceForSku,euro} from './assortment-prices.mjs';
if(true && document.body.classList.contains('topic-guide')){
  const anchor=document.querySelector('.topic-notice');
  if(!IVO_PUBLIC_CATALOG && import.meta.env.VITE_AURA_IVO_FOURTEEN !== 'true' && anchor && location.pathname==='/modellen/' && !document.getElementById('staging-twaalf-pakketten')){
    const section=document.createElement('section');
    section.className='section topic-anchor';
    section.id='staging-twaalf-pakketten';
    const title=document.createElement('h2');
    title.textContent='Twaalf BAT-Q9-configuraties';
    const note=document.createElement('p');
    note.textContent='De SKU’s en de twaalf bedragen zijn commercieel goedgekeurd. Zeven extra configuraties wachten nog op technische vrijgave; standaardinstallatie is inbegrepen in de goedgekeurde prijzen. Extra werkzaamheden zijn afhankelijk van de installatiecheck; definitieve leverbaarheid blijft onbevestigd.';
    const frame=document.createElement('div');frame.className='table-wrap';frame.setAttribute('role','region');
    frame.setAttribute('aria-label','Twaalf configuraties, technische vrijgavestatus');frame.tabIndex=0;
    const table=document.createElement('table');table.className='compare-table';
    const caption=document.createElement('caption');caption.textContent='BAT-Q9 systeemconfiguraties; voorlopig fabrikantdocument V2.1';
    table.append(caption);
    const thead=document.createElement('thead'),header=document.createElement('tr');
    for(const label of ['SKU','Fase','Omvormer','Modules','Nominaal','Bruikbaar','Batterijgewicht','Prijs incl. btw + standaardinstallatie','Status']){
      const cell=document.createElement('th');cell.scope='col';cell.textContent=label;header.append(cell);
    }
    thead.append(header);table.append(thead);
    const body=document.createElement('tbody');
    for(const p of PACKAGE_CANDIDATES){
      const row=document.createElement('tr');
      const vals=[p.sku,p.phaseLabel,p.inverterKw+' kW',p.count+' × BAT-Q9',p.nominal.toLocaleString('nl-NL')+' kWh',
      p.usable.toLocaleString('nl-NL')+' kWh',p.moduleWeightKg+' kg',euro(priceForSku(p.sku).incVatCents),
      p.assortmentStatus==='new_candidate'?'Technische controle vereist':'Bestaande referentie'];
      for(const val of vals){const cell=document.createElement('td');cell.textContent=val;row.append(cell);}
      body.append(row);
    }
    table.append(body);frame.append(table);section.append(title,note,frame);
    anchor.after(section);
  }
}
