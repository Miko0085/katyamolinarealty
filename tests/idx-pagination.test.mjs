import test from 'node:test';
import assert from 'node:assert/strict';
import {pagination} from '../assets/idx-pagination.mjs';
test('large result set shows truthful count and capped last accessible page',()=>{const p=pagination(28658,1,24,500,true);assert.equal(p.totalPages,1195);assert.equal(p.available,500);assert.deepEqual(p.items,[1,2,3,null,500]);assert.equal(p.capped,true);assert.equal(p.previous,false);assert.equal(p.next,true)});
test('middle page has nearby numbers and both ends',()=>assert.deepEqual(pagination(2400,50,24,500,true).items,[1,null,48,49,50,51,52,null,100]));
test('limit and last page disable next',()=>{assert.equal(pagination(28658,500,24,500,true).next,false);assert.equal(pagination(25,2,24,500,false).next,false)});
test('zero or unknown count is not fabricated',()=>{assert.deepEqual(pagination(0,1,24,500,false).items,[]);const p=pagination(null,3,24,500,true);assert.equal(p.totalPages,null);assert.equal(p.next,true);assert.equal(p.capped,false)});
