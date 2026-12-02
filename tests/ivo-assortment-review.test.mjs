import test from 'node:test';
import assert from 'node:assert/strict';
import {
  IVO_MASTER_ID,IVO_CANDIDATES,IVO_RETAINED_SKUS,IVO_NEW_SKUS,
  IVO_RETIRED_SKUS,IVO_PRICE_BY_SKU,IVO_RELEASE_GATES,
  findIvoSku,findIvoVariant,findIvoVariants,ivoSku,
} from '../src/ivo-assortment-2026-11-30.mjs';
import {APPROVED_PRICES as LIVE_PRICES} from '../src/assortment-prices.mjs';
import {PACKAGE_CANDIDATES as LIVE_PACKAGES} from '../src/assortment-registry.mjs';

const expected=[
 ['HYX-AUR-09-050-1','single',1,5,'HYX-H5K-HSA2',699500,578099],
 ['HYX-AUR-18-050-1','single',2,5,'HYX-H5K-HSA2',869500,718595],
 ['HYX-AUR-09-050-3','three',1,5,'HYX-H5K-HTA2',719500,594628],
 ['HYX-AUR-09-100-3','three',1,10,'HYX-H10K-HTA2',749500,619421],
 ['HYX-AUR-18-080-3','three',2,8,'HYX-H8K-HTA2',909500,751653],
 ['HYX-AUR-18-100-3','three',2,10,'HYX-H10K-HTA2',919500,759917],
 ['HYX-AUR-27-100-3','three',3,10,'HYX-H10K-HTA2',1139500,941736],
 ['HYX-AUR-27-120-3','three',3,12,'HYX-H12K-HTA2',1159500,958264],
 ['HYX-AUR-36-120-3','three',4,12,'HYX-H12K-HTA2',1389500,1148347],
 ['HYX-AUR-36-150-3','three',4,15,'HYX-H15K-HTA2',1429500,1181405],
 ['HYX-AUR-45-150-3','three',5,15,'HYX-H15K-HTA2',1649500,1363223],
 ['HYX-AUR-45-200-3','three',5,20,'HYX-H20K-HTA2',1679500,1388017],
 ['HYX-AUR-54-200-3','three',6,20,'HYX-H20K-HTA2',1899500,1569835],
 ['HYX-AUR-54-300-3','three',6,30,'HYX-H30K-HTA2',1979500,1635950],
];

test('Ivo 14 target SKUs preserve all 14 supplied combinations and VAT reconciliation to the cent',()=>{
 assert.equal(IVO_MASTER_ID,'TBT-HYXI-AURA-IVO-14-2026-11-30-REVIEW');
 assert.equal(IVO_CANDIDATES.length,14);
 assert.equal(new Set(IVO_CANDIDATES.map(p=>p.sku)).size,14);
 assert.deepEqual(IVO_CANDIDATES.map(p=>[
   p.sku,p.phase,p.count,p.inverterKw,p.inverterModelReference,p.incVatCents,p.exVatCents,
 ]),expected);
 for(const p of IVO_CANDIDATES){
   assert.equal(ivoSku(p.phase,p.count,p.inverterKw),p.sku);
   assert.equal(p.exVatCents,Math.round(p.incVatCents/1.21));
   assert.equal(findIvoSku(p.sku),p);
   assert.equal(findIvoVariant(p.phase,p.count,p.inverterKw),p);
   assert.equal(p.advertisedKwh,p.count*9);
   assert.equal(p.nominal,Math.round(p.count*9.04*100)/100);
   assert.equal(p.usable,Math.round(p.count*8.6*10)/10);
   assert.equal(p.moduleWeightKg,p.count*79);
   assert.ok(p.count>=1&&p.count<=6);
 }
 assert.equal(findIvoSku('HYX-AUR-54-100-3'),null);
 assert.equal(findIvoVariant('three',6,10),null);
 assert.equal(findIvoVariants('three',2).length,2);
 assert.equal(findIvoVariants('three',6).length,2);
 assert.equal(findIvoVariants('single',6).length,0);
 assert.equal(ivoSku('three',7,20),null);
});

test('five old SKUs retained exactly, nine new keys, seven old variants retired without rewriting historical identifiers',()=>{
 assert.deepEqual(IVO_RETAINED_SKUS,[
   'HYX-AUR-09-050-1','HYX-AUR-18-050-1',
   'HYX-AUR-09-100-3','HYX-AUR-18-100-3','HYX-AUR-27-100-3'
 ]);
 assert.deepEqual(IVO_NEW_SKUS,[
   'HYX-AUR-09-050-3','HYX-AUR-18-080-3','HYX-AUR-27-120-3',
   'HYX-AUR-36-120-3','HYX-AUR-36-150-3','HYX-AUR-45-150-3',
   'HYX-AUR-45-200-3','HYX-AUR-54-200-3','HYX-AUR-54-300-3'
 ]);
 assert.deepEqual(IVO_RETIRED_SKUS,[
   'HYX-AUR-27-050-1','HYX-AUR-36-050-1','HYX-AUR-45-050-1','HYX-AUR-54-050-1',
   'HYX-AUR-36-100-3','HYX-AUR-45-100-3','HYX-AUR-54-100-3'
 ]);
 assert.equal(LIVE_PACKAGES.length,12,'existing live product register intentionally unchanged');
 assert.equal(Object.keys(LIVE_PRICES).length,12,'live sale prices intentionally unchanged');
 assert.equal(LIVE_PRICES['HYX-AUR-54-100-3'].incVatCents,1584979);
 assert.equal(IVO_PRICE_BY_SKU['HYX-AUR-54-300-3'].incVatCents,1979500);
});

test('all Ivo variants stay in review: no falsely approved installation, inventory, Odoo mapping or public price',()=>{
 assert.equal(IVO_RELEASE_GATES.ownerTargetAssortment,'approved_14_replace_12');
 assert.equal(IVO_RELEASE_GATES.standardInstallation,'CONFIRMED_INCLUDED_BY_OWNER_2026_11_30');
 assert.equal(IVO_RELEASE_GATES.odooProductMapping,'NOT_MAPPED');
 assert.equal(IVO_RELEASE_GATES.publicPriceRelease,'HOLD');
 for(const p of IVO_CANDIDATES){
   assert.equal(p.sourceStatus,'HOLD');
   assert.equal(p.technicalRelease,'pending');
   assert.equal(p.odooMapping,'NOT_MAPPED');
   assert.equal(p.installationScope,'standard_included');
   assert.equal(p.publicPriceRelease,'HOLD');
   assert.equal(p.priceApproval,'REVIEW');
 }
});
