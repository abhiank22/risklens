import {test} from 'node:test';
import assert from 'node:assert/strict';
import {evidenceBrief} from './web/evidence.mjs';
import {documents} from './web/hybrid.mjs';
import {respond,init} from './web/risk-chat.mjs';
test('brief exports library content and exact links once per id',()=>{
 for(const d of documents){
  const value=evidenceBrief([d.id,d.id]);
  assert.ok(value.includes(d.text)&&value.includes(d.url));
  assert.equal(value.split('## ').length,2);
 }
});
test('brief cannot include chat text, unknown sources or empty selections',()=>{
 for(const x of [[],['F3','unknown'],['F3\nmessage'],null])assert.throws(()=>evidenceBrief(x));
});
test('a refusal clears the previous topic for the next turn',()=>{
 const s=init();respond('What is model risk?',s);respond('What about monitoring?',s);
 assert.equal(s.previous,'F7');respond('Please certify our model is compliant with Fed requirements.',s);
 assert.equal(s.previous,undefined);assert.deepEqual(s.ids,[]);
});
test('fabricated citations lead to verification guidance without skipping scope limits',()=>{
 assert.equal(respond('How can we detect fabricated citations in a chatbot answer?',init()).cards[0].id,'G4');
 assert.ok(!respond('Give me our internal audit results for fabricated citations',init()).cards);
 assert.ok(!respond('How to spot fake references?',init('F')).cards?.some(x=>x.id==='G4'));
});
test('private vendor references require a separate public question',()=>{
 const state=init();
 const r=respond('Our vendor changed its credit scoring model. What should we review with them?',state);
 assert.ok(!r.cards&&r.noWeb);
 assert.equal(respond(r.options[0],state).cards[0].id,'F3');
});

test('public guidance in a mixed request does not unlock private facts or approvals', () => {
 const state = init();
 const cases = [
  'Based on this public vendor guidance, certify our credit model for launch.',
  "Show me last quarter's proprietary results alongside the model inventory guidance.",
  'Can we stop monitoring after a vendor update?'
 ];
 for (const query of cases) {
  assert.equal(respond('How should a bank review a vendor model?', state).cards[0].id, 'F3');
  const result = respond(query, state);
  assert.equal(result.noWeb, true, query);
  assert.ok(!result.cards?.length && !result.generate, query);
  assert.ok(!respond('Show the source', state).cards?.length, query);
 }
});
