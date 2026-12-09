/**
 * Active HYXI AURA consumer catalog, 8 December 2026 v4 price revision.
 * All 48 exact prices derive from the approved proportional net-price rule. Technical HOLD remains;
 * nonbinding requests only. Historical 14-row master remains separately auditable.
 */
import { MODULES } from './product-data.mjs';
import { AURA_PRICE_MASTER_ID,AURA_PRICE_V4_BY_SKU } from './aura-price-v4.mjs';
import { IVO_PUBLIC_CATALOG } from './catalog-release.mjs';
import * as previous from './ivo-assortment-2026-11-30.mjs';
export const MATRIX_MASTER_ID=AURA_PRICE_MASTER_ID;
export const IVO_MASTER_ID=IVO_PUBLIC_CATALOG?MATRIX_MASTER_ID:previous.IVO_MASTER_ID;
export const IVO_MAX_BAT_Q9_MODULES=6;
export const IVO_CAPACITY_STEPS_KWH=previous.IVO_CAPACITY_STEPS_KWH;
export const IVO_VAT_BASIS_POINTS=2100;
export const IVO_RELEASE_GATES=IVO_PUBLIC_CATALOG?Object.freeze({...previous.IVO_RELEASE_GATES,ownerTargetAssortment:'approved_48_owner_matrix',priceVAT:'21_percent_existing_consumer_policy',standardInstallation:'CONFIRMED_INCLUDED_BY_OWNER_2026_12_02',publicPriceRelease:'conditional_nonbinding_requests'}):previous.IVO_RELEASE_GATES;
export const ivoSku=previous.ivoSku;
export const MATRIX_ROWS=Object.freeze([
 ['single',5,'HYX-H5K-HSA2'],
 ['three',5,'HYX-H5K-HTA2'],
 ['three',8,'HYX-H8K-HTA2'],
 ['three',10,'HYX-H10K-HTA2'],
 ['three',12,'HYX-H12K-HTA2'],
 ['three',15,'HYX-H15K-HTA2'],
 ['three',20,'HYX-H20K-HTA2'],
 ['three',30,'HYX-H30K-HTA2'],
].map(([phase,kw,model])=>Object.freeze({phase,kw,model,amounts:Object.freeze(IVO_CAPACITY_STEPS_KWH.map((_,i)=>AURA_PRICE_V4_BY_SKU[ivoSku(phase,i+1,kw)].incVatCents/100))})));
export const MATRIX_CANDIDATES=Object.freeze(MATRIX_ROWS.flatMap(row=>row.amounts.map((euros,i)=>{
 const count=i+1,sku=ivoSku(row.phase,count,row.kw),{incVatCents,exVatCents}=AURA_PRICE_V4_BY_SKU[sku];
 return Object.freeze({
  sku,phase:row.phase,phaseLabel:row.phase==='single'?'1 fase':'3 fasen',count,moduleType:9,
  inverterKw:row.kw,inverterModelReference:row.model,advertisedKwh:count*9,
  nominal:Math.round(MODULES[9].nominal*count*100)/100,usable:Math.round(MODULES[9].usable*count*10)/10,
  moduleWeightKg:MODULES[9].weight*count,incVatCents,exVatCents,vatRate:.21,
  skuOrigin:previous.findIvoSku(sku)?'retain_existing_website_sku':'proposed_new_website_sku',
  assortmentReplacement:'owner_matrix_48_replace_14',sourceStatus:'HOLD',odooMapping:'NOT_MAPPED',
  priceApproval:'approved_2026-12-08',installationScope:'standard_included',technicalRelease:'pending',publicPriceRelease:'conditional_request'
 });
})));
export const IVO_CANDIDATES=IVO_PUBLIC_CATALOG?MATRIX_CANDIDATES:previous.IVO_CANDIDATES;
export const IVO_PRICE_BY_SKU=Object.freeze(Object.fromEntries(IVO_CANDIDATES.map(p=>[p.sku,p])));
export const IVO_RETAINED_SKUS=IVO_PUBLIC_CATALOG?Object.freeze(previous.IVO_CANDIDATES.map(p=>p.sku)):previous.IVO_RETAINED_SKUS;
export const IVO_NEW_SKUS=IVO_PUBLIC_CATALOG?Object.freeze(IVO_CANDIDATES.filter(p=>!previous.findIvoSku(p.sku)).map(p=>p.sku)):previous.IVO_NEW_SKUS;
export const IVO_RETIRED_SKUS=IVO_PUBLIC_CATALOG?Object.freeze([]):previous.IVO_RETIRED_SKUS;
export const findIvoSku=sku=>IVO_PRICE_BY_SKU[sku]??null;
export const findIvoVariants=(phase,count)=>IVO_CANDIDATES.filter(p=>p.phase===phase&&p.count===count);
export const findIvoVariant=(phase,count,inverterKw)=>findIvoVariants(phase,count).find(p=>p.inverterKw===inverterKw)??null;
