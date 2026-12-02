import test from 'node:test';
import assert from 'node:assert/strict';
import {validateLead} from '../server/validation.mjs';
import {PACKAGE_CANDIDATES,findCandidate} from '../src/assortment-registry.mjs';
import {IVO_PUBLIC_CATALOG} from '../src/catalog-release.mjs';

const base={
 fullName:'Fictieve Tester',email:'staging@example.test',phone:'0612345678',
 postcode:'1234AB',city:'Leiden',consent:true,website:'',
 profile:{solar:'yes',annualUsage:3000,goal:'backup',phase:'single',
  offerPhase:'single',moduleType:9,moduleCount:1}
};
const candidate=(phase,count,extra={})=>({...base,profile:{
 ...base.profile,phase,offerPhase:phase,moduleCount:count,...extra
}});

test('all twelve owner-approved SKUs accept a non-binding advice enquiry without asserting a technical GO',()=>{
 assert.equal(PACKAGE_CANDIDATES.length,12);
 const prior=process.env.NODE_ENV;
 try{
   process.env.NODE_ENV='production';
   for(const p of PACKAGE_CANDIDATES){
     assert.equal(validateLead(candidate(p.phase,p.count)).success,!IVO_PUBLIC_CATALOG,p.sku+' stale selection must be rejected when the new catalog is live');
     assert.equal(findCandidate(p.phase,p.count).assortmentStatus,
       p.count<=(p.phase==='single'?2:3)?'existing_reference':'new_candidate');
     if(p.assortmentStatus==='new_candidate'){
       assert.equal(p.technicalRelease,'pending','non-binding lead does not certify hardware');
     }
   }
 }finally{if(prior===undefined)delete process.env.NODE_ENV;else process.env.NODE_ENV=prior;}
});
test('unsupported capacity, unknown desired phase, BAT-Q7 and forged lead fields are rejected',()=>{
 for(const phase of ['single','three']){
  for(const n of [0,7,-1,1.5,NaN])
   assert.equal(validateLead(candidate(phase,n)).success,false,phase+' '+n);
 }
 assert.equal(validateLead(candidate('single',1,{moduleType:7})).success,false);
 assert.equal(validateLead(candidate('single',1,{offerPhase:'unknown'})).success,false);
 assert.equal(validateLead({...candidate('single',1),fakePrice:1}).success,false);
});
