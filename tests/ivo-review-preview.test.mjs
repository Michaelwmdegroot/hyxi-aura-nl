import test from 'node:test';
import assert from 'node:assert/strict';
import {ivoReviewHtml} from '../scripts/ivo-build-review.mjs';
import {IVO_CANDIDATES} from '../src/ivo-assortment-2026-11-30.mjs';

test('private review HTML contains 14 exact SKU/price combinations, no supplier data and no publication',()=>{
 const html=ivoReviewHtml();
 assert.match(html,/<meta name="robots" content="noindex,nofollow,noarchive">/);
 assert.equal((html.match(/<tr data-sku=/g)||[]).length,14);
 assert.equal((html.match(/<tr data-candidate=/g)||[]).length,126);
 assert.equal((html.match(/data-priced="yes"/g)||[]).length,14);
 assert.equal((html.match(/data-priced="no"/g)||[]).length,112);
 assert.match(html,/Prijs ontbreekt/);
 assert.doesNotMatch(html,/<form\b|\/api\/leads|googletagmanager|gtag\(|data-open-lead/);
 assert.doesNotMatch(html,/inkoopprijs:|inkoopkosten:|brutomarge:|supplierCost|purchasePrice/i);
 assert.match(html,/standaardinstallatie inbegrepen/i);
 assert.match(html,/technische HOLD/i);
 for(const p of IVO_CANDIDATES){
   assert.match(html,new RegExp('data-sku="'+p.sku+'"'));
   assert.ok(html.includes(p.inverterModelReference));
   assert.ok(html.includes('€'),p.sku+' gross consumer price visible');
 }
 assert.ok(html.includes('HYX-AUR-54-200-3'));
 assert.ok(html.includes('HYX-AUR-54-300-3'));
 assert.ok(!html.includes('HYX-AUR-54-100-3'),'old configuration cannot silently appear in new review');
});
