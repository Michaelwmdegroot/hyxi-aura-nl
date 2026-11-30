import test from 'node:test';
import assert from 'node:assert/strict';
import { MASTER_ID,MAX_BAT_Q9_MODULES,MAX_ADVERTISED_KWH,MAX_NOMINAL_KWH,MAX_USABLE_KWH,PACKAGE_CANDIDATES,RELEASED_PACKAGES,findCandidate,isSelectable } from '../src/assortment-registry.mjs';
import {OFFERED_PACKAGES,STAGED_PACKAGES,configuration} from '../src/configurator-model.mjs';
test('one canonical register holds 12 staged products, 5 currently selectable',()=>{
  assert.equal(MASTER_ID,'TBT-HYXI-AURA-PRICE-2026-11-30-v1.0');
  assert.equal(MAX_BAT_Q9_MODULES,6);
  assert.equal(MAX_ADVERTISED_KWH,54);
  assert.equal(MAX_NOMINAL_KWH,54.24);
  assert.equal(MAX_USABLE_KWH,51.6);
  assert.equal(PACKAGE_CANDIDATES.length,12);
  assert.equal(STAGED_PACKAGES,PACKAGE_CANDIDATES);
  assert.equal(RELEASED_PACKAGES.length,5);
  assert.equal(OFFERED_PACKAGES,RELEASED_PACKAGES);
  assert.equal(new Set(PACKAGE_CANDIDATES.map(p=>p.id)).size,12);
  assert.equal(new Set(PACKAGE_CANDIDATES.map(p=>p.sku)).size,12);
  assert.ok(PACKAGE_CANDIDATES.every(p=>p.count<=MAX_BAT_Q9_MODULES));
});
test('all phase, inverter, module, capacities, weight and SKU values reconcile with the handover',()=>{
  for (const phase of ['single','three'])for(let n=1;n<=6;n++){
    const p=findCandidate(phase,n);
    assert.ok(p);
    const expectSku=`HYX-AUR-${String(n*9).padStart(2,'0')}-${phase==='single'?'050-1':'100-3'}`;
    assert.equal(p.sku,expectSku);
    assert.equal(p.inverterKw,phase==='single'?5:10);
    assert.equal(p.moduleType,9);
    assert.equal(p.nominal,Math.round(9.04*n*100)/100);
    assert.equal(p.usable,Math.round(8.6*n*10)/10);
    assert.equal(p.moduleWeightKg,79*n);
    assert.equal(p.batteryModulesRatedPowerSumKw,Math.round(4.6*n*10)/10);
    const existing=phase==='single'?n<=2:n<=3;
    assert.equal(isSelectable(phase,n),existing);
    assert.equal(isSelectable(phase,n,true),true);
    assert.equal(p.assortmentStatus,existing?'existing_reference':'new_candidate');
    if(!existing)assert.throws(()=>configuration(phase,n),RangeError);
    assert.equal(configuration(phase,n,{includePending:true}).sku,p.sku);
  }
});
test('unsupported phase/module combinations and BAT-Q7 are rejected',()=>{
  for(const [phase,count] of [['single',0],['single',7],['three',0],['three',7],['unknown',1],['single',1.5],['three',NaN]]){
    assert.equal(isSelectable(phase,count,true),false);
    assert.throws(()=>configuration(phase,count,{includePending:true}),RangeError);
  }
  assert.equal(PACKAGE_CANDIDATES.some(p=>p.moduleType!==9),false);
});
