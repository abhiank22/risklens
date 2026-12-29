import assert from 'node:assert/strict'
import {retrieve} from './web/hybrid.mjs'
import {retrieve as old} from './web/hybrid-v4.mjs'
import {scopeCheck} from './web/scope-check.mjs'
import {auditV4} from './web/audit-v4.mjs'
import {challengeV4} from './web/challenge-v4.mjs'
import {evalFresh,fresh} from './web/fresh.mjs'
for (const [name,suite] of Object.entries({auditV4,scopeCheck,challengeV4,fresh})){
 const prev=evalFresh(old,suite), cur=evalFresh(retrieve,suite)
 console.log(name,'top-3',cur.recall+'/'+cur.answerable,'refusal before',prev.abstentions,'after',cur.abstentions+'/'+cur.unanswerable)
 assert.equal(cur.abstentions,cur.unanswerable)
 assert.equal(cur.recall,cur.answerable)
 for(const [i,[q,a]] of suite.entries())if(a)assert.deepEqual(cur.rows[i].actual,prev.rows[i].actual,q)
}
for(const [q,a] of scopeCheck)if(!a)for(const scope of ['all','R','G','F']){
 const r=retrieve(q,scope)
 assert.equal(r.status,'abstain')
 assert.deepEqual(r.pages,[])
 assert.deepEqual(r.hits,[])
}

import {field41} from './web/field-v41.mjs'
const observed=evalFresh(retrieve,field41)
assert.equal(new Set(field41.map(([q])=>q)).size,32)
assert.deepEqual([observed.answerable,observed.unanswerable],[20,12])
// Maintain a floor on observed coverage. Improvements are allowed.
assert.ok(observed.top1>=16 && observed.recall>=16 && observed.abstentions>=7)
console.log('Additional v4.1 questions',observed.top1,observed.recall,observed.abstentions)
