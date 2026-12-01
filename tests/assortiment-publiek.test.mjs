import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {OFFERED_PACKAGES,STAGED_PACKAGES,configuration} from '../src/configurator-model.mjs';
import {priceForSku,euro} from '../src/assortment-prices.mjs';
import {IVO_PUBLIC_CATALOG} from '../src/catalog-release.mjs';
import {IVO_CANDIDATES,IVO_RETIRED_SKUS} from '../src/ivo-assortment-review.mjs';
const root=resolve(import.meta.dirname,'..');
const load=path=>readFile(resolve(root,path),'utf8');

test('public discovery renders twelve BAT-Q9 configurations while five remain installer-reference baseline',async()=>{
 const [home,quote,models]=await Promise.all([load('dist/index.html'),load('dist/offerte/index.html'),load('dist/modellen/index.html')]);
 assert.equal(OFFERED_PACKAGES.length,5,'previous five technical reference combinations retained');
 assert.equal(STAGED_PACKAGES.length,12,'twelve owner-approved consumer SKU records');
 if(IVO_PUBLIC_CATALOG){
  assert.equal((home.match(/class="package-option"/g)||[]).length,14);
  assert.equal((models.match(/data-sku="HYX-AUR-/g)||[]).length,14);
  for(const p of IVO_CANDIDATES){
    assert.ok(home.includes('data-sku="'+p.sku+'"'),p.sku+' homepage card');
    assert.ok(models.includes('data-sku="'+p.sku+'"'),p.sku+' comparison listing');
    assert.ok(home.includes(euro(p.incVatCents)),p.sku+' approved price');
  }
  for(const sku of IVO_RETIRED_SKUS)assert.ok(!home.includes('data-sku="'+sku+'"'));
 }else{
 assert.equal((home.match(/class="package-option"/g)||[]).length,12);
 assert.equal((models.match(/id="staging-twaalf-pakketten"/g)||[]).length,1);
 assert.equal((models.match(/<tbody>\s*<tr>/g)||[]).length>0,true);
 assert.match(home,/id="module-count" type="range" min="1" max="6"/);
 for(const x of STAGED_PACKAGES){
   assert.ok(home.includes('data-phase="'+x.phase+'" data-count="'+x.count+'"'));
   assert.ok(models.includes(x.sku),x.sku+' comparison listing');
   assert.ok(home.includes(euro(priceForSku(x.sku).incVatCents)),x.sku+' approved price');
   assert.equal(configuration(x.phase,x.count,{includePending:true}).sku,x.sku);
 }
 }
 assert.ok((quote.match(/<option value="[1-6]"/g)||[]).length >= (IVO_PUBLIC_CATALOG?3:6), 'Static HTML provides valid baseline; inverter-aware browser populates the exact six-module phase options');
 assert.match(home,/index, follow, max-image-preview:large/,'public page indexable');
 assert.match(home,/technische vrijgave vereist|technische beoordeling|technische controle/i);
 assert.match(quote,/id="moduleType" name="moduleType" value="9"/);
 assert.doesNotMatch(quote,/<option value="7">/);
 assert.doesNotMatch(home,/name="module-type"/);
});

test('public pages disclose only owner-approved prices, not private cost/purchase values',async()=>{
 const [home,quote]=await Promise.all([load('dist/index.html'),load('dist/offerte/index.html')]);
 for(const raw of ['€ 2.450,00','€ 2.964,50'])assert.ok(!home.includes(raw)&&!quote.includes(raw));
 assert.match(home,/standaardinstallatie/);
 assert.match(quote,/standaardinstallatie/);
});

test('all generated public descriptions stay within the twelve-SKU scope without stale five-package claims',async()=>{
 const paths=['index.html','modellen/index.html','offerte/index.html',
   'kennis/hoeveel-kwh-nodig/index.html','kennis/uitbreiden/index.html','kennis/garantie/index.html'];
 const pages=await Promise.all(paths.map(load));
 for(let i=0;i<paths.length;i++){
   const html=pages[i];
   assert.doesNotMatch(html,/wij bieden vijf BAT-Q9-pakketten|Ons aanbod is beperkt tot vijf BAT-Q9-pakketten|Vijf pakketten in ons aanbod/i,
     paths[i]+' must not claim the old five-SKU catalog');
 }
 const sizing=pages[3];
 assert.match(sizing,IVO_PUBLIC_CATALOG?/14 (?:aangeboden )?BAT-Q9-configuraties/:/Twaalf BAT-Q9-configuraties/);
 assert.match(sizing,IVO_PUBLIC_CATALOG?/9 tot 54 kWh/:/9, 18, 27, 36, 45 en 54 kWh/);
 assert.doesNotMatch(sizing,/1 fase met 5 kW omvormer: 9 of 18 kWh\. 3 fasen met 10 kW omvormer: 9, 18 of 27 kWh\./);
 assert.match(pages[0],/technische (?:controle|beoordeling|vrijgave)/i);
});
