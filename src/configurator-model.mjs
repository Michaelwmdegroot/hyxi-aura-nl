/** Commercial catalog: retain five live offers; twelve master candidates are staged. */
import { MODULES } from './product-data.mjs';
import { PACKAGE_CANDIDATES,RELEASED_PACKAGES,findCandidate } from './assortment-registry.mjs';
export const OFFERED_PACKAGES=RELEASED_PACKAGES;
export const STAGED_PACKAGES=PACKAGE_CANDIDATES;
export function configuration(phase='single',count=1,{includePending=false}={}) {
  const pack=findCandidate(phase,count);
  if(!pack || (!includePending && pack.assortmentStatus!=='existing_reference')) throw new RangeError('Dit BAT-Q9-pakket is nog niet vrijgegeven.');
  return Object.freeze({...pack,type:9,module:MODULES[9]});
}
export const decimal=(value,maximumFractionDigits=2)=>new Intl.NumberFormat('nl-NL',{maximumFractionDigits}).format(value);
