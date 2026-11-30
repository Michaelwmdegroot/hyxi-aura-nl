/**
 * HYXI AURA assortment release registry — source: master 2026-11-30 v1.0.
 * Approved prices are stored separately in assortment-prices.mjs.
 * Legacy IDs are retained; proposed SKUs are new stable external references.
 * Never expose pending candidates in production without independent gates.
 */
import { MODULES } from './product-data.mjs';
export const MASTER_ID='TBT-HYXI-AURA-PRICE-2026-11-30-v1.0';
/** Owner-confirmed portfolio ceiling. Marketing rounds nominal BAT-Q9 capacity. */
export const MAX_BAT_Q9_MODULES=6;
export const MAX_ADVERTISED_KWH=54;
export const MAX_NOMINAL_KWH=54.24;
export const MAX_USABLE_KWH=51.6;
export const PACKAGE_CANDIDATES=Object.freeze(
  [['single',5,'050','1'],['three',10,'100','3']].flatMap(([phase,inverterKw,code,suffix])=>
    Array.from({length:MAX_BAT_Q9_MODULES},(_,i)=>{
      const count=i+1,advertisedKwh=count*9;
      const existing=phase==='single'?count<=2:count<=3;
      return Object.freeze({
        id:phase+'-'+count+'q9',
        sku:`HYX-AUR-${String(advertisedKwh).padStart(2,'0')}-${code}-${suffix}`,
        phase,count,inverterKw,moduleType:9,
        inverterModelReference:phase==='single'?'HYX-H5K-HSA2':'HYX-H10K-HTA2',
        phaseLabel:phase==='single'?'1 fase':'3 fasen',
        advertisedKwh,
        nominal:Math.round(MODULES[9].nominal*count*100)/100,
        usable:Math.round(MODULES[9].usable*count*10)/10,
        moduleWeightKg:MODULES[9].weight*count,
        moduleRatedPowerKw:MODULES[9].power,
        batteryModulesRatedPowerSumKw:Math.round(MODULES[9].power*count*10)/10,
        backup:true,
        assortmentStatus:existing?'existing_reference':'new_candidate',
        technicalRelease:existing?'verify_existing':'pending',
        publicPriceRelease:'approved_pending_technical_signoff',
        installationScope:'standard_included',
      });
    })
  )
);
export const RELEASED_PACKAGES=Object.freeze(PACKAGE_CANDIDATES.filter(x=>x.assortmentStatus==='existing_reference'));
export function findCandidate(phase,count){
  return PACKAGE_CANDIDATES.find(p=>p.phase===phase&&p.count===count)??null;
}
export function isSelectable(phase,count,enableExpansion=false){
  const candidate=findCandidate(phase,count);
  return !!candidate && (enableExpansion || candidate.assortmentStatus==='existing_reference');
}
