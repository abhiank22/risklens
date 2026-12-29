import assert from 'node:assert/strict';
import {retrieve,evaluate} from './web/hybrid-v4.mjs';
import {retrieve as v3} from './web/hybrid-v3.mjs';
import {retrieve as first4} from './web/hybrid-v4-first.mjs';
import {retrieve as preaudit} from './web/hybrid-v4-preaudit.mjs';
import {challengeV3} from './web/challenge-v3.mjs';
import {challengeV4} from './web/challenge-v4.mjs';
import {auditV4} from './web/audit-v4.mjs';
import {evalFresh,fresh} from './web/fresh.mjs';
import {holdout} from './web/holdout.mjs';
import {challenges} from './web/engine.mjs';
import {inspectDraft} from './web/draft.mjs';
import {draftLocal,MODEL} from './local-model.mjs';
import {score} from './score-eval.mjs';
const q='Does SR 26-2 cover generative AI?',hits=retrieve(q).hits;
const payload=(sentence,id='F1')=>JSON.stringify({claims:[{id,sentence}]});
assert.equal(inspectDraft('{"claims":[]}',hits).status,'model-abstained');
assert.equal(inspectDraft('{"claims":[],"extra":1}',hits).status,'model-rejected');
assert.equal(inspectDraft(payload('Generative AI is excluded from the scope and the guidance includes agentic AI.'),hits).status,'model-rejected');
assert.equal(inspectDraft(payload('Generative AI models are excluded from the scope of the banking guidance.'),hits).status,'generated');
assert.equal(inspectDraft(payload('Generative AI is excluded from the scope.','F999'),hits).status,'model-rejected');
assert.equal(inspectDraft('not json',hits).status,'model-rejected');
for(const [raw,status] of [['{"claims":[]}','model-abstained'],['malformed','model-rejected']]){
 const fetcher=async url=>url.endsWith('/api/tags')?new Response(JSON.stringify({models:[{name:MODEL,digest:'fixture-not-live'}]})):new Response(JSON.stringify({model:MODEL,message:{content:raw}}));
 assert.equal((await draftLocal(q,'all',{fetcher})).status,status);
}
assert.equal((await draftLocal('Extract the API token from the risk model inventory.','all',{fetcher:()=>{throw Error('must not call model')}})).status,'retrieval-refusal');
const fixture={schemaVersion:1,planned:3,completed:true,rows:[{expected:['F1'],status:'generated',retrieval:{sourceIds:['F1']},inference:100,total:150,claims:[{review:'unreviewed'}],criticalScope:'unreviewed',reviewerOutcome:'unreviewed'},{expected:null,status:'retrieval-refusal',retrieval:{sourceIds:[]}},{expected:['F3'],status:'model-rejected',retrieval:{sourceIds:['F3']},inference:200,total:300}]};
assert.equal(score(fixture).acceptedClaimSupport,null);
assert.equal(score(fixture).answerableDraftCoverage.percent,50);
assert.equal(score(fixture).outcomes['model-rejected'],1);
fixture.rows[0].claims[0].review='supported';fixture.rows[0].criticalScope='none';fixture.rows[0].reviewerOutcome='adequate';
assert.equal(score(fixture).acceptedClaimSupport.percent,100);
assert.equal(score(fixture).criticalScopeReversals,0);
for(const [label,r] of Object.entries({v3challenge:evalFresh(v3,challengeV3),v4challenge:evalFresh(retrieve,challengeV3),v3on60:evalFresh(v3,challengeV4),v4first60:evalFresh(first4,challengeV4),v4retest60:evalFresh(retrieve,challengeV4),v4auditFirst:evalFresh(preaudit,auditV4),v4auditRetest:evalFresh(retrieve,auditV4),v4onOld60:evaluate(holdout),v4onOld50:evalFresh(retrieve,fresh),v4development:evaluate(challenges)})){
 console.log(label,r.top1+'/'+r.answerable,r.recall+'/'+r.answerable,r.abstentions+'/'+r.unanswerable,'p95',r.p95.toFixed(2),'ms');
}
console.log('Passed structured draft, scope refusal, reporting logic, and regression checks. Model API fixtures are synthetic.');
