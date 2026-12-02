import test from 'node:test';
import assert from 'node:assert/strict';
import {loadConfig} from '../server/config.mjs';
import {validateLead} from '../server/validation.mjs';
import {PACKAGE_CANDIDATES} from '../src/assortment-registry.mjs';
import {APPROVED_PRICES} from '../src/assortment-prices.mjs';
import {IVO_PUBLIC_CATALOG} from '../src/catalog-release.mjs';

const lead=p=>({
 fullName:'Fictieve Releasecontrole',email:'qa-release@example.test',
 phone:'0612345678',postcode:'1234AB',city:'Leiden',consent:true,website:'',
 profile:{solar:'planned',annualUsage:3500,goal:'backup',
 phase:p.phase,offerPhase:p.phase,moduleType:9,moduleCount:p.count}
});
test('public launch cannot set a technical installation-approval status from visitor input',()=>{
 const prior=process.env.NODE_ENV;
 try {
   process.env.NODE_ENV='production';
   for(const p of PACKAGE_CANDIDATES){
     const result=validateLead(lead(p));
     assert.equal(result.success,!IVO_PUBLIC_CATALOG,p.sku+' old product selection must fail closed in 14-SKU mode');
     if(result.success){
       assert.equal(result.data.profile.moduleCount,p.count);
       assert.equal(result.data.profile.offerPhase,p.phase);
       assert.equal(Object.hasOwn(result.data.profile,'technicalRelease'),false);
     }
     assert.equal(p.assortmentStatus==='new_candidate',p.technicalRelease==='pending');
   }
 }finally{if(prior===undefined)delete process.env.NODE_ENV;else process.env.NODE_ENV=prior;}
});
test('commercial approval never converts seven pending physical configurations into verified ones',()=>{
 assert.equal(Object.keys(APPROVED_PRICES).length,12);
 assert.equal(PACKAGE_CANDIDATES.filter(p=>p.assortmentStatus==='new_candidate').length,7);
 assert.ok(PACKAGE_CANDIDATES.filter(p=>p.assortmentStatus==='new_candidate').every(p=>
   p.technicalRelease==='pending'&&p.publicPriceRelease==='approved_pending_technical_signoff'));
});
test('original production site/security configuration remains available without unsafe flags',()=>{
 const config=loadConfig({NODE_ENV:'production',AURA_TWELVE_PACKAGES_ENABLED:'false'});
 assert.equal(config.production,true);
 assert.equal(config.leadEnabled,false,'mail must remain fail-closed without explicit credentials');
 assert.equal(config.adminEnabled,false,'no anonymous admin enablement');
});
