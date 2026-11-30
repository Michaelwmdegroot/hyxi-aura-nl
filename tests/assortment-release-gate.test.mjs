import test from 'node:test';
import assert from 'node:assert/strict';
import {validateLead} from '../server/validation.mjs';
const base={
  fullName:'Fictieve Tester',email:'staging@example.test',phone:'0612345678',postcode:'1234AB',city:'Leiden',
  consent:true,website:'',profile:{solar:'yes',annualUsage:3000,goal:'backup',phase:'single',
    offerPhase:'single',moduleType:9,moduleCount:1}
};
const candidate=(phase,count,extra={})=>({...base,profile:{...base.profile,phase,offerPhase:phase,moduleCount:count,...extra}});
test('unreleased combinations fail closed in production regardless of client choices',()=>{
  const before=process.env.AURA_TWELVE_PACKAGES_ENABLED;
  delete process.env.AURA_TWELVE_PACKAGES_ENABLED;
  try{
    assert.equal(validateLead(candidate('single',2)).success,true);
    assert.equal(validateLead(candidate('three',3)).success,true);
    assert.equal(validateLead(candidate('single',3)).success,false);
    assert.equal(validateLead(candidate('three',4)).success,false);
  }finally{if(before===undefined)delete process.env.AURA_TWELVE_PACKAGES_ENABLED;else process.env.AURA_TWELVE_PACKAGES_ENABLED=before;}
});
test('isolated staging accepts only 12 intended module/phase combinations',()=>{
  const before=process.env.AURA_TWELVE_PACKAGES_ENABLED;
  const previousNode=process.env.NODE_ENV;
  process.env.NODE_ENV='test';
  process.env.AURA_TWELVE_PACKAGES_ENABLED='true';
  try{
    for(const phase of ['single','three'])for(let count=1;count<=6;count++)
      assert.equal(validateLead(candidate(phase,count)).success,true,phase+' '+count);
    for(const n of [0,7,-1,1.5])
      assert.equal(validateLead(candidate('three',n)).success,false,'invalid module count '+n);
    assert.equal(validateLead(candidate('single',1,{moduleType:7})).success,false,'Q7 cannot be sold');
    assert.equal(validateLead(candidate('three',1,{offerPhase:'unknown'})).success,false,'invalid desired phase');
  }finally{if(before===undefined)delete process.env.AURA_TWELVE_PACKAGES_ENABLED;else process.env.AURA_TWELVE_PACKAGES_ENABLED=before;
    if(previousNode===undefined)delete process.env.NODE_ENV;else process.env.NODE_ENV=previousNode;}
});
