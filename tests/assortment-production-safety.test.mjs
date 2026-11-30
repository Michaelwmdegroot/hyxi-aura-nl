import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {loadConfig} from '../server/config.mjs';
import {validateLead} from '../server/validation.mjs';
import {PACKAGE_CANDIDATES} from '../src/assortment-registry.mjs';

const lead=(phase,count)=>({
 fullName:'Fictieve Releasecontrole',email:'qa-release@example.test',
 phone:'0612345678',postcode:'1234AB',city:'Leiden',consent:true,website:'',
 profile:{solar:'planned',annualUsage:3500,goal:'backup',
  phase,offerPhase:phase,moduleType:9,moduleCount:count}
});

test('live startup rejects accidentally enabled unapproved twelve-package flag',()=>{
 assert.throws(()=>loadConfig({NODE_ENV:'production',AURA_TWELVE_PACKAGES_ENABLED:'true'}),/technical sign-off pending/);
 assert.throws(()=>loadConfig({NODE_ENV:'production',AURA_TWELVE_PACKAGES_ENABLED:'1'}),/technical sign-off pending/);
 assert.throws(()=>loadConfig({AURA_TWELVE_PACKAGES_ENABLED:'true'}),/technical sign-off pending/);
 assert.throws(()=>loadConfig({NODE_ENV:'development',AURA_TWELVE_PACKAGES_ENABLED:'true'}),/technical sign-off pending/);
 assert.equal(loadConfig({NODE_ENV:'production'}).production,true);
 assert.equal(loadConfig({NODE_ENV:'test',AURA_TWELVE_PACKAGES_ENABLED:'true'}).production,false);
});
test('non-test runtimes remain exactly five selectable BAT-Q9 SKUs even when expansion is forced',()=>{
 const oldNode=process.env.NODE_ENV,oldFlag=process.env.AURA_TWELVE_PACKAGES_ENABLED;
 try {
   process.env.NODE_ENV='production';
   process.env.AURA_TWELVE_PACKAGES_ENABLED='true';
   const allowed=PACKAGE_CANDIDATES.filter(x=>validateLead(lead(x.phase,x.count)).success);
   assert.equal(allowed.length,5);
   assert.deepEqual(allowed.map(x=>x.sku),PACKAGE_CANDIDATES.filter(x=>x.assortmentStatus==='existing_reference').map(x=>x.sku));
 } finally {
   if(oldNode===undefined)delete process.env.NODE_ENV;else process.env.NODE_ENV=oldNode;
   if(oldFlag===undefined)delete process.env.AURA_TWELVE_PACKAGES_ENABLED;else process.env.AURA_TWELVE_PACKAGES_ENABLED=oldFlag;
 }
});
test('attempted production build with staging frontend flag fails before bundling',()=>{
 const child=spawnSync(process.execPath,['-e',`import('./vite.config.mjs')`],{
  cwd:new URL('..',import.meta.url),
  env:{...process.env,NODE_ENV:'production',VITE_AURA_TWELVE_PACKAGES:'true'},
  encoding:'utf8',timeout:10000,
 });
 assert.notEqual(child.status,0);
 assert.match(child.stderr,/frontend build blocked/);
});
