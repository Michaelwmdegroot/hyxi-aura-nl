import test from 'node:test';
import assert from 'node:assert/strict';
import {MATRIX_ROWS,MATRIX_CANDIDATES,MATRIX_MASTER_ID,IVO_CANDIDATES,IVO_MASTER_ID,findIvoSku} from '../src/ivo-assortment-review.mjs';
import {IVO_CANDIDATES as PREVIOUS,IVO_MASTER_ID as PREVIOUS_ID} from '../src/ivo-assortment-2026-11-30.mjs';
import {IVO_PUBLIC_CATALOG} from '../src/catalog-release.mjs';
import {priceMatrixHtml} from '../src/aura-price-matrix.mjs';
import {euro} from '../src/assortment-prices.mjs';
const priorGross=[
 [6995,8695,10695,12995,15295,17595],
 [7195,8895,10995,13195,15495,17795],
 [7395,9095,11195,13395,15695,17995],
 [7495,9195,11395,13695,15995,18195],
 [7795,9495,11595,13895,16195,18495],
 [8095,9795,11995,14295,16495,18795],
 [8295,9995,12195,14495,16795,18995],
 [8995,10695,12895,15195,17495,19795]
];
const exactNet=old=>Math.round(old*850000/9195);
const exactGross=old=>Math.round(exactNet(old)*121/100);
const approved=priorGross.map(row=>row.map(old=>exactGross(old)/100));
test('v4 owner matrix has 48 exact proportionate amounts, eight powers, and preserved historical SKUs',()=>{
 assert.deepEqual(MATRIX_ROWS.map(r=>r.amounts),approved);
 assert.equal(MATRIX_CANDIDATES.length,48);
 assert.equal(new Set(MATRIX_CANDIDATES.map(p=>p.sku)).size,48);
 assert.equal(MATRIX_CANDIDATES.filter(p=>p.phase==='single').length,6);
 assert.equal(MATRIX_CANDIDATES.filter(p=>p.phase==='three').length,42);
 assert.equal(MATRIX_CANDIDATES.filter(p=>p.count===6).length,8);
 for(const p of MATRIX_CANDIDATES){
  const old=priorGross[MATRIX_ROWS.findIndex(r=>r.phase===p.phase&&r.kw===p.inverterKw)][p.count-1];
  assert.equal(p.incVatCents,exactGross(old));
  assert.equal(p.exVatCents,exactNet(old));
  assert.equal(p.exVatCents,Math.round(p.incVatCents/1.21));
  assert.equal(p.technicalRelease,'pending');
  assert.equal(p.installationScope,'standard_included');
  if(IVO_PUBLIC_CATALOG)assert.equal(findIvoSku(p.sku),p);
 }
 for(const p of PREVIOUS){const v=MATRIX_CANDIDATES.find(v=>v.sku===p.sku);assert.equal(v.incVatCents,exactGross(p.incVatCents/100));}
 assert.equal(MATRIX_MASTER_ID,'TBT-HYXI-AURA-PRICE-2026-12-08-v4.0');
 const ref=MATRIX_CANDIDATES.find(v=>v.sku==='HYX-AUR-18-100-3');
 assert.equal(ref.exVatCents,850000);assert.equal(ref.incVatCents,1028500);
 assert.notEqual(MATRIX_MASTER_ID,PREVIOUS_ID);
 assert.equal(IVO_MASTER_ID,IVO_PUBLIC_CATALOG?MATRIX_MASTER_ID:PREVIOUS_ID);
 assert.equal(IVO_CANDIDATES.length,IVO_PUBLIC_CATALOG?48:14);
});
test('static price matrix has exactly eight rows and each cell contains its exact SKU and amount',()=>{
 for(const interactive of [true,false]){
  const html=priceMatrixHtml({interactive});
  assert.equal((html.match(/<tr class="matrix-/g)||[]).length,8);
  assert.equal((html.match(/data-sku="/g)||[]).length,48);
  for(const p of MATRIX_CANDIDATES){
    assert.ok(html.includes('data-sku="'+p.sku+'"'));
    const cell=html.match(new RegExp('data-sku="'+p.sku+'"[^>]*>([^<]+)<'));
    assert.equal(cell?.[1],euro(p.incVatCents),p.sku);
  }
  assert.match(html,/standaardinstallatie/);
  assert.match(html,/Technische controle vereist/);
 }
});
