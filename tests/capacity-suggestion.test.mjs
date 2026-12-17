import test from 'node:test';
import assert from 'node:assert/strict';
import { suggestCapacity } from '../src/capacity-suggestion.mjs';
import { IVO_CANDIDATES } from '../src/ivo-assortment-review.mjs';

test('3400 kWh annual gives 9.3 daily and the nearest 9 kWh package',()=>{
  for(const phase of ['single','three']){
    assert.deepEqual(suggestCapacity(3400,phase,IVO_CANDIDATES),{daily:9.3,capacity:9,count:1});
  }
});
test('nearest capacity, lower tie and phase restrictions',()=>{
  const candidates=[{phase:'single',count:1,advertisedKwh:9},{phase:'single',count:2,advertisedKwh:18},{phase:'three',count:3,advertisedKwh:27}];
  assert.equal(suggestCapacity(4745,'single',candidates).capacity,9);
  assert.equal(suggestCapacity(5110,'single',candidates).capacity,18);
  assert.equal(suggestCapacity(3400,'three',candidates).capacity,27);
  assert.equal(suggestCapacity(3400,'unknown',candidates),null);
  for(const annual of [null,NaN,Infinity,0,499,100001])assert.equal(suggestCapacity(annual,'single',candidates),null);
});
