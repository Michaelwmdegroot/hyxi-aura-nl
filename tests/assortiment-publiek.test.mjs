import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {OFFERED_PACKAGES,STAGED_PACKAGES,configuration} from '../src/configurator-model.mjs';
import {priceForSku,euro} from '../src/assortment-prices.mjs';
const root=resolve(import.meta.dirname,'..');
const load=path=>readFile(resolve(root,path),'utf8');

test('public discovery renders twelve BAT-Q9 configurations while five remain installer-reference baseline',async()=>{
 const [home,quote,models]=await Promise.all([load('dist/index.html'),load('dist/offerte/index.html'),load('dist/modellen/index.html')]);
 assert.equal(OFFERED_PACKAGES.length,5,'previous five technical reference combinations retained');
 assert.equal(STAGED_PACKAGES.length,12,'twelve owner-approved consumer SKU records');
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
 assert.equal((quote.match(/<option value="[1-6]"/g)||[]).length,6);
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
