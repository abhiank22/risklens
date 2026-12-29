import assert from 'node:assert/strict';
import {retrieve,evaluate} from './web/hybrid-v3.mjs';
import {retrieve as v2} from './web/hybrid-v2.mjs';
import {retrieve as first3} from './web/hybrid-v3-first.mjs';
import {evalFresh} from './web/fresh.mjs';
import {challengeV3} from './web/challenge-v3.mjs';
import {holdout} from './web/holdout.mjs';
import {audit,cases,challenges} from './web/engine.mjs';
import {status,draftLocal,MODEL} from './local-model.mjs';
import {validate} from './web/draft.mjs';
const q='Does SR 26-2 cover generative AI?',hits=retrieve(q).hits;
const claim=(sentence,id='F1')=>JSON.stringify({claims:[{id,sentence}]});
const good=claim('Generative AI models are excluded from the scope of the banking guidance.');
assert.ok(validate(good,hits));
assert.equal(validate(claim('Generative AI models are not excluded from the guidance.'),hits),null);
assert.equal(validate(claim('Generative AI models are included within the scope of the guidance.'),hits),null);
assert.equal(validate(claim('Generative AI is excluded from the scope and requires 4 filings.'),hits),null);
assert.equal(validate(claim('Generative AI is excluded from the scope.','F999'),hits),null);
let calls=0;
const stub=async(url,options)=>{
 calls++;
 if(url.endsWith('/api/tags'))return new Response(JSON.stringify({models:[{name:MODEL,digest:'synthetic-fixture'}]}));
 assert.equal(url,'http://127.0.0.1:11434/api/chat');
 const b=JSON.parse(options.body);assert.equal(b.model,MODEL);assert.equal(b.stream,false);assert.equal(b.format.type,'object');
 assert.ok(JSON.parse(b.messages[1].content).notes.every(n=>n.id==='F1'));
 return new Response(JSON.stringify({model:MODEL,message:{content:good},eval_duration:1230000}));
};
assert.equal((await status(stub)).available,true);
assert.equal((await draftLocal(q,'all',{fetcher:stub})).claims[0].id,'F1');
assert.equal(calls,3);
assert.equal((await draftLocal('What was the stock price?','all',{fetcher:()=>{throw new Error('Should not call model')}})).status,'retrieval-refusal');
await assert.rejects(()=>draftLocal(q,'all',{fetcher:async(url)=>url.endsWith('/api/tags')?new Response('{"models":[]}'):new Response('')}),/not installed/);
for(const [label,r] of Object.entries({basic:evaluate(cases),development:evaluate(challenges),audit:evaluate(audit),v3on60:evaluate(holdout),v2on50:evalFresh(v2),first3:evalFresh(first3),v3retest:evalFresh(retrieve),challengeV3:evalFresh(retrieve,challengeV3)})){
 console.log(label,r.top1+'/'+r.answerable,r.recall+'/'+r.answerable,r.abstentions+'/'+r.unanswerable,'p95',r.p95.toFixed(2),'ms')
}
