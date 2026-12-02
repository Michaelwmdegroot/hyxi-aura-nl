/**
 * IVO HYXI AURA price review: 14 proposed BAT-Q9 hardware variants.
 *
 * Source: Ivo's 14-row commercial table supplied by the website owner on
 * 2026-11-30. These rows supersede the 12-item TARGET assortment only after
 * release gates; they DO NOT supersede production prices on their own.
 *
 * IMPORTANT:
 * - Only public-facing consumer figures are committed. Supplier costs,
 *   purchasing details, profit amounts and margins are deliberately excluded.
 * - All 14 source rows said HOLD, Odoo mapping "Nog te koppelen".
 * - Gross figures are inferred to include 21% VAT from column reconciliation.
 * - Owner confirmed these new consumer prices INCLUDE standard installation.
 * - SKU names are proposed website keys, not confirmed Odoo product IDs.
 * - No installer/supplier sign-off has been supplied for these combinations.
 */
import { MODULES } from './product-data.mjs';

export const IVO_MASTER_ID = 'TBT-HYXI-AURA-IVO-14-2026-11-30-REVIEW';
export const IVO_MAX_BAT_Q9_MODULES = 6;
export const IVO_CAPACITY_STEPS_KWH = Object.freeze([9,18,27,36,45,54]);
export const IVO_VAT_BASIS_POINTS = 2100;
export const IVO_RELEASE_GATES = Object.freeze({
  ownerTargetAssortment: 'approved_14_replace_12',
  priceVAT: 'inferred_21_percent_from_source',
  standardInstallation: 'CONFIRMED_INCLUDED_BY_OWNER_2026_11_30',
  proposedWebsiteSku: 'REVIEW',
  odooProductMapping: 'NOT_MAPPED',
  installerManufacturerCompatibility: 'HOLD',
  physicalStockAndAvailability: 'HOLD',
  publicPriceRelease: 'HOLD',
});
const raw = Object.freeze([
  // phase, count of BAT-Q9, inverter kW, exact model code, consumer EUR incl 21% VAT cents
  ['single',1,5,'HYX-H5K-HSA2',699500],
  ['single',2,5,'HYX-H5K-HSA2',869500],
  ['three',1,5,'HYX-H5K-HTA2',719500],
  ['three',1,10,'HYX-H10K-HTA2',749500],
  ['three',2,8,'HYX-H8K-HTA2',909500],
  ['three',2,10,'HYX-H10K-HTA2',919500],
  ['three',3,10,'HYX-H10K-HTA2',1139500],
  ['three',3,12,'HYX-H12K-HTA2',1159500],
  ['three',4,12,'HYX-H12K-HTA2',1389500],
  ['three',4,15,'HYX-H15K-HTA2',1429500],
  ['three',5,15,'HYX-H15K-HTA2',1649500],
  ['three',5,20,'HYX-H20K-HTA2',1679500],
  ['three',6,20,'HYX-H20K-HTA2',1899500],
  ['three',6,30,'HYX-H30K-HTA2',1979500],
]);
const OLD_WEBSITE_SKUS=Object.freeze([
 'HYX-AUR-09-050-1','HYX-AUR-18-050-1','HYX-AUR-27-050-1',
 'HYX-AUR-36-050-1','HYX-AUR-45-050-1','HYX-AUR-54-050-1',
 'HYX-AUR-09-100-3','HYX-AUR-18-100-3','HYX-AUR-27-100-3',
 'HYX-AUR-36-100-3','HYX-AUR-45-100-3','HYX-AUR-54-100-3'
]);
export const ivoSku=(phase,count,inverterKw)=>{
  const suffix=phase==='single'?'1':phase==='three'?'3':null;
  if(!suffix||!Number.isInteger(count)||count<1||count>6||!Number.isInteger(inverterKw)||inverterKw<1)
    return null;
  return 'HYX-AUR-'+String(count*9).padStart(2,'0')+'-'+String(inverterKw*10).padStart(3,'0')+'-'+suffix;
};
const freezeRow=([phase,count,inverterKw,inverterModelReference,incVatCents])=>{
  const sku=ivoSku(phase,count,inverterKw);
  const old=OLD_WEBSITE_SKUS.includes(sku);
  // VAT amounts are computed from Ivo's gross consumer price, not inferred
  // from supplier costs. This reproduces the source net-sales column to cents.
  const exVatCents=Math.round(incVatCents/1.21);
  return Object.freeze({
    sku,phase,phaseLabel:phase==='single'?'1 fase':'3 fasen',
    count,moduleType:9,inverterKw,inverterModelReference,
    advertisedKwh:count*9,
    nominal:Math.round(MODULES[9].nominal*count*100)/100,
    usable:Math.round(MODULES[9].usable*count*10)/10,
    moduleWeightKg:MODULES[9].weight*count,
    incVatCents,exVatCents,vatRate:0.21,
    skuOrigin:old?'retain_existing_website_sku':'proposed_new_website_sku',
    assortmentReplacement:'ivo_14_replace_current_12',
    sourceStatus:'HOLD',odooMapping:'NOT_MAPPED',
    priceApproval:'REVIEW',installationScope:'standard_included',
    technicalRelease:'pending',publicPriceRelease:'HOLD',
  });
};
export const IVO_CANDIDATES=Object.freeze(raw.map(freezeRow));
export const IVO_PRICE_BY_SKU=Object.freeze(Object.fromEntries(IVO_CANDIDATES.map(v=>[v.sku,v])));
export const IVO_RETAINED_SKUS=Object.freeze(IVO_CANDIDATES.filter(v=>v.skuOrigin==='retain_existing_website_sku').map(v=>v.sku));
export const IVO_NEW_SKUS=Object.freeze(IVO_CANDIDATES.filter(v=>v.skuOrigin==='proposed_new_website_sku').map(v=>v.sku));
export const IVO_RETIRED_SKUS=Object.freeze(OLD_WEBSITE_SKUS.filter(sku=>!IVO_PRICE_BY_SKU[sku]));
export const findIvoSku=sku=>IVO_PRICE_BY_SKU[sku]??null;
/** A phase+capacity pair may have multiple distinct inverters: never guess. */
export const findIvoVariants=(phase,count)=>IVO_CANDIDATES.filter(p=>p.phase===phase&&p.count===count);
export const findIvoVariant=(phase,count,inverterKw)=>{
  const matches=findIvoVariants(phase,count).filter(p=>p.inverterKw===inverterKw);
  return matches.length===1?matches[0]:null;
};
