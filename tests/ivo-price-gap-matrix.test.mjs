import test from 'node:test';
import assert from 'node:assert/strict';
import {
 INVERTER_MODELS,IVO_ALL_POTENTIAL_COMBINATIONS,IVO_EIGHT_INVERTER_CANDIDATES,
 IVO_14_PRICED,IVO_112_UNPRICED,IVO_34_UNPRICED_PRIORITY,
 IVO_78_UNPRICED_EXPLORATORY
} from '../src/ivo-price-gap-matrix.mjs';
import {IVO_CANDIDATES} from '../src/ivo-assortment-2026-11-30.mjs';

test('matrix matches 10 HSA2 + 11 HTA2 × 1–6 Q9 without claiming hardware compatibility',()=>{
 assert.equal(INVERTER_MODELS.length,21);
 assert.equal(INVERTER_MODELS.filter(x=>x.phase==='single').length,10);
 assert.equal(INVERTER_MODELS.filter(x=>x.phase==='three').length,11);
 assert.equal(IVO_ALL_POTENTIAL_COMBINATIONS.length,126);
 assert.equal(new Set(IVO_ALL_POTENTIAL_COMBINATIONS.map(x=>x.suggestedKey)).size,126);
 assert.equal(IVO_EIGHT_INVERTER_CANDIDATES.length,48);
 assert.equal(IVO_14_PRICED.length,14);
 assert.equal(IVO_112_UNPRICED.length,112);
 assert.equal(IVO_34_UNPRICED_PRIORITY.length,34);
 assert.equal(IVO_78_UNPRICED_EXPLORATORY.length,78);
 assert.ok(IVO_ALL_POTENTIAL_COMBINATIONS.every(x=>x.technicalStatus==='UNVERIFIED'&&x.publicSaleStatus==='HOLD'));
});
test('all 14 Ivo prices attach only to exact phase + module count + inverter model',()=>{
 for(const approved of IVO_CANDIDATES){
  const found=IVO_ALL_POTENTIAL_COMBINATIONS.filter(x=>
    x.phase===approved.phase&&x.count===approved.count&&x.inverterModelReference===approved.inverterModelReference);
  assert.equal(found.length,1,approved.sku);
  assert.equal(found[0].suggestedKey,approved.sku);
  assert.equal(found[0].incVatCents,approved.incVatCents);
  assert.equal(found[0].exVatCents,approved.exVatCents);
  assert.equal(found[0].installationScope,'standard_included');
  assert.equal(found[0].priceSource,'TBT-HYXI-AURA-IVO-14-2026-11-30-REVIEW');
 }
 for(const missing of IVO_112_UNPRICED){
  assert.equal(missing.incVatCents,null);
  assert.equal(missing.exVatCents,null);
  assert.equal(missing.priceSource,null);
  assert.equal(missing.installationScope,'UNKNOWN_UNPRICED');
 }
});
test('no neighbouring inverter or retired old SKU inherits a price',()=>{
 const find=(phase,count,kw)=>IVO_ALL_POTENTIAL_COMBINATIONS.find(x=>x.phase===phase&&x.count===count&&x.inverterKw===kw);
 assert.equal(find('three',1,5).incVatCents,719500);
 assert.equal(find('three',1,10).incVatCents,749500);
 assert.equal(find('three',1,8).incVatCents,null);
 assert.equal(find('three',6,10).incVatCents,null);
 assert.equal(find('three',6,20).incVatCents,1899500);
 assert.equal(find('three',6,30).incVatCents,1979500);
 assert.equal(find('single',6,5).incVatCents,null);
 assert.equal(find('single',1,9.9).incVatCents,null);
 assert.equal(find('three',1,9.9).incVatCents,null);
 assert.notEqual(find('single',1,9.9).suggestedKey,find('single',1,10).suggestedKey);
});
