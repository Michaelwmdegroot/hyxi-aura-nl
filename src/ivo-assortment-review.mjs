/**
 * Active HYXI AURA consumer catalog, owner-supplied 2 December 2026 matrix.
 * All 48 gross amounts are transcribed, not estimated. Technical HOLD remains;
 * nonbinding requests only. Historical 14-row master remains separately auditable.
 */
import { MODULES } from './product-data.mjs';
import { IVO_PUBLIC_CATALOG } from './catalog-release.mjs';
import * as previous from './ivo-assortment-2026-11-30.mjs';
export const MATRIX_MASTER_ID='TBT-HYXI-AURA-MATRIX-48-2026-12-02-v1.0';
export const IVO_MASTER_ID=IVO_PUBLIC_CATALOG?MATRIX_MASTER_ID:previous.IVO_MASTER_ID;
export const IVO_MAX_BAT_Q9_MODULES=6;
export const IVO_CAPACITY_STEPS_KWH=previous.IVO_CAPACITY_STEPS_KWH;
export const IVO_VAT_BASIS_POINTS=2100;
export const IVO_RELEASE_GATES=IVO_PUBLIC_CATALOG?Object.freeze({...previous.IVO_RELEASE_GATES,ownerTargetAssortment:'approved_48_owner_matrix',priceVAT:'21_percent_existing_consumer_policy',standardInstallation:'CONFIRMED_INCLUDED_BY_OWNER_2026_12_02',publicPriceRelease:'conditional_nonbinding_requests'}):previous.IVO_RELEASE_GATES;
export const ivoSku=previous.ivoSku;
export const MATRIX_ROWS=Object.freeze([
 ['single',5,'HYX-H5K-HSA2',[6995,8695,10695,12995,15295,17595]],
 ['three',5,'HYX-H5K-HTA2',[7195,8895,10995,13195,15495,17795]],
 ['three',8,'HYX-H8K-HTA2',[7395,9095,11195,13395,15695,17995]],
 ['three',10,'HYX-H10K-HTA2',[7495,9195,11395,13695,15995,18195]],
 ['three',12,'HYX-H12K-HTA2',[7795,9495,11595,13895,16195,18495]],
 ['three',15,'HYX-H15K-HTA2',[8095,9795,11995,14295,16495,18795]],
 ['three',20,'HYX-H20K-HTA2',[8295,9995,12195,14495,16795,18995]],
 ['three',30,'HYX-H30K-HTA2',[8995,10695,12895,15195,17495,19795]],
].map(([phase,kw,model,amounts])=>Object.freeze({phase,kw,model,amounts:Object.freeze(amounts)})));
export const MATRIX_CANDIDATES=Object.freeze(MATRIX_ROWS.flatMap(row=>row.amounts.map((euros,i)=>{
 const count=i+1,sku=ivoSku(row.phase,count,row.kw),incVatCents=euros*100;
 return Object.freeze({
  sku,phase:row.phase,phaseLabel:row.phase==='single'?'1 fase':'3 fasen',count,moduleType:9,
  inverterKw:row.kw,inverterModelReference:row.model,advertisedKwh:count*9,
  nominal:Math.round(MODULES[9].nominal*count*100)/100,usable:Math.round(MODULES[9].usable*count*10)/10,
  moduleWeightKg:MODULES[9].weight*count,incVatCents,exVatCents:Math.round(incVatCents/1.21),vatRate:.21,
  skuOrigin:previous.findIvoSku(sku)?'retain_existing_website_sku':'proposed_new_website_sku',
  assortmentReplacement:'owner_matrix_48_replace_14',sourceStatus:'HOLD',odooMapping:'NOT_MAPPED',
  priceApproval:'approved_2026-12-02',installationScope:'standard_included',technicalRelease:'pending',publicPriceRelease:'conditional_request'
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
