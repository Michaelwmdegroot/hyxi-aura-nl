import test from 'node:test';
import assert from 'node:assert/strict';
import {IVO_CANDIDATES,IVO_MASTER_ID} from '../src/ivo-assortment-review.mjs';
import {validateIvoSelection,createIvoQuoteReviewSnapshot} from '../src/ivo-selection-review.mjs';

const select=p=>({
 phase:p.phase,count:p.count,inverterKw:p.inverterKw,
 inverterModelReference:p.inverterModelReference,selectedSku:p.sku,
});
test('all fourteen Ivo SKUs resolve exactly, with price-at-selection and unresolved release status',()=>{
 for(const p of IVO_CANDIDATES){
  const selection=select(p);
  assert.equal(validateIvoSelection(selection).product,p,p.sku);
  const review=createIvoQuoteReviewSnapshot(selection);
  assert.equal(review.ok,true);
  assert.equal(review.snapshot.masterId,IVO_MASTER_ID);
  assert.equal(review.snapshot.sku,p.sku);
  assert.equal(review.snapshot.retailInclVatCents,p.incVatCents);
  assert.equal(review.snapshot.retailExVatCents,p.exVatCents);
  assert.equal(review.snapshot.installationScope,'standard_included');
  assert.equal(review.snapshot.technicalRelease,'pending');
  assert.equal(review.snapshot.odooMapping,'NOT_MAPPED');
  assert.equal(review.snapshot.quoteType,'nonbinding_internal_review');
  assert.ok(Object.isFrozen(review.snapshot));
 }
});

test('same phase+count but another inverter cannot be silently re-priced',()=>{
 const eight=IVO_CANDIDATES.find(p=>p.sku==='HYX-AUR-18-080-3');
 const ten=IVO_CANDIDATES.find(p=>p.sku==='HYX-AUR-18-100-3');
 assert.equal(validateIvoSelection({...select(eight),selectedSku:ten.sku}).code,'SKU_CONFIGURATION_MISMATCH');
 const twenty=IVO_CANDIDATES.find(p=>p.sku==='HYX-AUR-54-200-3');
 const thirty=IVO_CANDIDATES.find(p=>p.sku==='HYX-AUR-54-300-3');
 assert.equal(createIvoQuoteReviewSnapshot({...select(twenty),inverterKw:30}).code,'SKU_CONFIGURATION_MISMATCH');
 assert.equal(validateIvoSelection({...select(thirty),inverterModelReference:twenty.inverterModelReference}).code,'SKU_CONFIGURATION_MISMATCH');
 assert.equal(createIvoQuoteReviewSnapshot({...select(ten),count:1}).code,'SKU_CONFIGURATION_MISMATCH');
});

test('missing inverter, retired SKU, BAT-Q7 and forged price are rejected',()=>{
 const product=IVO_CANDIDATES[0];
 assert.equal(validateIvoSelection({phase:'single',count:1}).code,'INVALID_SELECTION');
 assert.equal(validateIvoSelection({...select(product),selectedSku:'HYX-AUR-54-100-3'}).code,'UNKNOWN_SKU');
 assert.equal(validateIvoSelection({...select(product),moduleType:7}).code,'INVALID_SELECTION');
 assert.equal(validateIvoSelection({...select(product),retailInclVatCents:1}).code,'INVALID_SELECTION');
 assert.equal(validateIvoSelection({...select(product),count:7}).code,'INVALID_SELECTION');
});
