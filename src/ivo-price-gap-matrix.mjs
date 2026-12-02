/**
 * The 126-row candidate grid is an inventory of *questions for the installer*.
 * It must NEVER be treated as a compatibility-approved product catalog.
 * Only 14 rows have an actual Ivo consumer price. Everything else is null.
 */
import {findIvoVariant,IVO_CANDIDATES,ivoSku,IVO_MASTER_ID} from './ivo-assortment-2026-11-30.mjs';
export const INVERTER_MODELS=Object.freeze([
  ...[
    ['3','3','HYX-H3K-HSA2'],['3.6','36','HYX-H3K6-HSA2'],
    ['4','4','HYX-H4K-HSA2'],['4.6','46','HYX-H4K6-HSA2'],
    ['5','5','HYX-H5K-HSA2'],['6','6','HYX-H6K-HSA2'],
    ['8','8','HYX-H8K-HSA2'],['9.9','99','HYX-H9K9-HSA2'],
    ['10','10','HYX-H10K-HSA2'],['12','12','HYX-H12K-HSA2'],
  ].map(([kw,code,model])=>Object.freeze({phase:'single',inverterKw:Number(kw),model,documentedCandidate:true,ivoSelected:kw==='5',manufacturerDetailReview:kw==='9.9'})),
  ...[
    ['5','HYX-H5K-HTA2'],['6','HYX-H6K-HTA2'],
    ['8','HYX-H8K-HTA2'],['9.9','HYX-H9K9-HTA2'],
    ['10','HYX-H10K-HTA2'],['12','HYX-H12K-HTA2'],
    ['15','HYX-H15K-HTA2'],['20','HYX-H20K-HTA2'],
    ['25','HYX-H25K-HTA2'],['29.9','HYX-H29K9-HTA2'],
    ['30','HYX-H30K-HTA2'],
  ].map(([kw,model])=>Object.freeze({phase:'three',inverterKw:Number(kw),model,documentedCandidate:true,ivoSelected:[5,8,10,12,15,20,30].includes(Number(kw)),manufacturerDetailReview:false})),
]);
const all=INVERTER_MODELS.flatMap(inverter=>
  Array.from({length:6},(_,i)=>{
    const count=i+1;
    const matched=findIvoVariant(inverter.phase,count,inverter.inverterKw);
    // Exact SKU is a proposed website identifier, not an Odoo product number.
    // Fractional power options (H9K9, H3K6 etc.) get model-specific keys,
    // never a fabricated rounding to a neighbouring integer inverter.
    const suggestedKey=matched?.sku??[
      'HYX-AUR',String(count*9).padStart(2,'0'),
      inverter.model.replace(/^HYX-H/,'').replace(/-(HSA2|HTA2)$/,''),
      inverter.phase==='single'?'1':'3',
    ].join('-');
    return Object.freeze({
      phase:inverter.phase, count,advertisedKwh:count*9,
      inverterKw:inverter.inverterKw,inverterModelReference:inverter.model,
      suggestedKey,ivoSelectedInverter:inverter.ivoSelected,
      priced:!!matched,incVatCents:matched?.incVatCents??null,
      exVatCents:matched?.exVatCents??null,
      installationScope:matched?'standard_included':'UNKNOWN_UNPRICED',
      priceSource:matched?IVO_MASTER_ID:null,
      technicalStatus:'UNVERIFIED',
      availabilityStatus:'UNVERIFIED',
      publicSaleStatus:'HOLD',
      manufacturerDetailReview:inverter.manufacturerDetailReview,
    });
  })
);
export const IVO_ALL_POTENTIAL_COMBINATIONS=Object.freeze(all);
export const IVO_EIGHT_INVERTER_CANDIDATES=Object.freeze(all.filter(p=>p.ivoSelectedInverter));
export const IVO_14_PRICED=Object.freeze(all.filter(p=>p.priced));
export const IVO_112_UNPRICED=Object.freeze(all.filter(p=>!p.priced));
export const IVO_34_UNPRICED_PRIORITY=Object.freeze(all.filter(p=>p.ivoSelectedInverter&&!p.priced));
export const IVO_78_UNPRICED_EXPLORATORY=Object.freeze(all.filter(p=>!p.ivoSelectedInverter&&!p.priced));
