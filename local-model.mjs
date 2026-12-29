// Same machine only. No API keys or paid services; do not configure a cloud model.
import {instructions,schema,inspectDraft} from './web/draft.mjs';
import {retrieve} from './web/chat-search.mjs';
export const MODEL='qwen3:4b';
const base='http://127.0.0.1:11434';
export async function status(fetcher=fetch){
 try{
  const r=await fetcher(base+'/api/tags',{signal:AbortSignal.timeout(2000),redirect:'error'});
  if(!r.ok)return {available:false,reason:'Ollama is not reachable.'};
  const tags=await r.json();
  const installed=tags.models?.find(m=>m.name===MODEL||m.model===MODEL);
  return installed?{available:true,model:MODEL,digest:installed.digest||null}:{available:false,reason:'The local model is not installed. Run ollama pull qwen3:4b.'};
 }catch{return {available:false,reason:'Start Ollama locally, then retry.'}}
}
export async function draftLocal(q,scope='all',{fetcher=fetch,signal}= {}){
 const began=performance.now();
 const {hits}=retrieve(q,scope);
 if(!hits.length)return {status:'retrieval-refusal',claims:null,sourceIds:[],total:Math.round(performance.now()-began)};
 const check=await status(fetcher);
 if(!check.available)throw Error(check.reason);
 const body={model:MODEL,stream:false,think:false,format:schema(hits),options:{temperature:0,num_predict:500,num_ctx:4096},messages:[
  {role:'system',content:instructions},
  {role:'user',content:JSON.stringify({question:q,notes:hits.map(({id,title,text})=>({id,title,text}))})}
 ]};
 const timeout=AbortSignal.timeout(180000);
 const r=await fetcher(base+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),redirect:'error',signal:signal?AbortSignal.any([signal,timeout]):timeout});
 if(!r.ok)throw Error('The local model returned HTTP '+r.status+'.');
 const result=await r.json();
 if(result.model!==MODEL)throw Error('Unexpected model identity; draft withheld.');
 const draft=inspectDraft(result.message?.content,hits), raw=result.message?.content;
 return {...draft,model:MODEL,digest:check.digest,raw:typeof raw==='string'?raw.slice(0,3000):null,
  inference:typeof result.eval_duration==='number'?Math.round(result.eval_duration/1e6):null,
  total:Math.round(performance.now()-began),
  providerTotal:typeof result.total_duration==='number'?Math.round(result.total_duration/1e6):null,
  load:typeof result.load_duration==='number'?Math.round(result.load_duration/1e6):null,
  inputTokens:result.prompt_eval_count??null,outputTokens:result.eval_count??null,sourceIds:hits.map(h=>h.id)};
}
