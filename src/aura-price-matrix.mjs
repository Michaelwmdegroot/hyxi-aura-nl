import { MATRIX_ROWS, MATRIX_CANDIDATES, IVO_CAPACITY_STEPS_KWH } from './ivo-assortment-review.mjs';
import { euro } from './assortment-prices.mjs';

/** Server-generated, indexable matrix: same exact source as the API. */
export function priceMatrixHtml({interactive=false}={}){
 const headers=IVO_CAPACITY_STEPS_KWH.map(k=>'<th scope="col">'+k+' kWh</th>').join('');
 const rows=MATRIX_ROWS.map(row=>{
   const products=MATRIX_CANDIDATES.filter(p=>p.phase===row.phase&&p.inverterKw===row.kw);
   const cells=products.map(p=>{
     const label=p.phaseLabel+' · '+p.inverterKw+' kW · '+p.advertisedKwh+' kWh · '+euro(p.incVatCents);
     const data=' data-sku="'+p.sku+'" data-phase="'+p.phase+'" data-count="'+p.count+'" data-inverter-kw="'+p.inverterKw+'"';
     const amount=euro(p.incVatCents);
     return '<td>'+ (interactive
       ?'<button class="package-option" type="button" aria-pressed="false" aria-label="'+label+'"'+data+'>'+amount+'</button>'
       :'<a class="aura-matrix-link" aria-label="Vraag advies over '+label+'"'+data+' href="/offerte/?sku='+p.sku+'&amp;phase='+p.phase+'&amp;moduleType=9&amp;moduleCount='+p.count+'">'+amount+'</a>')+'</td>';
   }).join('');
   return '<tr class="'+(row.phase==='single'?'matrix-single':'matrix-three')+'"><th scope="row"><strong>'+(row.phase==='single'?'1 fase':'3 fasen')+' · '+row.kw+' kW</strong><small>'+row.model+'</small></th>'+cells+'</tr>';
 }).join('');
 return '<table class="aura-price-matrix"><caption>Alle 48 pakketprijzen · inclusief 21% btw en standaardinstallatie · Technische controle vereist</caption><thead><tr><th scope="col">Omvormer / opslag</th>'+headers+'</tr></thead><tbody>'+rows+'</tbody></table>';
}
