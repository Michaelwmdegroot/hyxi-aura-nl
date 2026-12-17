/**
 * A rough orientation from average daily usage. This is not a technical sizing
 * calculation: generation, load timing and installation require review.
 */
export function suggestCapacity(annualKwh,phase,candidates){
  if(!Number.isFinite(annualKwh) || !Number.isInteger(annualKwh) ||
     annualKwh<500 || annualKwh>100000 || !['single','three'].includes(phase))return null;
  const daily=Math.round(annualKwh/365*10)/10;
  const available=candidates.filter(p=>p.phase===phase && Number.isFinite(p.advertisedKwh) && p.advertisedKwh>0);
  const best=available.reduce((best,p)=>{
    if(!best)return p;
    const distance=Math.abs(p.advertisedKwh-daily);
    const previous=Math.abs(best.advertisedKwh-daily);
    return distance<previous-1e-9 || (Math.abs(distance-previous)<1e-9 && p.advertisedKwh<best.advertisedKwh)?p:best;
  },null);
  return best?{daily,capacity:best.advertisedKwh,count:best.count}:null;
}
