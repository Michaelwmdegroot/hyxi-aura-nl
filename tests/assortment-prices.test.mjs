import test from 'node:test';
import assert from 'node:assert/strict';
import {PACKAGE_CANDIDATES} from '../src/assortment-registry.mjs';
import {APPROVED_PRICES,priceForSku,euro,VAT_RATE} from '../src/assortment-prices.mjs';
const exact=Object.freeze([
  ['HYX-AUR-09-050-1',459900,556479],
  ['HYX-AUR-18-050-1',609900,737979],
  ['HYX-AUR-27-050-1',779900,943679],
  ['HYX-AUR-36-050-1',949900,1149379],
  ['HYX-AUR-45-050-1',1119900,1355079],
  ['HYX-AUR-54-050-1',1289900,1560779],
  ['HYX-AUR-09-100-3',509900,616979],
  ['HYX-AUR-18-100-3',659900,798479],
  ['HYX-AUR-27-100-3',799900,967879],
  ['HYX-AUR-36-100-3',969900,1173579],
  ['HYX-AUR-45-100-3',1139900,1379279],
  ['HYX-AUR-54-100-3',1309900,1584979],
]);
test('all 12 owner-approved SKUs have immutable exact master currency amounts and no unknown keys',()=>{
 assert.equal(VAT_RATE,0.21);
 assert.equal(PACKAGE_CANDIDATES.length,12);
 assert.equal(Object.keys(APPROVED_PRICES).length,12);
 assert.deepEqual(PACKAGE_CANDIDATES.map(x=>x.sku),exact.map(x=>x[0]));
 for(const [sku,ex,inc] of exact){
   const price=priceForSku(sku);assert.ok(price);
   assert.equal(price.exVatCents,ex);
   assert.equal(price.incVatCents,inc);
   assert.equal(Math.round(ex*1.21),inc);
   assert.equal(price.ownerPriceApproval,'approved_2026-11-30');
   assert.equal(price.publicScopeDisclosure,'includes_standard_installation');
   assert.equal(price.installationScope,'standard_included');
   assert.equal(Object.isFrozen(price),true);
 }
 assert.equal(priceForSku('HYX-AUR-09-999-3'),null);
 assert.equal(euro(556479),'€ 5.564,79');
});
