/**
 * Owner-approved price points (30 November 2026), copied verbatim from
 * HYXI_AURA_Prijsmaster_v1.0.json, master TBT-HYXI-AURA-PRICE-2026-11-30-v1.0.
 *
 * Owner confirmed on 30 November 2026 that every approved amount INCLUDES
 * standard installation. Site-dependent non-standard work still requires review.
 * Approval does not certify the seven unverified hardware combinations.
 *
 * Integer euro cents are used to avoid float rounding in customer-facing text.
 */
export const VAT_RATE=0.21;
const rows=Object.freeze([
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
export const APPROVED_PRICES=Object.freeze(Object.fromEntries(rows.map(([sku,exVatCents,incVatCents])=>
  [sku,Object.freeze({sku,exVatCents,incVatCents,vatRate:VAT_RATE,
    ownerPriceApproval:'approved_2026-11-30',installationScope:'standard_included',publicScopeDisclosure:'includes_standard_installation'})]
)));
export const priceForSku=sku=>APPROVED_PRICES[sku]??null;
export const euro=cents=>new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR'}).format(cents/100);
