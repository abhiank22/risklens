import assert from 'node:assert/strict';
import {retrieve,evaluate,documents} from './web/hybrid-v2.mjs';
import {validate,generate} from './web/draft.mjs';
import {holdout} from './web/holdout.mjs';
import {cases,challenges,audit,evaluate as v1} from './web/engine.mjs';
import index from './web/index-data.mjs';
assert.equal(new Set(documents.map(x=>x.id)).size,37);
assert.equal(index.chunks.length,395);
for(const d of documents){
 assert.match(d.url,/^https:\/\/(www.federalreserve.gov|nvlpubs.nist.gov)\/.+pdf#page=\d+$/);
 assert.equal(index.notes[d.id].length,64);
 for(const s of ['F','G','R'])assert.ok(retrieve(d.title,s).hits.every(h=>h.id[0]===s))
}
assert.equal(retrieve('Does SR 26-2 cover generative AI?','G').hits.length,0);
assert.equal(retrieve('Which AI policy did my employer approve?').hits.length,0);
const hits=retrieve('What is effective challenge?').hits;
assert.equal(hits[0].id,'F10');
const payload=(id,sentence)=>JSON.stringify({claims:[{id,sentence}]});
const valid=payload('F10','Reviewers need expertise and independence.');
for(const raw of ['not json',payload('F2','Reviewers need expertise and independence.'),payload('F10','Reviewers need 9 years of expertise.'),payload('F10','Expertise and independence https://example.com'), '{"claims":[]}'])assert.equal(validate(raw,hits),null);
assert.equal(validate(payload('F1','Generative AI models are covered by the banking guidance.'),retrieve('Does SR 26-2 cover generative AI?').hits),null);
let cleaned=false;
const fake={create:async()=>({prompt:async (p,opts)=>{assert.equal(JSON.parse(p).notes[0].id,'F10');assert.ok(opts.responseConstraint);return valid},destroy:()=>cleaned=true})};
assert.equal((await generate(fake,'effective challenge',hits,new AbortController().signal,()=>{})).claims[0].id,'F10');assert.ok(cleaned);
for(const [name,r] of Object.entries({previous:v1(audit),regression:evaluate(audit),basic:evaluate(cases),tuning:evaluate(challenges),first:evaluate(holdout,true),retest:evaluate(holdout)})){
 console.log(name,r.top1,r.recall,r.answerable,r.abstentions,r.unanswerable,r.p95);
 if(name==='retest')console.log(r.rows.filter(x=>!x.pass).map(x=>x.question));
}
