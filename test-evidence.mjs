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
