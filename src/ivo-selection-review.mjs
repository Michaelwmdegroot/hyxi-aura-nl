/**
 * Draft selection contract for Ivo's 14-variant catalog. NO production API
 * imports this module until pricing/installation/technical release gates pass.
 * The customer selection must carry SKU AND exact inverter code, not just
 * phase and BAT-Q9 count. Pricing always follows validated canonical SKU.
 */
import {z} from 'zod';
import {findIvoSku,IVO_MASTER_ID} from './ivo-assortment-review.mjs';

export const ivoSelectionSchema=z.object({
  phase:z.enum(['single','three']),
  count:z.number().int().min(1).max(6),
  inverterKw:z.number().int().min(1).max(30),
  inverterModelReference:z.string().min(5).max(40),
  selectedSku:z.string().regex(/^HYX-AUR-(09|18|27|36|45|54)-\d{3}-[13]$/),
}).strict();

export function validateIvoSelection(value){
  const parsed=ivoSelectionSchema.safeParse(value);
  if(!parsed.success)return {ok:false,code:'INVALID_SELECTION'};
  const s=parsed.data;
  const product=findIvoSku(s.selectedSku);
  if(!product)return {ok:false,code:'UNKNOWN_SKU'};
  if(product.phase!==s.phase||product.count!==s.count||
     product.inverterKw!==s.inverterKw||
     product.inverterModelReference!==s.inverterModelReference)
    return {ok:false,code:'SKU_CONFIGURATION_MISMATCH'};
  return {ok:true,product};
}

/**
 * This is a DRAFT nonbinding interest snapshot. It deliberately must NOT be
 * presented as a verified installation quote. Request/price versions become
 * explicit, so changing a live price never retroactively reprices old leads.
 */
export function createIvoQuoteReviewSnapshot(input){
  const checked=validateIvoSelection(input);
  if(!checked.ok)return checked;
  const p=checked.product;
  return {ok:true,snapshot:Object.freeze({
    masterId:IVO_MASTER_ID,
    sku:p.sku,phase:p.phase,count:p.count,
    inverterKw:p.inverterKw,inverterModelReference:p.inverterModelReference,
    advertisedKwh:p.advertisedKwh,nominalKwh:p.nominal,usableKwh:p.usable,
    retailInclVatCents:p.incVatCents,retailExVatCents:p.exVatCents,
    installationScope:'standard_included',
    technicalRelease:'pending',
    odooMapping:'NOT_MAPPED',
    priceApproval:'REVIEW',
    quoteType:'nonbinding_internal_review',
  })};
}
